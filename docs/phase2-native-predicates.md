# Phase 2 Handoff: Native `expr-lang` Predicate Support

Phase 1 contract tests are already in `expr_eval_test.go` with currently-failing
subtests marked `t.Skip("due to be implemented: ...")`. Read
`.github/instructions/expr-evaluator.instructions.md` and `docs/constraints.md`
before editing `expr_eval.go` or `expr_eval_test.go`.

## Goal

Fix native `expr-lang` v1.18.2 predicate calls (both direct-call and pipeline
forms) while keeping Run-Calc's custom `filter`, `map`, and `each` pipeline
stages and shorthand intact.

## Root Causes in Current Code

All 4 root causes are in `expr_eval.go`:

1. **Global `#` rewrite (`preprocessExpr`, L636–L639)**
   Every `#` outside quotes is unconditionally rewritten to `item`.
   - In `all([10, 20], # > 5)` → `all([10, 20], item > 5)` (`unknown name item`).
   - In `reduce([1, 2], #acc + #, 0)` → `reduce([1, 2], itemacc + item, 0)`
     (`unknown name itemacc`).
   - In piped calls like `[10, 20] | all(# > 5)`, `applyPipelineStage`
     (L395–L403) produces `all(item, # > 5)`, which becomes
     `all(item, item > 5)` (comparing the whole slice `[]interface{}` to `int`).
   - `expr-lang` expects `#` / `#acc` as `PointerNode` inside predicate
     arguments (`parser/parser.go` L447, L694–L724).

2. **Identifier lowercasing (`preprocessExpr`, L659)**
   `expr-lang` v1.18.2 indexes both `predicates` (`parser/parser.go` L29–L47,
   L604) and `Builtins` (`conf/config.go` L57–L58, `checker/checker.go` L323)
   case-sensitively. Lowercasing breaks `findIndex`, `findLast`,
   `findLastIndex`, and `sortBy` (plus camelCase non-predicate built-ins such
   as `hasPrefix`, `fromJSON`, `fromPairs`, etc.).

3. **Unconditional `count(` → `len(` rewrite (`preprocessExpr`, L666–L667)**
   Breaks 2-argument `count(list, predicate)` and `list | count(predicate)`
   because `len` only accepts one argument.

4. **Modulo rewriting with `#` operand (`rewriteModuloToFunction`, L687–L816)**
   `scanOperandStartBackward` / `scanOperandEndForward` do not recognize `#` as
   an operand token (`isIdentifierPart('#')` and `isNumericTokenByte('#')` are
   both false). Once `#` is preserved inside `count([1, 2, 3, 4], # % 2 == 0)`,
   ensure `# % 2` rewrites cleanly to `mod64(#, 2)` rather than leaving raw `%`
   (or failing on float intermediates).

## Phase 2 Implementation Plan (`expr_eval.go`)

1. **Canonical built-in casing map**
   - Map lowercased call names back to their canonical `expr-lang` casing when
     followed by `(` (keep Run-Calc case-insensitive).
   - At minimum: `findIndex`, `findLast`, `findLastIndex`, `sortBy`.
   - Prefer deriving from `github.com/expr-lang/expr/builtin` (`builtin.Names`),
     excluding disallowed names like `groupBy`, if you want all camelCase
     `expr-lang` built-ins to match consistently (check whether exposing
     additional built-ins warrants tests/docs).

2. **Call/argument-stack scoping for `#` in `preprocessExpr`**
   - Track a small stack of open `(`, `[`, `{` frames outside quoted strings
     (respecting `\'`, `\"`, `` ` `` and backslash escapes), where each frame
     inherits `preserveHash` from its parent frame.
   - For function-call frames matching `expr-lang` predicates:
     `all`, `none`, `any`, `one`, `filter`, `map`, `find`, `findIndex`,
     `findLast`, `findLastIndex`, `count`, `sum`, `sortBy`, `reduce`
     (note: `groupBy` remains disallowed by `disallowedExprFunctionCalls`,
     L190–L192).
   - Count top-level commas inside that call's parens to determine `argIndex`.
   - For a native predicate call frame, set `preserveHash = true` when entering
     `argIndex == 1`, and **revert to the frame's parent `preserveHash`** for
     `argIndex == 0` and optional `argIndex >= 2` (e.g. `sortBy(list, pred,
     order)` / `reduce(list, pred, initialValue)`).
   - Non-predicate inner frames (e.g. `abs(#)` inside `all([1, -2], abs(#) > 0)`)
     inherit `preserveHash` from their parent frame — so `#` stays preserved
     inside `abs(#)`, while staying rewritten to `item` at the top level of
     `filterValue` / `mapValue` evaluations (and in arg slot 0/2 of a native
     call directly inside `filterValue` / `mapValue`).
   - Keep quoted `'#'` literal (existing quote handling already does this).

3. **1-arg-only `count` → `len` rewrite**
   - Inspect top-level arguments inside `count(...)`:
     - 1 argument (e.g. `count([1, 2, 3])`, `[1, 2, 3] | count`): keep rewriting
       to `len(...)`.
     - 2 arguments (e.g. `count([1, 2, 3, 4], # > 2)`,
       `[1, 2, 3, 4] | count(# > 2)`): keep `count(...)` so `expr-lang`'s native
       predicate form runs.
     - 0 arguments (`count()`): leave as-is so compilation fails cleanly.
   - Note: `applyPipelineStage` (L395–L403) turns `[1, 2, 3, 4] | count(# > 2)`
     into `count(item, # > 2)` (2 args), which works automatically with this rule.

4. **Check `#` inside `rewriteModuloToFunction`**
   - Verify `count([1, 2, 3, 4], # % 2 == 0)` passes.
   - If `#` is not scanned as a valid left/right operand in
     `scanOperandStartBackward` / `scanOperandEndForward`, add support for `#`
     (and `#acc` if needed, though `#` is the key case for `%`).

5. **Unskip and run Phase 1 tests in `expr_eval_test.go`**
   Remove `skipReason` / `t.Skip("due to be implemented: ...")` from:
   - `TestEvaluateExprProgram_NativePredicatesDirectCall` (36 subtests)
   - `TestEvaluateExprProgram_NativePredicatesPipelineForm` (14 subtests)
   - `TestEvaluateExprProgram_NestedPredicatesAndOuterHash` (4 subtests)
   - `TestEvaluateExprProgram_PredicateNonGoalsAndRejections` (2 skipped subtests)

## Invariants That Must Stay Intact

- Do NOT modify `filterValue`, `mapValue`, or the custom `filter`/`map`/`each`
  branches of `applyPipelineStage` (`expr_eval.go` L380–L393, L428–L472).
- `TestEvaluateExprProgram_CustomPipelinesPreserved` (7/7 passing in Phase 1)
  and all existing tests in `expr_eval_test.go` must keep passing, including:
  - `@incomes | filter(# > 4000) | sum` / `| count`
  - `@INCOMES | FiLtEr(# > 4000) | SuM`
  - `@a | map(sin)`, `@a | each(sin)`, `[10, 15, 255] | map(hex)`
  - `filter(sin)` boolean error and NaN/Inf rejections
  - `groupBy(...)` and `| groupBy` rejection (`disallowedExprFunctionCalls`)
  - `internalExprReservedNames` reassignment blocking (`all`, `reduce`,
    `findIndex`, `sortBy`, etc.)
- `expr-lang` v1.18.2 returns `nil` (not `-1`) for no-match `find`, `findIndex`,
  `findLast`, and `findLastIndex` (`compiler/compiler.go` L1023–L1090).

## Open Decision Before Removing the Last Skip

In `TestEvaluateExprProgram_PredicateNonGoalsAndRejections`, the subtest
`"pipe inside parens rejected"` tests `0.9 * ([1, 2, 3] | count(# > 1))`.
Once 2-arg `count(...)` and `#` are preserved, `expr-lang` natively supports
`|` inside parentheses when the RHS is a call — so that expression will likely
**succeed** unless `|` inside parentheses is explicitly rejected before
`expr.Compile` (e.g. via `hasPipeInsideParens`, L510–L536).

Decide with the user whether to:
- **Option A:** Explicitly reject any expression where `hasPipeInsideParens` is
  true (matching the existing error message in `enrichExprError`, L499–L503), OR
- **Option B:** Allow native `expr-lang` call pipes inside parentheses and
  update that subtest (keeping bare-stage pipes like `0.9 * (a | count)` in
  `TestEvaluateExprProgram_EnrichedErrors` rejected).

## Verification Commands

- Go evaluator + full Go tests (requires `frontend/dist/` to exist; run
  `Set-Location frontend; npm.cmd run build` only if missing or frontend changed):
  ```powershell
  go test -v -run 'TestEvaluateExprProgram_(NativePredicates|NestedPredicates|CustomPipelinesPreserved|PredicateNonGoals)' .
  go test ./...
  ```
- Frontend tests (note: use `npm.cmd` in Windows PowerShell if `npm.ps1` is
  blocked by execution policy):
  ```powershell
  Set-Location frontend; npm.cmd test
  ```

## Known Follow-Up Gaps (Out of Scope for Phase 2 Unless Requested)

Keep Phase 2 focused on `expr_eval.go` + `expr_eval_test.go`. For reference,
these separate sync gaps were found during auditing:

- **Bitwise functions (`bitand`, `bitnand`, `bitnot`, `bitor`, `bitshl`,
  `bitshr`, `bitushr`, `bitxor`):** already added to `MATH_FUNCTION_NAMES`
  (`frontend/src/utils/identifierUtils.ts`) and `BUILTIN_FUNCTION_NAMES`
  (`frontend/src/lineExpression.ts`); still absent from
  `internalExprReservedNames`, `pipelineItemFirstFunctions`,
  `site/src/content/functionReference.ts`, and `ai_stub.go`. Note that
  `expr-lang`'s `toInt` (`builtin/utils.go` L45–L70) rejects `float64`.
- **8 documented functions missing from `MATH_FUNCTION_NAMES` /
  `BUILTIN_FUNCTION_NAMES`:** `concat`, `findIndex`, `findLast`,
  `findLastIndex`, `join`, `normal`, `sortBy`, `uniform`.
- **9 documented functions missing from `ai_stub.go`:** `concat`, `each`,
  `findIndex`, `findLast`, `findLastIndex`, `join`, `len`, `reduce`, `sortBy`.
- **31 other unblocked `expr-lang` built-ins absent from
  `internalExprReservedNames`, `pipelineItemFirstFunctions`,
  `MATH_FUNCTION_NAMES`, `BUILTIN_FUNCTION_NAMES`,
  `site/src/content/functionReference.ts`, and `ai_stub.go`:**
  - String: `hasPrefix`, `hasSuffix`, `indexOf`, `lastIndexOf`, `lower`,
    `repeat`, `replace`, `split`, `splitAfter`, `trim`, `trimPrefix`,
    `trimSuffix`, `upper`
  - Date/time: `date`, `duration`, `now`, `timezone`
  - Type/conversion: `float`, `int`, `string`, `type`
  - Encoding/JSON: `fromBase64`, `fromJSON`, `toBase64`, `toJSON`
  - Map/collection: `fromPairs`, `get`, `keys`, `merge`, `toPairs`, `values`
- **`site/src/content/functionReference.ts` L84–L95:** once Phase 2 passes,
  update the `"For # item predicates, prefer ..."` workaround notes (follow the
  `application-help-content-sync` skill and verify
  `function_reference_sync_test.go`).

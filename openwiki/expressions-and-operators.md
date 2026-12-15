---
type: "Reference"
title: "Expressions, Operators & Syntax"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T17:21:01.201Z
sources:
  - id: openwiki-source-f3410a93e82429728dae8e21
    resource: repo://expr_eval.go
  - id: openwiki-source-00acd83dcfb947db4297fe33
    resource: repo://frontend/src/lineExpression.ts
  - id: openwiki-source-443e8da52da54cd20c4c7cff
    resource: repo://frontend/src/utils/identifierUtils.ts
generated: { by: "antigravity", at: "2026-12-15T17:21:01.201Z" }
---

# Expressions, Operators & Syntax

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc evaluator behavior.

Run-Calc evaluates expressions using an `expr-lang` engine extended with Run-Calc-specific syntax for comments, variables, modulo, and pipelines.

## Comments & Strings

- **Comments use double quotes (`"`):** Anything from an unquoted `"` to the end of the line is treated as a comment and ignored during evaluation. Comments can stand alone on a line or trail an expression (e.g., `price * 1.2 " add 20% VAT`).
- **Strings use single quotes (`'...'`):** Text values must use single quotes (`'hello'`), with backslash escaping (`\'`, `\\`). Double quotes are **not** string delimiters—they start a comment.
- **Backtick blocks (`` `...` ``):** Wrapping a multi-line or multi-statement expression in surrounding backticks strips the outer backticks and evaluates the statements inside. Inside backticks, `"` still starts line comments.

## Statements & Separators

- Multiple statements can be separated by top-level semicolons (`;`)—or newlines inside a backtick-wrapped block—and Run-Calc returns the result of the **last non-empty statement**.
- Semicolons inside strings, parentheses, brackets, or braces are not treated as statement separators.

## Variables & Identifier Rules

- **Valid names:** Must start with an ASCII letter or underscore (`a-z`, `A-Z`, `_`) followed by letters, digits, or underscores (`a-z`, `A-Z`, `0-9`, `_`).
- **Case-insensitive:** All variable, function, and constant names are normalized to lowercase (`Tax`, `tax`, and `TAX` refer to the same variable).
- **Optional `@` prefix:** Variables can be declared or referenced with or without a leading `@` (`rate = 0.08` and `@rate = 0.08` reference the same variable `rate`).
- **Assignment syntax:** A single top-level `=` assigns a variable (`total = price * qty`). Comparison operators (`==`, `!=`, `<=`, `>=`) are never treated as assignment.
- **Reserved names (read-only):** Users **cannot** assign to built-in functions, built-in constants, pipeline helpers (`filter`, `map`, `each`, `item`), or language keywords/literals (`true`, `false`, `nil`, `in`). Attempting to do so fails with an error (`Internal names are read-only. Use a different variable name and press Enter again.`).

## Operators & Literals

- **Arithmetic:** `+`, `-`, `*`, `/`, `^` (exponentiation), and `%` (modulo).
  - **Modulo (`%`) rules:** Operands must be integers (or whole-number floats such as `10.0`). Non-integer operands fail (`modulo expects integer operands`), and modulo by zero fails (`modulo by zero`).
- **Comparison:** `==`, `!=`, `<`, `<=`, `>`, `>=`.
- **Logical & conditional:** `&&` / `and`, `||` / `or`, `!` / `not`, and ternary `condition ? whenTrue : whenFalse`.
- **Lists & ranges:**
  - List literals: `[1, 2, 3]`, `['a', 'b']`.
  - Membership: `x in [1, 2, 3]`.
  - Integer ranges: `1..10` produces a list of integers from `1` to `10`. Ranges require literal integer bounds (variables like `1..n` are not supported).
- **Current item placeholder (`#`):** Outside strings, `#` is rewritten to `item` and represents the current element in `filter(...)`, `map(...)`, and `each(...)`.

## Pipeline Operator (`|`)

Pipelines pass the result of one step as the input to the next step from left to right (e.g., `[1, 2, 3, 4] | filter(# > 2) | sum`).

### Top-Level Rule

- Pipes **only work at the top level** of a line or right-hand side of an assignment.
- Using `|` inside parentheses (such as `(arr | count) * 2`) is **not supported** and returns the hint: `pipe operator inside parentheses is not supported — assign the pipeline to a variable first, e.g. n = arr | count, then use n in the expression`.

### Supported Pipeline Stages

1. **Element-wise stages:**
   - `filter(<predicate>)`: Keeps items where the predicate evaluates to boolean `true`. Non-boolean predicates fail (`FILTER needs a yes/no test for each item`).
   - `map(<expr>)` and `each(<expr>)`: Transforms each element of a list. Also supports bare single-argument function shorthand (e.g., `[1, 4, 9] | map(sqrt)`).
2. **List & aggregation stages (bare name or with extra arguments):**
   - `sum`, `count`, `len`, `mean`, `avg`, `median`, `min`, `max`, `all`, `any`, `one`, `none`, `find`, `findIndex`, `findLast`, `findLastIndex`, `concat`, `flatten`, `uniq`, `join`, `first`, `last`, `take`, `reverse`, `sort`, `sortBy`, `reduce`.
   - Example with extra argument: `[10, 20, 30, 40] | take(2)` passes the piped list as the first argument (`take(item, 2)`).
3. **Single-argument math stages (bare name):**
   - `abs`, `acos`, `acosh`, `asin`, `asinh`, `atan`, `atanh`, `cbrt`, `ceil`, `cos`, `cosh`, `exp`, `floor`, `log`, `log10`, `log2`, `round`, `sin`, `sinh`, `sqrt`, `tan`, `tanh`, `trunc`, `sign`.
   - Example: `-9 | abs | sqrt`. Integer inputs are automatically converted to floating-point before calling the function.
4. **Function aliases:** `count(...)` is an alias for `len(...)`, and `avg(...)` is an alias for `mean(...)`.

## Restrictions & Common Error Cases

- **No `groupBy`:** Calling `groupBy(...)` is explicitly disabled (`function "groupBy" is not available in Run-Calc`).
- **No bare function values:** Evaluating a function name without parentheses (e.g., `sin` on its own) fails (`Use function calls with parentheses, like SIN(item) or SQRT(9)`).
- **No `NaN` or `Inf` results:** Any result containing `NaN` or `±Inf` (including inside lists) is rejected as an error (for example, `asin(2)` or `log(-1)`).
- **Division by zero:** Fails with `Division by zero is not allowed`.

## Related Topics

<!-- openwiki: broken internal link [/openwiki/editor-and-evaluation.md] link "/openwiki/editor-and-evaluation.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Editor, Inline Evaluation & Line Behaviors](/openwiki/editor-and-evaluation.md)
<!-- openwiki: broken internal link [/openwiki/functions-and-constants.md] link "/openwiki/functions-and-constants.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Built-in Functions & Constants Reference](/openwiki/functions-and-constants.md)

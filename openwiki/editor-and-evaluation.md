---
type: "Reference"
title: "Editor, Inline Evaluation & Line Behaviors"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T17:21:01.201Z
sources:
  - id: openwiki-source-454c9bcdde0b77b35e0fc994
    resource: repo://frontend/src/App.tsx
  - id: openwiki-source-1242cc20a86d8bfdeb125b13
    resource: repo://frontend/src/appInteractionLogic.ts
  - id: openwiki-source-b4d84c1b609b03cf3c539839
    resource: repo://frontend/src/components/PrecisionPopover.tsx
  - id: openwiki-source-c668a5f11a46b5c3ae1f17bc
    resource: repo://frontend/src/components/StaleBanner.tsx
  - id: openwiki-source-9737456f1103bab2bc476b01
    resource: repo://frontend/src/constants.ts
  - id: openwiki-source-c4b4563024c2aac0946404f0
    resource: repo://frontend/src/hooks/useEvaluation.ts
  - id: openwiki-source-e966d9a39e3c81cb99736ddf
    resource: repo://frontend/src/utils/editorIntelligence.ts
  - id: openwiki-source-3df81e67add50f72352ad9f4
    resource: repo://frontend/src/utils/evalHelpers.ts
  - id: openwiki-source-8f7f86ce1428379d3b43ddcf
    resource: repo://frontend/src/utils/formatting.ts
generated: { by: "antigravity", at: "2026-12-15T17:21:01.201Z" }
---

# Editor, Inline Evaluation & Line Behaviors

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc behavior.

Run-Calc uses a notepad-style plain-text editor with no calculator buttons. Users type expressions line by line, press **Enter** to evaluate inline, and edit earlier lines at any time.

## Inline Evaluation Rules (Pressing Enter)

When the user presses **Enter** on a line:

- **Empty or comment-only lines:** No evaluation runs. If on the last line, a new blank line is appended; otherwise the cursor advances to the next line.
- **Cursor inside a trailing comment:** If the caret is positioned inside a line's `"` comment (`caretOffsetInLine > body.length`), pressing **Enter** skips evaluation and advances to the next line.
- **Standard expression line:** Evaluates the expression and replaces the line with `<expression> = <result>` (preserving any trailing `" comment` after the result).
- **Variable declaration line (`name = expression` or `@name = expression`):** Evaluates the right-hand side and writes `<label> = <expression> = <result>`.
- **Editing an already-evaluated line:** When the user edits a line that already has ` = <result>`, the old result suffix is stripped before re-evaluating on **Enter**.
- **Evaluation error:** Replaces the line with `<expression> = error`, keeps the cursor on that line, and shows a beginner-friendly error hint in the status bar (for example, division by zero, unrecognized name, invalid range for `ASIN`/`LOG`, or syntax error).
<!-- openwiki: broken internal link [/openwiki/ai-assistant.md] link "/openwiki/ai-assistant.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- **AI prompt line (`?`):** Instead of math evaluation, triggers the AI assistant (see [AI Assistant & BYOK Configuration](/openwiki/ai-assistant.md)).

## Operator Chaining (Carry-Over From Previous Line)

Starting a line with a binary arithmetic operator (`+`, `-`, `*`, `/`) automatically carries over the nearest finite numeric result above the cursor (skipping blank lines, comment/AI-only lines, and unevaluated declarations):

- **Default mode:** Inserts the previous numeric result before the operator (for example, typing `* 2` below `10 + 5 = 15` evaluates `15* 2`).
- **Variable-first inlining (optional setting):** When enabled and the nearest evaluated line above is a variable declaration (e.g., `tax = 100 * 0.2 = 20`), Run-Calc inserts the variable name (`tax`) instead of the raw number (`20`) so future edits to that variable stay linked.

## Variables & Marked Lines

- **Worksheet-scoped variables:** Declared variables (`x = 5` or `@x = 5`) are case-insensitive and scoped to the active worksheet. Declaring a variable highlights the line's result in variable style and displays `@` in the gutter.
- **Marked lines:** Clicking any line number in the gutter toggles a visual mark (`◆`) on that line. Marked lines highlight their `= result` suffix so important totals stand out. Marks are saved per worksheet.
- **Inserting lines from the gutter:** Hovering a gutter row reveals `+` buttons at the top and bottom of the row to **Insert line above** or **Insert line below**.

## Stale Result Detection & Auto-Eval

Run-Calc runs a background shadow check across the worksheet (top to bottom) to detect out-of-date or unevaluated lines without altering the user's text:

- **What triggers stale markers:**
  - A line whose current `= result` no longer matches what top-to-bottom evaluation would produce (shown in gutter tooltip as `Out-of-date result: needs refresh due to background check`).
  - A valid expression line that has not been evaluated yet (`not evaluated`).
- **Non-deterministic exception:** If any line in the worksheet calls `uniform()` or `normal()`, background stale verification is skipped and stale markers are cleared (so random numbers do not falsely flag lines as stale).
- **Stale Banner:** Whenever one or more lines (excluding the currently active line being edited) are stale, a banner appears above the editor: `Stale results detected on N line(s).` with two actions:
  - **Re-evaluate All:** Recalculates every expression line from top to bottom.
  - **Auto-eval: on / off:** Toggles automatic full-worksheet recalculation after pressing **Enter** (default: **off**).

## Gutter Indicators & Priority

Each line in the left gutter displays its 1-based line number plus a single highest-priority status icon:

| Priority | Icon | Meaning | Tooltip |
|---|---|---|---|
| 1 | `!` | Evaluation error | Error message |
| 2 | `~0` | Non-zero result rounded to `0` at current display precision | Shows actual vs. displayed value and precision |
| 3 | `≈` | Result truncated/rounded at current display precision | Shows actual vs. displayed value and precision |
| 4 | `↻` | Out-of-date / stale result | `Out-of-date result: needs refresh due to ...` |
| 5 | `?` | AI prompt line | `AI prompt line` |
| 6 | `@` | Variable declaration | `Variable declaration` |
| 7 | `◆` | User-marked line (when not a variable declaration) | `Remove mark` / `Mark line` |

## Autocomplete (Editor Intelligence)

As the user types an identifier, Run-Calc shows up to **5** prefix-matched suggestions after a short typing delay (**300 ms**), and hides the popup after **3000 ms** of inactivity:

- **Ordering:** Worksheet variables first, then built-in functions, then built-in constants (alphabetical within each group).
- **`@` prefix filtering:** Typing `@` before an identifier restricts suggestions to worksheet variables only.
- **Accepting a function suggestion:** Inserts the function name with an opening parenthesis `(` if not already followed by `(`.

## Quick Copy & Numeric Clipboard Paste

- **Hover Copy button (`⧉`):** Hovering any evaluated line with a finite numeric result shows an inline **Copy result** button next to the result. Clicking it copies only the numeric result to the clipboard and sets status to `Result copied to clipboard`.
- **Inline Paste pill (`⎘ <number>`):** When the clipboard contains a numeric value (and clipboard preview is enabled in Settings), an inline paste button appears on the active line so users can insert the copied number at the cursor with one click.

## Display Precision & Number Formatting

Display formatting is controlled from the **Precision Popover** (accessible from the Status Bar) and **Settings**:

- **Precision modes:**
  - **Auto (10):** Default. Rounds decimals to up to 10 decimal places and strips trailing zeros.
  - **Full:** No rounding (`Full — no rounding`).
  - **Fixed (`0` to `15` places):** Stepper (`−` / `+`) from `0` to `15` decimal places, stripping trailing zeros.
  - **Quick presets:** **Full**, **Financial (2)**, **Intermediate (4)**, and **Auto (10)**.
- **Scientific mode:** Toggleable (`Scientific mode`). When enabled, non-zero numbers with `|value| >= 1e7` or `|value| < 1e-7` render in scientific notation (e.g., `1e+7`, `1e-7`).
- **Decimal delimiter:** Configurable as **Dot (`.`)**, **Comma (`,`)**, or **System** (auto-detected from the OS locale).
- **Important note for help writers:** Precision affects rendered result text; if a non-zero number rounds to `0` or loses precision at the chosen setting, the gutter shows `~0` or `≈` with the full value on hover.

## Related Topics

<!-- openwiki: broken internal link [/openwiki/expressions-and-operators.md] link "/openwiki/expressions-and-operators.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Expressions, Operators & Syntax](/openwiki/expressions-and-operators.md)
<!-- openwiki: broken internal link [/openwiki/functions-and-constants.md] link "/openwiki/functions-and-constants.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Built-in Functions & Constants Reference](/openwiki/functions-and-constants.md)
<!-- openwiki: broken internal link [/openwiki/shortcuts-and-menus.md] link "/openwiki/shortcuts-and-menus.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Keyboard Shortcuts, Menus & Help Window](/openwiki/shortcuts-and-menus.md)

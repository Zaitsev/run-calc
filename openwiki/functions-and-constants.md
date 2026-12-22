---
type: "Reference"
title: "Built-in Functions & Constants Reference"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-22T18:34:09.880Z
sources:
  - id: openwiki-source-a359278af6b5802280a674d5
    resource: repo://expr_eval_test.go
  - id: openwiki-source-f3410a93e82429728dae8e21
    resource: repo://expr_eval.go
  - id: openwiki-source-78ea738e87be000f35093225
    resource: repo://frontend/src/lineExpression.test.ts
  - id: openwiki-source-00acd83dcfb947db4297fe33
    resource: repo://frontend/src/lineExpression.ts
  - id: openwiki-source-77b035011409ae1eed43c1d1
    resource: repo://frontend/src/utils/editorIntelligence.test.ts
  - id: openwiki-source-443e8da52da54cd20c4c7cff
    resource: repo://frontend/src/utils/identifierUtils.ts
  - id: openwiki-source-5ad4a8a356b78d8c7952ab47
    resource: repo://site/src/content/functionReference.ts
generated: { by: "antigravity", at: "2026-12-22T18:34:09.880Z" }
---

# Built-in Functions & Constants Reference

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc evaluator behavior.

All built-in function and constant names in Run-Calc are **case-insensitive** (`sqrt(9)` and `SQRT(9)`, `pi` and `PI` are equivalent) and **read-only** (cannot be overwritten as variables).

## Mathematical Constants

| Name | Value / Definition |
|---|---|
| `e` | Euler's number ($\approx 2.7182818285$) |
| `pi` | $\pi \approx 3.1415926536$ |
| `tau` | $2\pi \approx 6.2831853072$ |
| `phi` | Golden ratio $\varphi \approx 1.6180339887$ |
| `ln2` | Natural logarithm of 2 ($\ln 2$) |
| `ln10` | Natural logarithm of 10 ($\ln 10$) |
| `log2e` | Base-2 logarithm of $e$ ($\log_2 e$) |
| `log10e` | Base-10 logarithm of $e$ ($\log_{10} e$) |
| `sqrt1_2` | $1 / \sqrt{2}$ |
| `sqrt2` | $\sqrt{2}$ |
| `sqrte` | $\sqrt{e}$ |
| `sqrtpi` | $\sqrt{\pi}$ |
| `sqrtphi` | $\sqrt{\varphi}$ |

## Numeric & Math Functions

### Rounding, Roots, Powers & Logarithms

| Function | Signature | Behavior & Notes |
|---|---|---|
| `abs` | `abs(x)` | Absolute value. Supports bare pipeline stage (`-5 \| abs`). |
| `ceil` | `ceil(x)` | Rounds up to nearest integer. Supports bare pipeline stage. |
| `floor` | `floor(x)` | Rounds down to nearest integer. Supports bare pipeline stage. |
| `round` | `round(x)` | Rounds to nearest integer (half away from zero). Supports bare pipeline stage. |
| `trunc` | `trunc(x)` | Truncates fractional part toward zero. Supports bare pipeline stage. |
| `sign` | `sign(x)` | Returns `-1`, `0`, or `1`. Errors if `x` is not numeric. Supports bare pipeline stage. |
| `sqrt` | `sqrt(x)` | Square root. Negative input produces `NaN` and fails evaluation. Supports bare pipeline stage. |
| `cbrt` | `cbrt(x)` | Cube root. Supports bare pipeline stage. |
| `pow` | `pow(base, exponent)` | Raises `base` to `exponent` (equivalent to `^`). |
| `exp` | `exp(x)` | Exponential $e^x$. Supports bare pipeline stage. |
| `log` | `log(x)` | Natural logarithm ($\ln x$). Input must be $> 0$. Supports bare pipeline stage. |
| `log2` | `log2(x)` | Base-2 logarithm. Input must be $> 0$. Supports bare pipeline stage. |
| `log10` | `log10(x)` | Base-10 logarithm. Input must be $> 0$. Supports bare pipeline stage. |
| `hypot` | `hypot(x, y, ...)` | Returns $\sqrt{\sum x_i^2}$. Accepts one or more numeric arguments or lists; requires at least one value. |
| `mod64` | `mod64(a, b)` | Integer remainder helper backing the `%` operator. Requires integer/whole-number operands; errors when `b == 0`. |

### Base Formatting Functions

| Function | Signature | Behavior & Notes |
|---|---|---|
| `hex` | `hex(n)` or `n \| hex` | Formats an integer as lowercase hexadecimal with a `0x` prefix (e.g., `hex(255)` → `0xff`, `hex(-255)` → `-0xff`). |
| `bin` | `bin(n)` or `n \| bin` | Formats an integer as binary with a `0b` prefix (e.g., `bin(6)` → `0b110`). |
| `oct` | `oct(n)` or `n \| oct` | Formats an integer as octal with a `0o` prefix (e.g., `oct(18)` → `0o22`). |

- Requires an integer (or whole-number float such as `16.0` or `-0.0`); non-integral floats, strings, booleans, and lists fail with `<name> expects an integer value`. Negative values are formatted with a leading `-` (safe for `math.MinInt64`).
- Formatted outputs are strings; they are left unchanged by precision/delimiter reformatting, while operator carryover recognizes `0x`/`0b`/`0o` integer literals and preserves their raw literal notation (without variable-first name inlining).

### Bitwise Functions

Run-Calc exposes `expr-lang`'s integer bitwise functions and recognizes them as built-ins for editor autocomplete suggestions, syntax highlighting, and variable dependency extraction:

| Function | Signature | Behavior & Notes |
|---|---|---|
| `bitand`, `bitor`, `bitxor`, `bitnand` | `bitand(a, b)`, `bitor(a, b)`, `bitxor(a, b)`, `bitnand(a, b)` | Bitwise AND, OR, XOR, and AND-NOT (`a &^ b`). |
| `bitnot` | `bitnot(a)` | Bitwise NOT (complement). |
| `bitshl`, `bitshr`, `bitushr` | `bitshl(a, n)`, `bitshr(a, n)`, `bitushr(a, n)` | Bitwise left shift, arithmetic right shift, and unsigned right shift. |

### Trigonometric & Hyperbolic Functions

All trigonometric functions operate in **radians** and (except `atan2`) support bare pipeline stage shorthand (e.g., `PI / 2 | sin`).

| Function | Signature | Behavior & Notes |
|---|---|---|
| `sin`, `cos`, `tan` | `sin(x)`, `cos(x)`, `tan(x)` | Sine, cosine, tangent (radians). |
| `asin`, `acos`, `atan` | `asin(x)`, `acos(x)`, `atan(x)` | Inverse trig functions (radians). `asin` and `acos` require input in `[-1, 1]`. |
| `atan2` | `atan2(y, x)` | Quadrant-preserving arc-tangent of `y / x` (radians). |
| `sinh`, `cosh`, `tanh` | `sinh(x)`, `cosh(x)`, `tanh(x)` | Hyperbolic sine, cosine, tangent. |
| `asinh`, `acosh`, `atanh` | `asinh(x)`, `acosh(x)`, `atanh(x)` | Inverse hyperbolic functions (`acosh` requires $x \ge 1$; `atanh` requires $-1 < x < 1$). |

## Random Number Functions

| Function | Signature | Behavior & Notes |
|---|---|---|
| `uniform` | `uniform()` | Takes **no arguments**. Returns a pseudo-random number in $[0, 1)$. |
| `normal` | `normal()` | Takes **no arguments**. Returns a pseudo-random number from the standard normal distribution (mean `0`, standard deviation `1`). |

- **Stale-check note:** Including `uniform()` or `normal()` anywhere in a worksheet disables background stale-result verification for that worksheet.

## List, Predicate & Aggregation Functions

These functions work on lists/arrays (such as `[1, 2, 3]` or `1..10`) and can be used directly or as pipeline stages (`arr | ...`).

### Aggregation & Statistics

| Function | Signature | Behavior & Notes |
|---|---|---|
| `sum` | `sum(array[, predicate])` | Sum of numeric elements (or projected values). |
| `mean` / `avg` | `mean(array)` / `avg(array)` | Arithmetic mean. `avg(...)` is an alias for `mean(...)`. |
| `median` | `median(array)` | Median of numeric elements. |
| `min` | `min(array)` or `min(a, b)` | Minimum value. |
| `max` | `max(array)` or `max(a, b)` | Maximum value. |
| `len` / `count` | `len(array)` / `count(array[, predicate])` | Number of elements. In function-call form, `count(...)` is rewritten to `len(...)`. |
| `reduce` | `reduce(array, expr[, initial])` | Reduces a list to a single value using `#acc`, `#`, and `#index`. |

### Filtering, Mapping & Predicates

| Function | Signature | Behavior & Notes |
|---|---|---|
| `filter` | `filter(array, predicate)` or `array \| filter(predicate)` | Keeps elements where the predicate returns boolean `true`. |
| `map` | `map(array, expr)` or `array \| map(expr)` | Transforms each element. Pipeline stage supports bare function shorthand (e.g., `arr \| map(sqrt)`). |
| `each` | `array \| each(expr)` | Pipeline stage alias for `map(...)`. |
| `all` | `all(array, predicate)` | `true` if every element matches. |
| `any` | `any(array, predicate)` | `true` if at least one element matches. |
| `one` | `one(array, predicate)` | `true` if exactly one element matches. |
| `none` | `none(array, predicate)` | `true` if no elements match. |

### Searching, Slicing & Transforming Lists

| Function | Signature | Behavior & Notes |
|---|---|---|
| `find` | `find(array, predicate)` | First matching element. |
| `findIndex` | `findIndex(array, predicate)` | Index of first matching element. |
| `findLast` | `findLast(array, predicate)` | Last matching element. |
| `findLastIndex` | `findLastIndex(array, predicate)` | Index of last matching element. |
| `first` | `first(array)` | First element (`nil` if empty). |
| `last` | `last(array)` | Last element (`nil` if empty). |
| `take` | `take(array, n)` | First `n` elements (`n` must be an integer/whole number; returns `[]` if `n <= 0`, full list if `n >= len`). |
| `concat` | `concat(a, b[, ...])` | Concatenates two or more lists. |
| `flatten` | `flatten(array)` | Flattens nested lists by one level. |
| `uniq` | `uniq(array)` | Removes duplicate items. |
| `join` | `join(array[, delimiter])` | Joins a list of strings into a single string. |
| `reverse` | `reverse(array)` | Returns a reversed copy of the list. |
| `sort` | `sort(array[, 'asc' \| 'desc'])` | Sorts ascending by default, or descending with `'desc'`. |
| `sortBy` | `sortBy(array[, predicate, order])` | Sorts elements by a derived key. |

### Unavailable Functions

- `groupBy(...)` is explicitly disabled in Run-Calc and returns `function "groupBy" is not available in Run-Calc`.

## Related Topics

- [Expressions, Operators & Syntax](expressions-and-operators.md)
- [Editor, Inline Evaluation & Line Behaviors](editor-and-evaluation.md)

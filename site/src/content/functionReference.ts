export type FunctionEntry = {
    name: string;
    signature: string;
    description: string;
    example?: string;
    notes?: string;
};

export type FunctionGroup = {
    id: string;
    title: string;
    intro: string;
    functions: FunctionEntry[];
};

export type ConstantEntry = {
    symbol: string;
    approx: string;
    description: string;
    example: string;
};

export const builtInConstants: ConstantEntry[] = [
    { symbol: 'E', approx: '2.718281828459045', description: "Euler's number, the base of natural logarithms.", example: 'log(E)' },
    { symbol: 'PI', approx: '3.141592653589793', description: 'Ratio of a circle’s circumference to its diameter.', example: 'sin(PI / 2)' },
    { symbol: 'TAU', approx: '6.283185307179586', description: 'Full circle constant equal to 2 * PI.', example: 'TAU / 2' },
    { symbol: 'PHI', approx: '1.618033988749895', description: 'Golden ratio (1 + sqrt(5)) / 2.', example: 'PHI' },
    { symbol: 'LN2', approx: '0.6931471805599453', description: 'Natural logarithm of 2.', example: 'LN2' },
    { symbol: 'LN10', approx: '2.302585092994046', description: 'Natural logarithm of 10.', example: 'LN10' },
    { symbol: 'LOG2E', approx: '1.4426950408889634', description: 'Base-2 logarithm of E.', example: 'LOG2E' },
    { symbol: 'LOG10E', approx: '0.4342944819032518', description: 'Base-10 logarithm of E.', example: 'LOG10E' },
    { symbol: 'SQRT1_2', approx: '0.7071067811865476', description: 'Square root of 1/2.', example: 'SQRT1_2' },
    { symbol: 'SQRT2', approx: '1.4142135623730951', description: 'Square root of 2.', example: 'SQRT2' },
    { symbol: 'SQRTE', approx: '1.6487212707001282', description: 'Square root of E.', example: 'SQRTE' },
    { symbol: 'SQRTPI', approx: '1.772453850905516', description: 'Square root of PI.', example: 'SQRTPI' },
    { symbol: 'SQRTPHI', approx: '1.272019649514069', description: 'Square root of PHI.', example: 'SQRTPHI' },
];

export const functionReferenceGroups: FunctionGroup[] = [
    {
        id: 'number-functions',
        title: 'Number Functions',
        intro: 'Numeric helpers available in the Run-Calc evaluator (function names are case-insensitive).',
        functions: [
            { name: 'max', signature: 'max(n1, n2) or list | max', description: 'Returns the larger of two numbers, or the largest item in a list.', example: 'max(5, 7)' },
            { name: 'min', signature: 'min(n1, n2) or list | min', description: 'Returns the smaller of two numbers, or the smallest item in a list.', example: 'min(5, 7)' },
            { name: 'abs', signature: 'abs(n)', description: 'Returns absolute value.', example: 'abs(-5)' },
            { name: 'ceil', signature: 'ceil(n)', description: 'Rounds up to nearest integer.', example: 'ceil(1.5)' },
            { name: 'floor', signature: 'floor(n)', description: 'Rounds down to nearest integer.', example: 'floor(1.5)' },
            { name: 'round', signature: 'round(n)', description: 'Rounds to nearest integer.', example: 'round(1.5)' },
            { name: 'pow', signature: 'pow(base, exponent)', description: 'Raises base to exponent.', example: 'pow(2, 8)' },
            { name: 'sqrt', signature: 'sqrt(n)', description: 'Square root.', example: 'sqrt(9)' },
            { name: 'cbrt', signature: 'cbrt(n)', description: 'Cube root.', example: 'cbrt(27)' },
            { name: 'exp', signature: 'exp(n)', description: 'Exponential function e^n.', example: 'exp(1)' },
            { name: 'log', signature: 'log(n)', description: 'Natural logarithm.', example: 'log(E)' },
            { name: 'log10', signature: 'log10(n)', description: 'Base-10 logarithm.', example: 'log10(100)' },
            { name: 'log2', signature: 'log2(n)', description: 'Base-2 logarithm.', example: 'log2(8)' },
            { name: 'sin', signature: 'sin(n)', description: 'Sine (follows worksheet RAD/DEG mode).', example: 'sin(PI / 2)' },
            { name: 'cos', signature: 'cos(n)', description: 'Cosine (follows worksheet RAD/DEG mode).', example: 'cos(PI)' },
            { name: 'tan', signature: 'tan(n)', description: 'Tangent (follows worksheet RAD/DEG mode).', example: 'tan(PI / 4)' },
            { name: 'asin', signature: 'asin(n)', description: 'Arc-sine (follows worksheet RAD/DEG mode).', example: 'asin(1)' },
            { name: 'acos', signature: 'acos(n)', description: 'Arc-cosine (follows worksheet RAD/DEG mode).', example: 'acos(0)' },
            { name: 'atan', signature: 'atan(n)', description: 'Arc-tangent (follows worksheet RAD/DEG mode).', example: 'atan(1)' },
            { name: 'atan2', signature: 'atan2(y, x)', description: 'Arc-tangent from y/x preserving quadrant (follows worksheet RAD/DEG mode).', example: 'atan2(1, 1)' },
            { name: 'toDeg', signature: 'toDeg(n) or n | toDeg', description: 'Converts radians to degrees.', example: 'toDeg(PI)', notes: 'Always converts from radians to degrees regardless of worksheet angle mode. Also works directly on lists via pipes ([0, PI] | toDeg).' },
            { name: 'toRad', signature: 'toRad(n) or n | toRad', description: 'Converts degrees to radians.', example: 'sin(toRad(45))', notes: 'Always converts from degrees to radians regardless of worksheet angle mode. Also works directly on lists via pipes ([0, 90, 180] | toRad).' },
            { name: 'sinh', signature: 'sinh(n)', description: 'Hyperbolic sine (not affected by RAD/DEG mode).', example: 'sinh(1)' },
            { name: 'cosh', signature: 'cosh(n)', description: 'Hyperbolic cosine (not affected by RAD/DEG mode).', example: 'cosh(1)' },
            { name: 'tanh', signature: 'tanh(n)', description: 'Hyperbolic tangent (not affected by RAD/DEG mode).', example: 'tanh(1)' },
            { name: 'asinh', signature: 'asinh(n)', description: 'Inverse hyperbolic sine (not affected by RAD/DEG mode).', example: 'asinh(1)' },
            { name: 'acosh', signature: 'acosh(n)', description: 'Inverse hyperbolic cosine (not affected by RAD/DEG mode).', example: 'acosh(2)' },
            { name: 'atanh', signature: 'atanh(n)', description: 'Inverse hyperbolic tangent (not affected by RAD/DEG mode).', example: 'atanh(0.5)' },
            { name: 'hypot', signature: 'hypot(x, y[, ...])', description: 'Euclidean norm sqrt(x*x + y*y + ...); accepts numbers or lists.', example: 'hypot(3, 4)' },
            { name: 'trunc', signature: 'trunc(n)', description: 'Truncates fractional part.', example: 'trunc(1.9)' },
            { name: 'sign', signature: 'sign(n)', description: 'Returns -1, 0, or 1 based on sign.', example: 'sign(-42)' },
            { name: 'hex', signature: 'hex(n) or n | hex', description: 'Formats an integer as hexadecimal with a 0x prefix.', example: 'hex(255)', notes: 'Requires a whole number (integer). Formats negative values with a leading minus (hex(-255) -> -0xff). Works in call form, scalar pipe (255 | hex), and list pipe (1..3 | hex).' },
            { name: 'bin', signature: 'bin(n) or n | bin', description: 'Formats an integer as binary with a 0b prefix.', example: 'bin(6)', notes: 'Requires a whole number (integer). Formats negative values with a leading minus (bin(-6) -> -0b110). Works in call form, scalar pipe (6 | bin), and list pipe (1..3 | bin).' },
            { name: 'oct', signature: 'oct(n) or n | oct', description: 'Formats an integer as octal with a 0o prefix.', example: 'oct(18)', notes: 'Requires a whole number (integer). Formats negative values with a leading minus (oct(-18) -> -0o22). Works in call form, scalar pipe (18 | oct), and list pipe (1..3 | oct).' },
        ],
    },
    {
        id: 'bitwise-functions',
        title: 'Bitwise Functions',
        intro: 'Bitwise operations on integer literals (not decimal results or variables from earlier lines; function names are case-insensitive). Pipe results into | bin or | hex to display them in binary or hexadecimal.',
        functions: [
            { name: 'bitand', signature: 'bitand(a, b)', description: 'Bitwise AND of two integers.', example: 'bitand(0b1010, 0b1100) | bin', notes: 'Evaluates to 0b1000 (decimal 8).' },
            { name: 'bitor', signature: 'bitor(a, b)', description: 'Bitwise inclusive OR of two integers.', example: 'bitor(0b1010, 0b1100) | bin', notes: 'Evaluates to 0b1110 (decimal 14).' },
            { name: 'bitxor', signature: 'bitxor(a, b)', description: 'Bitwise XOR (exclusive OR) of two integers.', example: 'bitxor(0b1010, 0b1100) | bin', notes: 'Evaluates to 0b110 (decimal 6).' },
            { name: 'bitnand', signature: 'bitnand(a, b)', description: 'Bitwise AND NOT of two integers (clears bits in a that are set in b).', example: 'bitnand(0b1010, 0b1100) | bin', notes: 'Evaluates to 0b10 (decimal 2).' },
            { name: 'bitnot', signature: 'bitnot(a)', description: 'Bitwise NOT (inverts all bits of an integer).', example: 'bitnot(0b1010) | bin', notes: 'Evaluates to -0b1011 (decimal -11).' },
            { name: 'bitshl', signature: 'bitshl(a, n)', description: 'Bitwise left shift of integer a by n bits.', example: 'bitshl(0b101101, 2) | bin', notes: 'Evaluates to 0b10110100 (decimal 180).' },
            { name: 'bitshr', signature: 'bitshr(a, n)', description: 'Bitwise arithmetic right shift of integer a by n bits (preserves the sign bit).', example: 'bitshr(0b101101, 2) | bin', notes: 'Evaluates to 0b1011 (decimal 11).' },
            { name: 'bitushr', signature: 'bitushr(a, n)', description: 'Bitwise unsigned right shift of integer a by n bits (fills vacated bits with zeros).', example: 'bitushr(0b101101, 2) | bin', notes: 'Evaluates to 0b1011 (decimal 11). On negative integers, shifts in leading zeros instead of preserving the sign bit.' },
        ],
    },
    {
        id: 'array-functions',
        title: 'List and Pipeline Functions',
        intro: 'Filtering, projection, aggregation, searching, and sorting over Run-Calc lists ([...]).',
        functions: [
            { name: 'all', signature: 'all(list, predicate)', description: 'True when every element matches the predicate.', notes: 'For # item predicates, prefer [10, 20] | filter(# > 5) | count == 2.' },
            { name: 'any', signature: 'any(list, predicate)', description: 'True when at least one element matches the predicate.', notes: 'For # item predicates, combine filter(...) with count > 0.' },
            { name: 'one', signature: 'one(list, predicate)', description: 'True when exactly one element matches the predicate.' },
            { name: 'none', signature: 'none(list, predicate)', description: 'True when no elements match the predicate.' },
            { name: 'map', signature: 'list | map(expression)', description: 'Transforms each item (referred to as #) and returns a new list.', example: '[1, 2, 3] | map(# * 2)' },
            { name: 'filter', signature: 'list | filter(condition)', description: 'Keeps only items (referred to as #) that satisfy the condition.', example: '[1, 2, 3, 4] | filter(# > 2)' },
            { name: 'find', signature: 'find(list, predicate)', description: 'Returns the first matching element.', notes: 'For # item predicates, use list | filter(# > 2) | first.' },
            { name: 'findIndex', signature: 'findIndex(list, predicate)', description: 'Returns the index of the first matching element.' },
            { name: 'findLast', signature: 'findLast(list, predicate)', description: 'Returns the last matching element.', notes: 'For # item predicates, use list | filter(# > 2) | last.' },
            { name: 'findLastIndex', signature: 'findLastIndex(list, predicate)', description: 'Returns the index of the last matching element.' },
            { name: 'len', signature: 'len(list)', description: 'Returns the number of items in a list.', example: 'len([10, 20, 30])' },
            { name: 'count', signature: 'count(list)', description: 'Returns the number of items in a list (same as len).', example: 'count([10, 20, 30])', notes: 'To count matching items, use [10, 20, 30] | filter(# > 15) | count.' },
            { name: 'concat', signature: 'concat(list1, list2[, ...])', description: 'Concatenates two or more lists.', example: 'concat([1, 2], [3, 4])' },
            { name: 'flatten', signature: 'flatten(list)', description: 'Flattens nested lists into one level.', example: 'flatten([1, [2, 3]])' },
            { name: 'uniq', signature: 'uniq(list)', description: 'Removes duplicate values.', example: 'uniq([1, 2, 3, 2])' },
            { name: 'join', signature: 'join(list[, delimiter])', description: 'Joins a list of strings into one string.', example: "join(['a', 'b'], ',')" },
            { name: 'reduce', signature: 'reduce(list, predicate[, initialValue])', description: 'Reduces a list to a single value.' },
            { name: 'sum', signature: 'sum(list)', description: 'Sums numeric elements in a list.', example: 'sum([10, 20, 30])' },
            { name: 'mean', signature: 'mean(list)', description: 'Average of numeric elements.', example: 'mean([1, 2, 3])' },
            { name: 'median', signature: 'median(list)', description: 'Median of numeric elements.', example: 'median([1, 2, 3])' },
            { name: 'first', signature: 'first(list)', description: 'First element, or no value for an empty list.', example: 'first([1, 2, 3])' },
            { name: 'last', signature: 'last(list)', description: 'Last element, or no value for an empty list.', example: 'last([1, 2, 3])' },
            { name: 'take', signature: 'take(list, n)', description: 'Returns first n elements.', example: 'take([1, 2, 3, 4], 2)' },
            { name: 'reverse', signature: 'reverse(list)', description: 'Returns reversed copy of list.', example: 'reverse([3, 1, 4])' },
            { name: 'sort', signature: 'sort(list[, order])', description: "Sorts ascending by default, or descending with 'desc'.", example: "sort([3, 1, 4], 'desc')" },
            { name: 'sortBy', signature: 'sortBy(list[, predicate, order])', description: 'Sorts a list by a derived value.' },
            { name: 'avg', signature: 'avg(list)', description: 'Returns the average of numeric elements (alias for mean).', example: 'avg([1, 2, 3])' },
            { name: 'each', signature: 'list | each(mapper)', description: 'Transforms each item in a pipeline stage (alias for map).', example: '[0, PI / 2] | each(sin)' },
        ],
    },
    {
        id: 'app-specific-functions',
        title: 'App-Specific Function Extensions',
        intro: 'Additional functions provided by Run-Calc.',
        functions: [
            { name: 'normal', signature: 'normal()', description: 'Returns a random value from the standard normal distribution.', example: 'normal()' },
            { name: 'uniform', signature: 'uniform()', description: 'Returns a random value in [0, 1).', example: 'uniform()' },
        ],
    },
];

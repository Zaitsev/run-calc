import { describe, expect, it } from 'vitest';
import { splitHelpTextSegments, tokenizeCalcSnippet } from './helpCodeHighlight';

function getCalcSegments(text: string): string[] {
    return splitHelpTextSegments(text)
        .filter((seg) => seg.kind === 'calc')
        .map((seg) => seg.value);
}

describe('helpCodeHighlight', () => {
    it('extracts simple arithmetic formula without trailing period', () => {
        const text = 'Type a formula in plain text, for example: 2 + 2 * 4.';
        expect(getCalcSegments(text)).toEqual(['2 + 2 * 4']);
        expect(splitHelpTextSegments(text).at(-1)).toEqual({ kind: 'text', value: '.' });
    });

    it('extracts arithmetic expression with inline evaluated result', () => {
        const text = 'Press Enter to calculate the current line. Run-Calc adds the result right on the same line: 2 + 2 * 4 = 10.';
        expect(getCalcSegments(text)).toEqual(['2 + 2 * 4 = 10']);

        const tokens = tokenizeCalcSnippet('2 + 2 * 4 = 10');
        expect(tokens.some((t) => t.type === 'result' && t.value === '= 10')).toBe(true);
        expect(tokens.some((t) => t.type === 'number' && t.value === '2')).toBe(true);
        expect(tokens.some((t) => t.type === 'operator' && t.value === '+')).toBe(true);
    });

    it('extracts both scalar and list variable assignments', () => {
        const text = 'Save values in variables so you can reuse them later: total = 120 or @prices = [19, 35, 42] (@ is optional on list names).';
        expect(getCalcSegments(text)).toEqual(['total = 120', '@prices = [19, 35, 42]']);

        const tokens = tokenizeCalcSnippet('@prices = [19, 35, 42]');
        expect(tokens.find((t) => t.value === '@prices')?.type).toBe('variable-decl');
        expect(tokens.some((t) => t.type === 'result')).toBe(false);
    });

    it('extracts multi-statement semicolon chains', () => {
        const text = 'Chain multiple statements on one line with ; (for example, a = 10; b = 20; a + b = 30), or wrap multi-statement expressions in backticks (`...`).';
        expect(getCalcSegments(text)).toEqual(['a = 10; b = 20; a + b = 30']);

        const tokens = tokenizeCalcSnippet('a = 10; b = 20; a + b = 30');
        expect(tokens.some((t) => t.type === 'result' && t.value === '= 30')).toBe(true);
        expect(tokens.some((t) => t.type === 'variable-decl' && t.value === 'a')).toBe(true);
        expect(tokens.some((t) => t.type === 'variable-decl' && t.value === 'b')).toBe(true);
    });

    it('extracts list pipelines with trailing result', () => {
        const text = 'Use | pipelines to process lists step by step: @prices | filter(# > 20) | sum = 77.';
        expect(getCalcSegments(text)).toEqual(['@prices | filter(# > 20) | sum = 77']);

        const tokens = tokenizeCalcSnippet('@prices | filter(# > 20) | sum = 77');
        expect(tokens.some((t) => t.type === 'variable' && t.value === '@prices')).toBe(true);
        expect(tokens.some((t) => t.type === 'function' && t.value === 'filter')).toBe(true);
        expect(tokens.some((t) => t.type === 'function' && t.value === 'sum')).toBe(true);
        expect(tokens.some((t) => t.type === 'result' && t.value === '= 77')).toBe(true);
    });

    it('extracts assignment with inline comment', () => {
        const text = 'Use " to add a note at the end of a line: total = price * qty " monthly subtotal.';
        expect(getCalcSegments(text)).toEqual(['total = price * qty " monthly subtotal']);

        const tokens = tokenizeCalcSnippet('total = price * qty " monthly subtotal');
        expect(tokens.some((t) => t.type === 'comment' && t.value === ' " monthly subtotal')).toBe(true);
        expect(tokens.some((t) => t.type === 'variable-decl' && t.value === 'total')).toBe(true);
    });

    it('does not highlight plain prose or keyboard shortcuts', () => {
        expect(getCalcSegments('Switch between Light, Dark, High Contrast, System, or community themes in Settings → Appearance.')).toEqual([]);
        expect(getCalcSegments('Zoom editor text with Ctrl/Cmd + = / - or pinch-to-zoom.')).toEqual([]);
        expect(getCalcSegments('Pick Auto, Full, Financial (2), Intermediate (4), or 0–15 digits.')).toEqual([]);
    });
});

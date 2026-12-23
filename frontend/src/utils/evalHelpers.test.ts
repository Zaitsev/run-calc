import { describe, expect, it } from 'vitest';
import { formatExprValue } from './evalHelpers';

describe('formatExprValue', () => {
    it('formats numeric array elements using precision and scientificNotation', () => {
        const values = [0.8414709848078965, 0.9092974268256816, 0.1411200080598672];

        expect(formatExprValue(values, false, 0, '.', 4, false)).toBe('[0.8415, 0.9093, 0.1411]');
        expect(formatExprValue(values, false, 0, ',', 4, false)).toBe('[0.8415, 0.9093, 0.1411]');
        expect(formatExprValue(values, false, 0, '.', 'full', false)).toBe(
            '[0.8414709848078965, 0.9092974268256816, 0.1411200080598672]',
        );
    });

    it('formats nested arrays and preserves non-numeric elements', () => {
        const nested = [[1.23456, 2], 'ok', true, null];

        expect(formatExprValue(nested, false, 0, '.', 2, false)).toBe('[[1.23, 2], "ok", true, null]');
    });

    it('applies scientific notation inside numeric arrays when enabled', () => {
        expect(formatExprValue([12345678, 0.00000001234], false, 0, '.', 2, true)).toBe('[1.23e+7, 1.23e-8]');
    });

    it('renders base-formatted integer literals unquoted inside arrays', () => {
        expect(formatExprValue(['0x1', '0x2', '-0xff'], false, 0, '.', 4, false)).toBe('[0x1, 0x2, -0xff]');
        expect(formatExprValue(['0b1', '0b10', '0o7'], false, 0, '.', 4, false)).toBe('[0b1, 0b10, 0o7]');
        expect(formatExprValue(['0x1', 'plain text'], false, 0, '.', 4, false)).toBe('[0x1, "plain text"]');
    });
});

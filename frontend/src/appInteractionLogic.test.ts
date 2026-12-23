import {describe, expect, it} from 'vitest';
import {
    buildEvaluationExpression,
    buildStaleLineDetails,
    computeResultCopyButtonLayout,
    getCopyableNumericResultText,
    getLastEvaluatedLineInfo,
    isLineEmptyAfterRemovingSelection,
    getPreservedCaretOffset,
    getFriendlyEvalErrorMessage,
    parseNumericText,
    reformatComputedLineResult,
    shouldSkipEvaluationAtCaret,
    stripMarkdownCodeFences,
    shouldSkipEvaluation,
    shouldAutoReevaluateStaleLines,
    shouldScheduleStaleVerification,
    SHADOW_STALE_MARKER,
    UNEVALUATED_STALE_MARKER,
} from './appInteractionLogic';

describe('app interaction helpers', () => {
    it('skips evaluation for empty and comment-only lines', () => {
        expect(shouldSkipEvaluation('   ')).toBe(true);
        expect(shouldSkipEvaluation('" note')).toBe(true);
        expect(shouldSkipEvaluation('2 + 3 " note')).toBe(false);
    });

    it('skips evaluation when Enter is pressed inside trailing comment text', () => {
        expect(shouldSkipEvaluationAtCaret('2 + 3 " note', 0)).toBe(false);
        expect(shouldSkipEvaluationAtCaret('2 + 3 " note', 6)).toBe(false);
        expect(shouldSkipEvaluationAtCaret('2 + 3 " note', 8)).toBe(true);
        expect(shouldSkipEvaluationAtCaret('" note', 3)).toBe(true);
    });

    it('preserves caret position on replacement lines within bounds', () => {
        expect(getPreservedCaretOffset(4, 12)).toBe(4);
        expect(getPreservedCaretOffset(20, 8)).toBe(8);
        expect(getPreservedCaretOffset(-5, 8)).toBe(0);
    });

    it('accepts only numeric text for clipboard-compatible copy and paste flows', () => {
        expect(parseNumericText('  12.5 ')).toBe('12.5');
        expect(parseNumericText('-1,25e3')).toBe('-1,25e3');
        expect(parseNumericText(' 0x2d ')).toBe('0x2d');
        expect(parseNumericText('-0xff')).toBe('-0xff');
        expect(parseNumericText('0b101101')).toBe('0b101101');
        expect(parseNumericText('0o55')).toBe('0o55');
        expect(parseNumericText('true')).toBeNull();
        expect(parseNumericText('[1, 2]')).toBeNull();
    });

    it('builds operator carry-over expression only when last result exists', () => {
        const format = (value: number, delimiter: '.' | ',') =>
            delimiter === ',' ? String(value).replace('.', ',') : String(value);

        expect(buildEvaluationExpression('+2', '+2', 5, '.', format)).toBe('5+2');
        expect(buildEvaluationExpression('-3', '-3', 1.5, ',', format)).toBe('1,5-3');
        expect(buildEvaluationExpression('2+3', '2+3', 5, '.', format)).toBe('2+3');
        expect(buildEvaluationExpression('+2', '+2', null, '.', format)).toBe('+2');
    });

    it('uses variable name instead of result when variable-first inlining is enabled', () => {
        const format = (value: number, delimiter: '.' | ',') =>
            delimiter === ',' ? String(value).replace('.', ',') : String(value);

        // Variable assignment: should use variable name
        expect(buildEvaluationExpression('+', '+', 5, '.', format, 'a', true)).toBe('a+');
        expect(buildEvaluationExpression('+2', '+2', 5, '.', format, 'a', true)).toBe('a+2');
        expect(buildEvaluationExpression('*3', '*3', 10, '.', format, 'price', true)).toBe('price*3');
        expect(buildEvaluationExpression('-1', '-1', 42, '.', format, '@arr', true)).toBe('@arr-1');

        // Regular expression (no declared label): should still use result
        expect(buildEvaluationExpression('+2', '+2', 5, '.', format, null, true)).toBe('5+2');

        // When disabled: should use result even though a label is available
        expect(buildEvaluationExpression('+2', '+2', 5, '.', format, 'a', false)).toBe('5+2');

        // Without a declared label: should use result
        expect(buildEvaluationExpression('+2', '+2', 5, '.', format, null, true)).toBe('5+2');

        // Base-formatted literals are preserved verbatim instead of formatted as decimal
        expect(buildEvaluationExpression('+', '+', 22, '.', format, null, false, '0x16')).toBe('0x16+');
        expect(buildEvaluationExpression('+1', '+1', -255, ',', format, null, true, '-0xff')).toBe('-0xff+1');
        expect(buildEvaluationExpression('*2', '*2', 6, '.', format, null, false, '0b110')).toBe('0b110*2');
        expect(buildEvaluationExpression('-3', '-3', 18, '.', format, null, false, '0o22')).toBe('0o22-3');
        expect(buildEvaluationExpression('+', '+', null, '.', format, null, false, '0x16')).toBe('0x16+');
        expect(buildEvaluationExpression('2+3', '2+3', 22, '.', format, null, false, '0x16')).toBe('2+3');

        // Pipe carry-over inserts a space before | and supports numbers, variables, base literals, and lists
        expect(buildEvaluationExpression('|', '|', 45, '.', format)).toBe('45 |');
        expect(buildEvaluationExpression('| hex', '| hex', 45, '.', format)).toBe('45 | hex');
        expect(buildEvaluationExpression('|', '|', 45, '.', format, 'a', true)).toBe('a |');
        expect(buildEvaluationExpression('|', '|', 22, '.', format, null, false, '0x16')).toBe('0x16 |');
        expect(buildEvaluationExpression('|', '|', null, '.', format, null, false, '[1, 2, 3]')).toBe('[1, 2, 3] |');
        expect(buildEvaluationExpression('|', '|', null, '.', format, '@arr', true, '[1, 2, 3]')).toBe('@arr |');
    });

    it('maps syntax and math failures to user-friendly messages', () => {
        expect(getFriendlyEvalErrorMessage('hex expects an integer value')).toContain('whole number');
        expect(getFriendlyEvalErrorMessage('mismatched input )')).toContain('typing mistake');
        expect(getFriendlyEvalErrorMessage('division by zero')).toContain('Division by zero');
        expect(getFriendlyEvalErrorMessage('unknown variable price')).toContain('not recognized');
        expect(getFriendlyEvalErrorMessage('some unexpected backend issue')).toContain('Cannot evaluate');
    });

    it('labels background-check stale markers', () => {
        const stale = buildStaleLineDetails(
            {
                2: {[SHADOW_STALE_MARKER]: -1},
            },
        );

        expect(stale.get(2)).toEqual(['background check']);
    });

    it('labels unevaluated stale markers', () => {
        const stale = buildStaleLineDetails(
            {
                4: {[UNEVALUATED_STALE_MARKER]: -1},
            },
        );

        expect(stale.get(4)).toEqual(['not evaluated']);
    });

    it('keeps stale verification on when auto-eval is off', () => {
        expect(shouldScheduleStaleVerification(false)).toBe(true);
        expect(shouldScheduleStaleVerification(true)).toBe(false);
    });

    it('only auto re-evaluates on a fresh enter sequence when auto-eval is enabled', () => {
        expect(shouldAutoReevaluateStaleLines({
            autoEval: false,
            isWorksheetLocked: false,
            isAIQueryPending: false,
            isReevaluatingAll: false,
            autoEvalEnterSequence: 1,
            processedAutoEvalEnterSequence: 0,
        })).toBe(false);

        expect(shouldAutoReevaluateStaleLines({
            autoEval: true,
            isWorksheetLocked: false,
            isAIQueryPending: false,
            isReevaluatingAll: false,
            autoEvalEnterSequence: 1,
            processedAutoEvalEnterSequence: 0,
        })).toBe(true);

        expect(shouldAutoReevaluateStaleLines({
            autoEval: true,
            isWorksheetLocked: false,
            isAIQueryPending: false,
            isReevaluatingAll: false,
            autoEvalEnterSequence: 1,
            processedAutoEvalEnterSequence: 1,
        })).toBe(false);
    });

    it('strips markdown code fences from AI code blocks before insertion', () => {
        expect(stripMarkdownCodeFences('```\na = 1..10\nmean_a = a | avg\n```')).toBe('a = 1..10\nmean_a = a | avg');
        expect(stripMarkdownCodeFences('```calc\na = 1..10\nmean_a = a | avg\n```')).toBe('a = 1..10\nmean_a = a | avg');
        expect(stripMarkdownCodeFences('a = 1..10\nmean_a = a | avg')).toBe('a = 1..10\nmean_a = a | avg');
    });

    it('reformats computed numeric suffixes while preserving quote comments', () => {
        const format = (value: number, delimiter: '.' | ',', precision: 'auto' | 'full' | number) => {
            if (precision === 'auto') {
                return String(Number(value.toFixed(10)));
            }
            if (precision === 'full') {
                return String(value);
            }

            const fixed = value.toFixed(precision).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
            return delimiter === ',' ? fixed.replace('.', ',') : fixed;
        };

        expect(reformatComputedLineResult('2/3 = 0.6666666667 " note', '.', 2, false, format)).toBe('2/3 = 0.67 " note');
    });

    it('reformats declaration result suffixes based on last equals marker', () => {
        const format = (value: number) => value.toFixed(2).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');

        expect(reformatComputedLineResult('v = 2/3 = 0.6666666667', '.', 2, false, format)).toBe('v = 2/3 = 0.67');
        expect(reformatComputedLineResult('v = 2/3 " keep', '.', 2, false, format)).toBe('v = 2/3 " keep');
        expect(reformatComputedLineResult('hex(255) = 0xff', '.', 2, false, format)).toBe('hex(255) = 0xff');
        expect(reformatComputedLineResult('bin(6) = 0b110', '.', 2, false, format)).toBe('bin(6) = 0b110');
        expect(reformatComputedLineResult('oct(18) = 0o22', '.', 2, false, format)).toBe('oct(18) = 0o22');
        expect(reformatComputedLineResult('hex(-255) = -0xff', '.', 2, false, format)).toBe('hex(-255) = -0xff');
    });

    it('only exposes evaluated numeric results for result-copy actions', () => {
        expect(getCopyableNumericResultText('2 + 3 = 5', false)).toBe('5');
        expect(getCopyableNumericResultText('total = 2 + 3 = 5', true)).toBe('5');
        expect(getCopyableNumericResultText('45| hex = 0x2d', false)).toBe('0x2d');
        expect(getCopyableNumericResultText('45 | bin = 0b101101', false)).toBe('0b101101');
        expect(getCopyableNumericResultText('45 | oct = 0o55', false)).toBe('0o55');
        expect(getCopyableNumericResultText('h = 45 | hex = 0x2d', true)).toBe('0x2d');
        expect(getCopyableNumericResultText('h = 0x2d', true)).toBeNull();
        expect(getCopyableNumericResultText('total = 5', true)).toBeNull();
        expect(getCopyableNumericResultText('label = "ok" = ok', true)).toBeNull();
        expect(getCopyableNumericResultText('status = true', false)).toBeNull();
    });

    it('scans upward for the closest evaluated result', () => {
        expect(getLastEvaluatedLineInfo('2+2 = 4\n', 8)?.value).toBe(4);
        expect(getLastEvaluatedLineInfo('2+2 = 4\n3+3 = 9\n', 16)?.value).toBe(9);
        expect(getLastEvaluatedLineInfo('1+1 = 2\n\n\n3+3 = 9\n', 20)?.value).toBe(9);
    });

    it('returns null when no evaluated line exists above', () => {
        expect(getLastEvaluatedLineInfo('hello world\n', 12)).toBeNull();
        expect(getLastEvaluatedLineInfo('\n\n', 2)).toBeNull();
        expect(getLastEvaluatedLineInfo('2+2\n', 4)).toBeNull();
    });

    it('skips comment-only and AI trigger lines while scanning', () => {
        const content = '" a comment\n?ask ai\n2+2 = 4\n';
        expect(getLastEvaluatedLineInfo(content, 29)?.value).toBe(4);
    });

    it('returns null when only non-numeric results exist above', () => {
        expect(getLastEvaluatedLineInfo('label = "ok" = ok\n', 18)).toBeNull();
    });

    it('carries over evaluated list results only when allowList is enabled', () => {
        expect(getLastEvaluatedLineInfo('1..3 = [1, 2, 3]\n', 17)).toBeNull();
        expect(getLastEvaluatedLineInfo('1..3 = [1, 2, 3]\n', 17, {allowList: true})).toEqual({
            value: null,
            rawText: '[1, 2, 3]',
            declaredLabel: null,
        });
        expect(getLastEvaluatedLineInfo('a = 1..3 = [1, 2, 3]\n', 21, {allowList: true})).toEqual({
            value: null,
            rawText: '[1, 2, 3]',
            declaredLabel: 'a',
        });
    });

    it('carries over hex, bin, and oct formatted integer results with their raw literal text', () => {
        expect(getLastEvaluatedLineInfo('hex(22) = 0x16\n', 15)).toEqual({value: 22, rawText: '0x16', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('hex(255) = 0xff\n', 16)).toEqual({value: 255, rawText: '0xff', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('hex(-255) = -0xff\n', 18)).toEqual({value: -255, rawText: '-0xff', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('hex(0) = 0x0\n', 13)).toEqual({value: 0, rawText: '0x0', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('hex(-0) = -0x0\n', 15)).toEqual({value: 0, rawText: '-0x0', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('bin(6) = 0b110\n', 15)).toEqual({value: 6, rawText: '0b110', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('bin(-6) = -0b110\n', 17)).toEqual({value: -6, rawText: '-0b110', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('oct(18) = 0o22\n', 15)).toEqual({value: 18, rawText: '0o22', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('oct(-18) = -0o22\n', 17)).toEqual({value: -18, rawText: '-0o22', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('hex(22) = 0x16 " comment\n', 25)).toEqual({value: 22, rawText: '0x16', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('x = hex(22) = 0x16\n', 19)).toEqual({value: 22, rawText: '0x16', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('10 + 5 = 15\nhex(22) = 0x16\n', 27)).toEqual({value: 22, rawText: '0x16', declaredLabel: null});
        expect(getLastEvaluatedLineInfo('hex(22) = 0x16\nlabel = "ok" = ok\n', 33)).toEqual({value: 22, rawText: '0x16', declaredLabel: null});
    });

    it('scans past non-numeric lines to find an evaluated result', () => {
        const content = 'label = "ok" = ok\n2+2 = 4\n';
        expect(getLastEvaluatedLineInfo(content, 27)?.value).toBe(4);
    });

    it('handles European decimal (comma) separator', () => {
        expect(getLastEvaluatedLineInfo('PI = 3,14\n', 10)?.value).toBe(3.14);
    });

    it('extracts result from evaluated declaration lines', () => {
        const content = 'x = 3.14 * 2 = 6.28\n';
        expect(getLastEvaluatedLineInfo(content, 20)?.value).toBe(6.28);
    });

    it('skips unevaluated declaration lines', () => {
        const content = 'x = 3.14 * 2\n';
        expect(getLastEvaluatedLineInfo(content, 13)).toBeNull();
    });

    it('reports null declaredLabel for plain (non-declaration) expressions', () => {
        expect(getLastEvaluatedLineInfo('2+2 = 4\n', 8)?.declaredLabel).toBeNull();
    });

    it('reports the declared variable label alongside the value, in a single scan', () => {
        expect(getLastEvaluatedLineInfo('a = 3 = 3\n', 10)).toEqual({value: 3, declaredLabel: 'a'});
    });

    it('scans past multiple empty lines to find the closest evaluated declaration, matching the label with its own value', () => {
        const content = 'a = 3 = 3\n\n\n\n';
        expect(getLastEvaluatedLineInfo(content, 13)).toEqual({value: 3, declaredLabel: 'a'});
    });

    it('reports the @-prefixed label for list/array declarations', () => {
        expect(getLastEvaluatedLineInfo('@arr = [1,2,3] = 3\n', 19)?.declaredLabel).toBe('@arr');
    });

    it('detects when a line is empty after removing the active selection', () => {
        const line = '2+2 = 4';
        expect(isLineEmptyAfterRemovingSelection('', 0, 0, 0, 0)).toBe(true);
        expect(isLineEmptyAfterRemovingSelection('   ', 0, 3, 1, 1)).toBe(true);
        expect(isLineEmptyAfterRemovingSelection(line, 0, line.length, 2, 2)).toBe(false);
        expect(isLineEmptyAfterRemovingSelection(line, 0, line.length, 0, line.length)).toBe(true);
        expect(isLineEmptyAfterRemovingSelection(`  ${line}  `, 0, line.length + 4, 2, line.length + 2)).toBe(true);
        expect(isLineEmptyAfterRemovingSelection(line, 0, line.length, 0, 3)).toBe(false);
        expect(isLineEmptyAfterRemovingSelection(line, 0, line.length, 6, 7)).toBe(false);
        expect(isLineEmptyAfterRemovingSelection(`${line}\n3+3 = 6`, 0, line.length, 0, line.length + 1)).toBe(false);
    });

    it('positions result copy button next to the last wrapped character at single-line height', () => {
        const layout = computeResultCopyButtonLayout({
            anchorCharRect: {top: 150, bottom: 170, right: 260},
            overlayRect: {top: 40, left: 50, width: 400},
            lineHeightPx: 28,
            fallbackTop: 80,
            fallbackLeft: 650,
            minLeft: 20,
            scrollbarWidthPx: 10,
            clampToViewport: true,
        });

        // charCenterY = (150 + 170) / 2 - 40 = 120; top = 120 - 14 = 106
        // left = 260 - 50 + 6 = 216
        expect(layout).toEqual({top: 106, left: 216, height: 28});
    });

    it('clamps wrapped result copy button inside the visible viewport when the result reaches the right edge', () => {
        const layout = computeResultCopyButtonLayout({
            anchorCharRect: {top: 150, bottom: 170, right: 445},
            overlayRect: {top: 40, left: 50, width: 400},
            lineHeightPx: 28,
            fallbackTop: 80,
            fallbackLeft: 650,
            minLeft: 20,
            buttonWidthPx: 28,
            scrollbarWidthPx: 10,
            clampToViewport: true,
        });

        // maxLeft = 400 - 10 - 28 - 4 = 358
        expect(layout).toEqual({top: 106, left: 358, height: 28});
    });

    it('does not clamp result copy button horizontally when word wrap is disabled', () => {
        const layout = computeResultCopyButtonLayout({
            anchorCharRect: {top: 100, bottom: 120, right: 520},
            overlayRect: {top: 40, left: 50, width: 400},
            lineHeightPx: 28,
            fallbackTop: 56,
            fallbackLeft: 476,
            minLeft: 20,
            scrollbarWidthPx: 10,
            clampToViewport: false,
        });

        expect(layout).toEqual({top: 56, left: 476, height: 28});
    });

    it('falls back to measured line coordinates when overlay DOM rect is unavailable', () => {
        const layout = computeResultCopyButtonLayout({
            anchorCharRect: null,
            overlayRect: null,
            lineHeightPx: 28,
            fallbackTop: 92,
            fallbackLeft: 140,
            minLeft: 20,
            clampToViewport: true,
        });

        expect(layout).toEqual({top: 92, left: 140, height: 28});
    });
});

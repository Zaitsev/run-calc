import { describe, expect, it } from 'vitest';
import { parseClipboardPreviewEnabled, parseDefaultAngleUnit } from './DisplaySettingsContext';

describe('parseClipboardPreviewEnabled', () => {
    it('defaults to disabled when storage is empty or false', () => {
        expect(parseClipboardPreviewEnabled(null)).toBe(false);
        expect(parseClipboardPreviewEnabled('false')).toBe(false);
    });

    it('enables clipboard preview only for true', () => {
        expect(parseClipboardPreviewEnabled('true')).toBe(true);
    });
});

describe('parseDefaultAngleUnit', () => {
    it('defaults to degrees when storage is empty or invalid', () => {
        expect(parseDefaultAngleUnit(null)).toBe('deg');
        expect(parseDefaultAngleUnit('invalid')).toBe('deg');
    });

    it('restores saved deg and rad values', () => {
        expect(parseDefaultAngleUnit('deg')).toBe('deg');
        expect(parseDefaultAngleUnit('rad')).toBe('rad');
    });
});

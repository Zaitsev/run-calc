import { describe, expect, it } from 'vitest';
import {
    applyPinchDistanceToHelpFontScale,
    applyWheelZoomToHelpFontScale,
    clampHelpFontScale,
    getTouchPairDistance,
    stepHelpFontScale,
} from './helpZoom';
import { FONT_SCALE_MAX, FONT_SCALE_MIN } from '../constants';

describe('helpZoom', () => {
    it('clamps font scale to min and max bounds', () => {
        expect(clampHelpFontScale(0.1)).toBe(FONT_SCALE_MIN);
        expect(clampHelpFontScale(5)).toBe(FONT_SCALE_MAX);
        expect(clampHelpFontScale(1.25)).toBe(1.25);
        expect(clampHelpFontScale(Number.NaN)).toBe(1);
    });

    it('steps font scale cleanly by 0.1 increments', () => {
        expect(stepHelpFontScale(1, 1)).toBe(1.1);
        expect(stepHelpFontScale(1, -1)).toBe(0.9);
        expect(stepHelpFontScale(FONT_SCALE_MAX, 1)).toBe(FONT_SCALE_MAX);
        expect(stepHelpFontScale(FONT_SCALE_MIN, -1)).toBe(FONT_SCALE_MIN);
    });

    it('ignores wheel events without Ctrl/Meta or with Alt or zero delta', () => {
        expect(applyWheelZoomToHelpFontScale(1, { ctrlKey: false, metaKey: false, altKey: false, deltaY: -100 })).toBeNull();
        expect(applyWheelZoomToHelpFontScale(1, { ctrlKey: true, metaKey: false, altKey: true, deltaY: -100 })).toBeNull();
        expect(applyWheelZoomToHelpFontScale(1, { ctrlKey: true, metaKey: false, altKey: false, deltaY: 0 })).toBeNull();
    });

    it('steps discrete mouse wheel zoom by 0.1', () => {
        expect(applyWheelZoomToHelpFontScale(1, { ctrlKey: true, metaKey: false, altKey: false, deltaY: -100 })).toBe(1.1);
        expect(applyWheelZoomToHelpFontScale(1, { ctrlKey: false, metaKey: true, altKey: false, deltaY: 120 })).toBe(0.9);
    });

    it('applies smooth proportional zoom for trackpad pinch wheel events', () => {
        const zoomedIn = applyWheelZoomToHelpFontScale(1, { ctrlKey: true, metaKey: false, altKey: false, deltaY: -10, deltaMode: 0 });
        expect(zoomedIn).toBe(1.04);

        const zoomedOut = applyWheelZoomToHelpFontScale(1, { ctrlKey: true, metaKey: false, altKey: false, deltaY: 10, deltaMode: 0 });
        expect(zoomedOut).toBe(0.96);
    });

    it('computes touch pair distance and applies pinch scaling', () => {
        expect(getTouchPairDistance({ clientX: 0, clientY: 0 }, { clientX: 30, clientY: 40 })).toBe(50);
        expect(applyPinchDistanceToHelpFontScale(1, 100, 150)).toBe(1.5);
        expect(applyPinchDistanceToHelpFontScale(1, 100, 50)).toBe(FONT_SCALE_MIN);
        expect(applyPinchDistanceToHelpFontScale(1, 0, 100)).toBe(1);
    });
});

import {
    FONT_SCALE_MAX,
    FONT_SCALE_MIN,
    FONT_SCALE_STEP,
} from '../constants';

const TRACKPAD_PINCH_DELTA_THRESHOLD = 40;
const TRACKPAD_PINCH_SENSITIVITY = 0.004;

export type HelpWheelZoomEventLike = {
    ctrlKey: boolean;
    metaKey: boolean;
    altKey: boolean;
    deltaY: number;
    deltaMode?: number;
};

export type TouchPointLike = {
    clientX: number;
    clientY: number;
};

export function clampHelpFontScale(scale: number): number {
    if (!Number.isFinite(scale)) {
        return 1;
    }
    const clamped = Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, scale));
    return Math.round(clamped * 1000) / 1000;
}

export function stepHelpFontScale(current: number, direction: 1 | -1): number {
    const next = Math.round((current + direction * FONT_SCALE_STEP) * 10) / 10;
    return clampHelpFontScale(next);
}

export function applyWheelZoomToHelpFontScale(
    current: number,
    event: HelpWheelZoomEventLike,
): number | null {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.deltaY === 0) {
        return null;
    }

    const isPixelMode = (event.deltaMode ?? 0) === 0;
    const isTrackpadPinch = isPixelMode && Math.abs(event.deltaY) < TRACKPAD_PINCH_DELTA_THRESHOLD;

    if (isTrackpadPinch) {
        const delta = -event.deltaY * TRACKPAD_PINCH_SENSITIVITY;
        return clampHelpFontScale(current + delta);
    }

    return stepHelpFontScale(current, event.deltaY < 0 ? 1 : -1);
}

export function getTouchPairDistance(a: TouchPointLike, b: TouchPointLike): number {
    return Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
}

export function applyPinchDistanceToHelpFontScale(
    startScale: number,
    startDistance: number,
    currentDistance: number,
): number {
    if (startDistance <= 0 || currentDistance <= 0) {
        return clampHelpFontScale(startScale);
    }
    return clampHelpFontScale(startScale * (currentDistance / startDistance));
}

import { useEffect, useRef } from 'react';
import {
    applyPinchDistanceToHelpFontScale,
    applyWheelZoomToHelpFontScale,
    clampHelpFontScale,
    getTouchPairDistance,
} from '../utils/helpZoom';

type WebKitGestureEvent = Event & { scale?: number };

interface UsePinchZoomOptions {
    scale: number;
    setScale: (next: number) => void;
    enabled?: boolean;
}

export function usePinchZoom({ scale, setScale, enabled = true }: UsePinchZoomOptions): void {
    const scaleRef = useRef<number>(scale);
    const setScaleRef = useRef(setScale);
    const pinchStateRef = useRef<{ startDistance: number; startScale: number } | null>(null);
    const gestureStartScaleRef = useRef<number | null>(null);

    scaleRef.current = scale;
    setScaleRef.current = setScale;

    useEffect(() => {
        if (!enabled) {
            return;
        }

        const onWheel = (event: WheelEvent) => {
            const next = applyWheelZoomToHelpFontScale(scaleRef.current, event);
            if (next === null) {
                return;
            }
            event.preventDefault();
            setScaleRef.current(next);
        };

        const onTouchStart = (event: TouchEvent) => {
            if (event.touches.length === 2) {
                pinchStateRef.current = {
                    startDistance: getTouchPairDistance(event.touches[0], event.touches[1]),
                    startScale: scaleRef.current,
                };
            } else {
                pinchStateRef.current = null;
            }
        };

        const onTouchMove = (event: TouchEvent) => {
            const pinch = pinchStateRef.current;
            if (!pinch || event.touches.length !== 2) {
                return;
            }
            event.preventDefault();
            const currentDistance = getTouchPairDistance(event.touches[0], event.touches[1]);
            setScaleRef.current(
                applyPinchDistanceToHelpFontScale(pinch.startScale, pinch.startDistance, currentDistance),
            );
        };

        const clearPinch = () => {
            pinchStateRef.current = null;
        };

        const onGestureStart = (event: WebKitGestureEvent) => {
            event.preventDefault();
            gestureStartScaleRef.current = scaleRef.current;
        };

        const onGestureChange = (event: WebKitGestureEvent) => {
            if (gestureStartScaleRef.current === null || typeof event.scale !== 'number') {
                return;
            }
            event.preventDefault();
            setScaleRef.current(clampHelpFontScale(gestureStartScaleRef.current * event.scale));
        };

        const onGestureEnd = () => {
            gestureStartScaleRef.current = null;
        };

        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', clearPinch, { passive: true });
        window.addEventListener('touchcancel', clearPinch, { passive: true });
        window.addEventListener('gesturestart', onGestureStart as EventListener, { passive: false });
        window.addEventListener('gesturechange', onGestureChange as EventListener, { passive: false });
        window.addEventListener('gestureend', onGestureEnd as EventListener, { passive: true });

        return () => {
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('touchstart', onTouchStart);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', clearPinch);
            window.removeEventListener('touchcancel', clearPinch);
            window.removeEventListener('gesturestart', onGestureStart as EventListener);
            window.removeEventListener('gesturechange', onGestureChange as EventListener);
            window.removeEventListener('gestureend', onGestureEnd as EventListener);
        };
    }, [enabled]);
}

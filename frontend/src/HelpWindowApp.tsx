import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Events } from '@wailsio/runtime';
import { CloseHelpWindow } from '../bindings/calc/app';
import './App.css';
import { HelpPanel } from './HelpPanel';
import { getPrimaryShortcutAction } from './editorShortcuts';
import { usePinchZoom } from './hooks/usePinchZoom';
import type { HelpPage } from './types/app';
import {
    DEFAULT_UI_FONT_SCALE,
    FONT_SCALE_MAX,
    FONT_SCALE_MIN,
    HELP_FONT_SCALE_STORAGE_KEY,
    HELP_SITE_URL,
    UI_FONT_SCALE_STORAGE_KEY,
} from './constants';
import { clampHelpFontScale, stepHelpFontScale } from './utils/helpZoom';

const VALID_HELP_PAGES: ReadonlySet<string> = new Set<HelpPage>([
    'basics',
    'operations',
    'shortcuts',
    'new',
    'worksheets',
]);

export function parseHelpPageParam(raw: string | null | undefined): HelpPage {
    if (raw && VALID_HELP_PAGES.has(raw)) {
        return raw as HelpPage;
    }
    return 'basics';
}

function readInitialHelpFontScale(): number {
    const raw = localStorage.getItem(HELP_FONT_SCALE_STORAGE_KEY)
        ?? localStorage.getItem(UI_FONT_SCALE_STORAGE_KEY);
    if (!raw) return DEFAULT_UI_FONT_SCALE;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return DEFAULT_UI_FONT_SCALE;
    return clampHelpFontScale(parsed);
}

interface HelpWindowAppProps {
    initialPage: HelpPage;
}

export function HelpWindowApp({ initialPage }: HelpWindowAppProps) {
    const [activePage, setActivePage] = useState<HelpPage>(initialPage);
    const [fontScale, setFontScale] = useState<number>(readInitialHelpFontScale);

    useEffect(() => {
        localStorage.setItem(HELP_FONT_SCALE_STORAGE_KEY, String(fontScale));
    }, [fontScale]);

    const changeFontScale = useCallback((direction: 1 | -1) => {
        setFontScale((current) => stepHelpFontScale(current, direction));
    }, []);

    const resetFontScale = useCallback(() => {
        setFontScale(DEFAULT_UI_FONT_SCALE);
    }, []);

    usePinchZoom({ scale: fontScale, setScale: setFontScale });

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                void CloseHelpWindow();
                return;
            }

            const action = getPrimaryShortcutAction(event);
            if (action === 'increase-font-size') {
                event.preventDefault();
                changeFontScale(1);
            } else if (action === 'decrease-font-size') {
                event.preventDefault();
                changeFontScale(-1);
            } else if (action === 'reset-font-size') {
                event.preventDefault();
                resetFontScale();
            }
        };

        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [changeFontScale, resetFontScale]);

    useEffect(() => {
        let unsubNavigate: (() => void) | undefined;
        try {
            unsubNavigate = Events.On('help:navigate', (ev) => {
                const payload = ev?.data ?? ev;
                if (typeof payload === 'string' && VALID_HELP_PAGES.has(payload)) {
                    setActivePage(payload as HelpPage);
                }
            });
        } catch {
            // Ignore outside Wails runtime
        }

        return () => {
            unsubNavigate?.();
        };
    }, []);

    const style = {
        '--ui-font-scale': fontScale,
    } as CSSProperties;

    const percent = Math.round(fontScale * 100);
    const isDefaultScale = Math.abs(fontScale - DEFAULT_UI_FONT_SCALE) < 0.005;

    return (
        <div className="help-window" style={style}>
            <div className="help-window-toolbar">
                <span className="help-window-title">Help</span>
                <div className="help-window-zoom" role="group" aria-label="Help text size">
                    {!isDefaultScale && (
                        <button
                            type="button"
                            className="settings-link-btn help-window-zoom-reset"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={resetFontScale}
                            title="Reset text size (Ctrl+0)"
                        >
                            Reset
                        </button>
                    )}
                    <div className="settings-stepper-group">
                        <button
                            type="button"
                            className="settings-stepper"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => changeFontScale(-1)}
                            disabled={fontScale <= FONT_SCALE_MIN}
                            aria-label="Decrease help font size"
                            title="Decrease text size (Ctrl+-)"
                        >
                            −
                        </button>
                        <span className="settings-stepper-value">{percent}%</span>
                        <button
                            type="button"
                            className="settings-stepper"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => changeFontScale(1)}
                            disabled={fontScale >= FONT_SCALE_MAX}
                            aria-label="Increase help font size"
                            title="Increase text size (Ctrl++)"
                        >
                            +
                        </button>
                    </div>
                </div>
            </div>
            <div className="help-window-body">
                <HelpPanel
                    helpSiteUrl={HELP_SITE_URL}
                    activeHelpPage={activePage}
                    onActiveHelpPageChange={setActivePage}
                />
            </div>
        </div>
    );
}

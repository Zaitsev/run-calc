import { useEffect, useRef, useState } from 'react';
import { Browser } from '@wailsio/runtime';
import { BookOpen, Check, Copy, ExternalLink, Shield, Sparkles, X } from 'lucide-react';
import appLogoDark from '../assets/images/icons/hare-calc-1024-black.png';
import appLogo from '../assets/images/icons/hare-calc-1024.png';
import { APP_VERSION } from '../constants';
import type { HelpPage } from '../types/app';

const GITHUB_URL = 'https://github.com/Zaitsev/run-calc';
const PRIVACY_URL = 'https://github.com/Zaitsev/run-calc/blob/main/PRIVACY_POLICY.md';
const LICENSE_URL = 'https://github.com/Zaitsev/run-calc/blob/main/LICENSE';

type Props = {
    open: boolean;
    isDarkTheme: boolean;
    onClose: () => void;
    onOpenHelp: (page?: HelpPage) => void;
};

export function AboutDialog({ open, isDarkTheme, onClose, onOpenHelp }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeBtnRef = useRef<HTMLButtonElement>(null);
    const [copied, setCopied] = useState(false);
    const copyTimerRef = useRef<number | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open) {
            if (!dialog.open) {
                dialog.showModal();
                closeBtnRef.current?.focus();
            }
        } else if (dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const handleClose = () => {
            dialog.returnValue = '';
            setCopied(false);
            onClose();
        };

        dialog.addEventListener('close', handleClose);
        return () => dialog.removeEventListener('close', handleClose);
    }, [onClose]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

        const isOutside = (e: PointerEvent) => {
            const rect = dialog.getBoundingClientRect();
            return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
        };

        let pressedOutside = false;
        const onPointerDown = (e: PointerEvent) => {
            pressedOutside = isOutside(e);
        };
        const onPointerUp = (e: PointerEvent) => {
            if (pressedOutside && isOutside(e)) {
                dialog.close();
            }
            pressedOutside = false;
        };

        dialog.addEventListener('pointerdown', onPointerDown);
        dialog.addEventListener('pointerup', onPointerUp);
        return () => {
            dialog.removeEventListener('pointerdown', onPointerDown);
            dialog.removeEventListener('pointerup', onPointerUp);
        };
    }, []);

    useEffect(() => {
        return () => {
            if (copyTimerRef.current !== null) {
                window.clearTimeout(copyTimerRef.current);
            }
        };
    }, []);

    const handleCopyVersion = async () => {
        const text = `Run-Calc ${APP_VERSION}`;
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            return;
        }
        setCopied(true);
        if (copyTimerRef.current !== null) {
            window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
            setCopied(false);
            copyTimerRef.current = null;
        }, 1800);
    };

    const handleOpenExternal = (url: string) => {
        void Browser.OpenURL(url);
    };

    const handleOpenHelpPage = (page?: HelpPage) => {
        onOpenHelp(page);
        dialogRef.current?.close();
    };

    return (
        <dialog
            ref={dialogRef}
            className="about-dialog"
            aria-labelledby="about-dialog-title"
            aria-describedby="about-dialog-description"
            {...({ closedby: 'any' } as Record<string, string>)}
        >
            <div className="about-dialog-surface">
                <button
                    type="button"
                    className="about-dialog-close-icon"
                    aria-label="Close About dialog"
                    onClick={() => dialogRef.current?.close()}
                >
                    <X size={16} strokeWidth={2} aria-hidden="true" />
                </button>

                <header className="about-dialog-header">
                    <div className="about-dialog-logo-frame">
                        <img
                            src={isDarkTheme ? appLogoDark : appLogo}
                            alt="Run-Calc logo"
                            className="about-dialog-logo"
                        />
                    </div>
                    <div className="about-dialog-identity">
                        <h1 id="about-dialog-title" className="about-dialog-title">Run-Calc</h1>
                        <div className="about-dialog-version-row">
                            <span className="about-dialog-version">v{APP_VERSION}</span>
                            <button
                                type="button"
                                className={`about-dialog-copy-btn${copied ? ' about-dialog-copy-btn--copied' : ''}`}
                                onClick={() => { void handleCopyVersion(); }}
                                aria-label={copied ? 'Version copied' : 'Copy version'}
                                title={copied ? 'Copied' : 'Copy version'}
                            >
                                {copied ? (
                                    <>
                                        <Check size={12} strokeWidth={2.4} aria-hidden="true" />
                                        <span>Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy size={12} strokeWidth={2} aria-hidden="true" />
                                        <span>Copy</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </header>

                <p id="about-dialog-description" className="about-dialog-description">
                    A fast, lightweight desktop calculator built like a notepad. Type naturally, press Enter, and get instant inline results—with optional BYOK AI when you need it.
                </p>

                <div className="about-dialog-notepad" aria-hidden="true">
                    <div className="about-dialog-note-line">
                        <span className="about-dialog-gutter">1</span>
                        <span className="about-dialog-code">
                            <span className="about-tok-var">style</span>
                            <span className="about-tok-op"> = </span>
                            <span className="about-tok-str">&apos;notepad, not a form&apos;</span>
                        </span>
                    </div>
                    <div className="about-dialog-note-line">
                        <span className="about-dialog-gutter about-dialog-gutter--var">v</span>
                        <span className="about-dialog-code">
                            <span className="about-tok-var">math</span>
                            <span className="about-tok-op"> = </span>
                            <span className="about-tok-num">2 + 3 * 4</span>
                            <span className="about-tok-comment"> &quot; instant inline results</span>
                        </span>
                    </div>
                    <div className="about-dialog-note-line">
                        <span className="about-dialog-gutter about-dialog-gutter--ai">?</span>
                        <span className="about-dialog-code about-tok-ai">
                            <span className="about-tok-ai-prefix">?</span> everyday math &amp; notes via BYOK AI
                        </span>
                    </div>
                </div>

                <nav className="about-dialog-links" aria-label="Resources">
                    <button type="button" className="about-dialog-link" onClick={() => handleOpenHelpPage()}>
                        <BookOpen size={14} strokeWidth={1.9} aria-hidden="true" />
                        <span>Help Docs</span>
                    </button>
                    <button type="button" className="about-dialog-link" onClick={() => handleOpenHelpPage('new')}>
                        <Sparkles size={14} strokeWidth={1.9} aria-hidden="true" />
                        <span>What&apos;s New</span>
                    </button>
                    <button type="button" className="about-dialog-link" onClick={() => handleOpenExternal(GITHUB_URL)}>
                        <ExternalLink size={14} strokeWidth={1.9} aria-hidden="true" />
                        <span>GitHub</span>
                    </button>
                    <button type="button" className="about-dialog-link" onClick={() => handleOpenExternal(PRIVACY_URL)}>
                        <Shield size={14} strokeWidth={1.9} aria-hidden="true" />
                        <span>Privacy Policy</span>
                    </button>
                </nav>

                <footer className="about-dialog-footer">
                    <div className="about-dialog-meta">
                        <span>&copy; 2026 Vlad Zaitsev</span>
                        <span aria-hidden="true">&middot;</span>
                        <button
                            type="button"
                            className="about-dialog-license-btn"
                            onClick={() => handleOpenExternal(LICENSE_URL)}
                        >
                            Source-Available License
                        </button>
                    </div>
                    <button
                        ref={closeBtnRef}
                        type="button"
                        className="recalc-btn-yes about-dialog-ok-btn"
                        onClick={() => dialogRef.current?.close()}
                    >
                        Close
                    </button>
                </footer>
            </div>
        </dialog>
    );
}

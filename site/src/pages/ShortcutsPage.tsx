import { HelpLayout } from '../components/HelpLayout';
import { HelpList } from '../components/HelpList';
import { helpContent } from '../content/helpContent';
import { Keyboard, Menu } from 'lucide-react';

export function ShortcutsPage() {
    return (
        <HelpLayout currentPage="shortcuts" title="Keyboard Shortcuts" subtitle="Fast interaction and navigation inside the app.">
            <section className="panel">
                <h2 className="icon-heading"><Keyboard size={20} />Shortcuts</h2>
                <p>
                    Use <kbd>Ctrl</kbd> on Windows and Linux or <kbd>Cmd</kbd> on macOS wherever you see{' '}
                    <kbd>Ctrl/Cmd</kbd>. Menu-only shortcuts (<kbd>Cmd + R</kbd> and <kbd>Cmd + Q</kbd>) apply on
                    macOS; on Windows and Linux, use the <strong><Menu size={14} className="inline-ui-icon" aria-hidden="true" /> Menu</strong> button or system tray.
                </p>
                <HelpList items={helpContent.shortcuts} />
                <p>
                    <strong>See also:</strong>{' '}
                    <a href="/getting-started">Getting Started</a> ·{' '}
                    <a href="/operations">Operations</a> ·{' '}
                    <a href="/worksheets">Worksheets</a> ·{' '}
                    <a href="/themes">Themes</a>
                </p>
            </section>
        </HelpLayout>
    );
}

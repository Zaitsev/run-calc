import { HelpLayout } from '../components/HelpLayout';
import { HelpList } from '../components/HelpList';
import { helpContent } from '../content/helpContent';
import { BookOpen, Lock, LockOpen, ShieldCheck } from 'lucide-react';

export function WorksheetsPage() {
    return (
        <HelpLayout currentPage="worksheets" title="Worksheets" subtitle="Organize independent calculations in tab-based workspaces — with optional password locking and encrypted files.">
            <section className="panel">
                <h2 className="icon-heading"><BookOpen size={20} />Working with Tabs</h2>
                <HelpList items={helpContent.worksheets} />
                <p>
                    <strong>Clearing vs. creating a tab:</strong> Clicking <strong>clear</strong> in the status bar (or{' '}
                    <strong>Menu → New worksheet</strong>) empties the current worksheet after confirmation, whereas{' '}
                    <strong>+</strong> or <kbd>Ctrl/Cmd + N</kbd> opens a separate new tab. In the confirmation dialog,
                    click <strong>Clear</strong> to remove all expressions, results, variables, and marked lines, or press{' '}
                    <kbd>Escape</kbd> (or click <strong>Cancel</strong>) to keep your worksheet as is.
                </p>
            </section>

            <section id="locking-and-security" className="panel">
                <h2 className="icon-heading"><Lock size={20} />Locking &amp; Auto-Lock Protection</h2>
                <p>
                    When you work with budgets, salaries, or private notes, you can lock individual worksheet tabs so
                    their contents stay hidden until you unlock them:
                </p>
                <ul>
                    <li><strong>Lock a tab:</strong> Press <kbd>Ctrl/Cmd + L</kbd> or right-click the tab and choose <strong>Lock worksheet</strong>. The first time you lock a tab, Run-Calc asks you to set a password.</li>
                    <li><strong>Lock indicators:</strong> Protected tabs show <Lock size={14} className="inline-ui-icon" aria-hidden="true" /> when locked and <LockOpen size={14} className="inline-ui-icon" aria-hidden="true" /> when unlocked. Locked tabs cannot be renamed or closed until unlocked.</li>
                    <li><strong>Remove protection:</strong> Unlock a tab, then right-click it and choose <strong>Remove worksheet lock</strong>.</li>
                    <li><strong>Inactivity auto-lock:</strong> In <strong>Settings → Privacy</strong>, choose an inactivity timeout (from <strong>Off</strong> up to <strong>30 minutes</strong>) to automatically lock inactive protected tabs when you step away (your active tab stays unlocked until you switch tabs, hide the window, or your computer sleeps).</li>
                    <li><strong>Lock on minimize or hide:</strong> Automatically lock protected worksheets whenever you hide or minimize the Run-Calc window.</li>
                    <li><strong>Lock on system sleep/resume:</strong> Automatically lock protected worksheets after your computer wakes from sleep.</li>
                </ul>
                <figure className="operations-step-figure">
                    <img
                        src="/images/tabs-and-lock.png"
                        alt="Run-Calc worksheet tab bar with lock indicators, locked worksheet overlay, and tab context menu"
                    />
                    <figcaption className="media-caption">
                        Locked worksheets hide their contents until unlocked with your password.
                    </figcaption>
                </figure>
            </section>

            <section id="encrypted-files" className="panel">
                <h2 className="icon-heading"><ShieldCheck size={20} />Encrypted File Save &amp; Load</h2>
                <p>
                    Need to back up a worksheet or keep a snapshot for later? Right-click any tab and choose{' '}
                    <strong>Save to file</strong> to store it as an encrypted <code>.rcalc</code> file on your machine
                    (or <strong>Export plain text</strong> for an unencrypted <code>.rcalc.json</code> copy). Use{' '}
                    <strong>Load from file</strong> to bring a saved worksheet back into a tab (loading renames the tab
                    to match the file name).
                </p>
                <p>
                    Encrypted <code>.rcalc</code> files use your local operating system keyring, so they can only be
                    decrypted on the same computer and user account.
                </p>
                <p>
                    All worksheets, variables, and settings stay local to your computer by default.{' '}
                    <strong>See also:</strong>{' '}
                    <a href="/getting-started">Getting Started</a> ·{' '}
                    <a href="/shortcuts">Keyboard shortcuts</a> ·{' '}
                    <a href="/privacy">Privacy summary</a>
                </p>
            </section>
        </HelpLayout>
    );
}

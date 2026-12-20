import { HelpLayout } from '../components/HelpLayout';
import { Calculator, SlidersHorizontal, Eye, Lock, Sparkles, Compass, HelpCircle, Menu, RotateCw } from 'lucide-react';

export function GettingStartedPage() {
    return (
        <HelpLayout
            currentPage="getting-started"
            title="Getting Started"
            subtitle="A two-minute tour of how Run-Calc works — from basic math to formatting, themes, secure tabs, and optional AI."
        >
            <section className="panel hero-panel">
                <span className="hero-badge">Basics &amp; Intro</span>
                <h2 className="hero-title">Everything you need to know in one place</h2>
                <p className="hero-subtitle">
                    Run-Calc works like a plain-text notepad that calculates as you go. Start with a single expression,
                    then explore formatting, visual options, tabs, and AI whenever you need them. A concise summary is
                    also available inside the app under <strong>In-app help</strong> (<HelpCircle size={14} className="inline-ui-icon" aria-hidden="true" /> in the status
                    bar or <strong><Menu size={14} className="inline-ui-icon" aria-hidden="true" /> Menu → Help</strong>) → <strong>Basics</strong>.
                </p>
                <div className="hero-cta-row">
                    <a className="hero-btn hero-btn--primary" href="/operations">Walkthrough &amp; Operations</a>
                    <a className="hero-btn hero-btn--secondary" href="/shortcuts">Shortcuts</a>
                    <a className="hero-btn hero-btn--secondary" href="/worksheets">Worksheets &amp; Locking</a>
                    <a className="hero-btn hero-btn--secondary" href="/themes">Themes</a>
                    <a className="hero-btn hero-btn--secondary" href="/byok">AI Assistant</a>
                </div>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Calculator size={20} />1. Basic Usage</h2>
                <p>
                    Type any expression on its own line (such as <code>2 + 2 * 4</code>) and press <kbd>Enter</kbd>.
                    Run-Calc appends <code>= 10</code> right on the same line. Start the next line with <code>+</code>,{' '}
                    <code>-</code>, <code>*</code>, or <code>/</code> to keep calculating from your previous result.
                </p>
                <p>
                    Give values memorable names with variables (<code>tax = 0.21</code>), process lists with{' '}
                    <code>|</code> pipelines, and add notes anywhere using <code>&quot;</code>.
                </p>
                <figure className="operations-step-figure">
                    <img
                        src="/images/getting-started-workspace.png"
                        alt="Run-Calc editor workspace showing worksheet tabs, left gutter cues, inline results, and the bottom status bar"
                    />
                    <figcaption className="media-caption">
                        Worksheet tabs, left gutter cues, inline results, and status bar controls in one view.
                    </figcaption>
                </figure>
                <p>
                    <strong>Read more:</strong>{' '}
                    <a href="/operations">Operations &amp; visual walkthrough</a> ·{' '}
                    <a href="/functions">Function reference</a>
                </p>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><SlidersHorizontal size={20} />2. Precision &amp; Number Formatting</h2>
                <p>
                    Control how numbers look from the status bar or <strong>Settings → Calculation</strong>. Pick{' '}
                    <strong>Auto</strong> (up to 10 decimals), <strong>Full</strong> (no rounding), quick presets like{' '}
                    <strong>Financial (2)</strong> and <strong>Intermediate (4)</strong>, or any fixed precision from{' '}
                    <code>0</code> to <code>15</code> decimal places.
                </p>
                <p>
                    You can also choose dot (<code>1.23</code>), comma (<code>1,23</code>), or your system decimal
                    separator, and toggle scientific notation for very large or small values. Pasting lines always
                    recalculates them; turn on <strong>Auto-calculate</strong> in Settings (or <strong>auto-eval</strong>{' '}
                    in the status bar) to refresh dependent lines automatically after pressing <kbd>Enter</kbd>.
                </p>
                <p>
                    <strong>Read more:</strong>{' '}
                    <a href="/operations#precision-and-formatting">Precision &amp; formatting guide</a>
                </p>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Eye size={20} />3. Visual &amp; Editor Options</h2>
                <p>
                    Zoom editor text on the fly with <strong>pinch-to-zoom</strong>,{' '}
                    <kbd>Ctrl/Cmd + mouse wheel</kbd>, or <kbd>Ctrl/Cmd + =</kbd> / <kbd>-</kbd> (
                    <kbd>Ctrl/Cmd + 0</kbd> resets), or use <strong>Menu → Increase font size</strong> /{' '}
                    <strong>Decrease font size</strong> / <strong>Reset font size</strong>. The Help window has its own
                    zoom controls, and you can adjust <strong>Menus &amp; Help panel text size</strong> and{' '}
                    <strong>Worksheet text size</strong> in <strong>Settings</strong>. Toggle word wrap with{' '}
                    <kbd>Alt + Z</kbd> or the <code>wrap: on/off</code> chip in the status bar, or switch between Light,
                    Dark, High Contrast, System, and Open VSX community themes.
                </p>
                <p>
                    You can resize the <strong>Settings</strong> drawer by dragging its left edge, double-clicking the
                    divider to reset its width, or using <kbd>ArrowLeft</kbd> / <kbd>ArrowRight</kbd> / <kbd>Home</kbd> /{' '}
                    <kbd>End</kbd> when the divider is focused. Use <strong>Menu</strong> in the status bar to{' '}
                    <strong>Reload app</strong>, <strong>Reset window layout</strong>, <strong>Open Full Help Site</strong>,
                    or check your installed version in <strong>About</strong>. In <strong>Settings → Window</strong>,
                    choose whether <strong>Close button behavior</strong> hides Run-Calc to the tray/menu bar (default)
                    or quits, or reset your window layout.
                </p>
                <p>
                    The left gutter gives instant feedback at a glance: red <code>!</code> markers highlight errors,{' '}
                    <RotateCw size={14} className="inline-ui-icon" aria-hidden="true" /> refresh icons mark out-of-date lines after a variable changes, <code>◆</code> marks
                    highlighted rows (click the gutter to toggle), and hovering reveals <code>+</code> buttons to insert
                    blank lines above or below.
                </p>
                <p>
                    <strong>Read more:</strong>{' '}
                    <a href="/themes">Themes &amp; Theme Store</a> ·{' '}
                    <a href="/operations#visual-cues">Reading the gutter &amp; visual cues</a> ·{' '}
                    <a href="/shortcuts">Keyboard shortcuts</a>
                </p>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Lock size={20} />4. Worksheets &amp; Secure Tabs</h2>
                <p>
                    Keep separate topics tidy with independent worksheet tabs — each tab has its own lines, variables,
                    and results, and saves automatically. Place the tab bar at the top, bottom, or left side in{' '}
                    <strong>Settings → Editor → Worksheet tabs position</strong>.
                </p>
                <p>
                    For sensitive numbers, lock any worksheet with a password (<kbd>Ctrl/Cmd + L</kbd>), enable
                    auto-lock on inactivity, when hidden or minimized, or on sleep, or export and open encrypted
                    worksheet files.
                </p>
                <p>
                    <strong>Read more:</strong>{' '}
                    <a href="/worksheets">Managing worksheets</a> ·{' '}
                    <a href="/worksheets#locking-and-security">Locking &amp; encrypted files</a> ·{' '}
                    <a href="/privacy">Privacy summary</a>
                </p>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Sparkles size={20} />5. Optional AI Assistant</h2>
                <p>
                    Need a unit conversion, quick lookup, or formula? Start a line with <code>?</code> for a direct
                    answer or <code>??</code> for a step-by-step explanation. AI inserts ready-to-run calculation lines
                    with named variables so you can edit and reuse them in later lines.
                </p>
                <p>
                    AI is completely optional and uses your own API key (BYOK) stored locally on your computer.
                </p>
                <p>
                    <strong>Read more:</strong>{' '}
                    <a href="/byok">Using AI &amp; setting up your key</a>
                </p>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Compass size={20} />Where to go next</h2>
                <ul>
                    <li><a href="/operations"><strong>Operations &amp; Real-World Examples</strong></a> — step-by-step walkthrough, formatting, and gutter cues.</li>
                    <li><a href="/shortcuts"><strong>Keyboard Shortcuts</strong></a> — keyboard commands for faster editing.</li>
                    <li><a href="/functions"><strong>Function Reference</strong></a> — built-in math functions, list pipelines, and constants.</li>
                </ul>
            </section>
        </HelpLayout>
    );
}

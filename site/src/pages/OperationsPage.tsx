import { HelpLayout } from '../components/HelpLayout';
import { HelpList } from '../components/HelpList';
import { WorksheetBlock } from '../components/WorksheetBlock';
import { helpContent, operationsVisualGuide } from '../content/helpContent';
import { PlayCircle, BookOpen, SlidersHorizontal, Eye, RotateCw, Copy, FileCode2 } from 'lucide-react';

export function OperationsPage() {
    return (
        <HelpLayout currentPage="operations" title="Operations" subtitle="A beginner-friendly path from first formula to practical workflows.">
            <section className="panel hero-panel operations-hero">
                <span className="hero-badge">Start Here</span>
                <h2 className="hero-title">Learn Run-Calc in four tiny wins</h2>
                <p className="hero-subtitle">
                    New to notepad-style calculators? Follow these four quick steps in order to go from your first
                    calculation to variables, lists, and AI help.
                </p>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><PlayCircle size={20} />Visual Walkthrough</h2>
                <div className="operations-step-grid">
                    {operationsVisualGuide.map((step, index) => (
                        <article key={step.id} className="operations-step-card">
                            <span className="operations-step-index">Step {index + 1}</span>
                            <h3>{step.title}</h3>
                            <p>{step.summary}</p>
                            <p className="operations-step-example">Example: <code>{step.example}</code></p>
                            <figure className="operations-step-figure">
                                <video controls muted playsInline aria-label={step.alt}>
                                    <source src={step.image} type="video/mp4" />
                                    Your browser does not support the video tag.
                                </video>
                            </figure>
                            <ul className="operations-step-notes">
                                {step.notes.map((note) => (
                                    <li key={note}>{note}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </section>

            <section id="examples" className="panel">
                <h2 className="icon-heading"><FileCode2 size={20} />Real-World Examples</h2>
                <p className="operations-intro-note">
                    Copy any of these plain-text worksheets straight into Run-Calc to try variables, pipelines, notes, and AI together.
                </p>
                <figure className="operations-step-figure">
                    <img
                        src="/images/operations-examples.png"
                        alt="Run-Calc desktop window showing notes, variables, a list pipeline, and inline results in a budget worksheet"
                    />
                    <figcaption className="media-caption">
                        Notes, variables, and list pipelines working together in one worksheet.
                    </figcaption>
                </figure>
                <div className="recipe-grid recipe-grid--two">
                    <article className="recipe-card">
                        <h3>Monthly Budget</h3>
                        <p>Combine variables, a list of bills, and inline notes.</p>
                        <WorksheetBlock
                            title="monthly-budget.rcalc"
                            code={`income = 4200\nrent = 1450\n@bills = [85, 62, 110, 48]\nfixed = rent + sum(@bills) = 1755\nincome - fixed = 2445 " remaining`}
                            copyText={`income = 4200\nrent = 1450\n@bills = [85, 62, 110, 48]\nfixed = rent + sum(@bills)\nincome - fixed " remaining`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Freelance Invoice &amp; Tax</h3>
                        <p>Chain variables cleanly so updating one number updates the rest.</p>
                        <WorksheetBlock
                            title="freelance-invoice.rcalc"
                            code={`hours = 24\nrate = 85\nsubtotal = hours * rate = 2040\ntax = subtotal * 0.21 = 428.4\nsubtotal + tax = 2468.4 " total due`}
                            copyText={`hours = 24\nrate = 85\nsubtotal = hours * rate\ntax = subtotal * 0.21\nsubtotal + tax " total due`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Filtering &amp; Averaging a List</h3>
                        <p>Filter a dataset and summarize it with pipeline stages.</p>
                        <WorksheetBlock
                            title="list-pipeline.rcalc"
                            code={`@scores = [72, 91, 84, 65, 95, 88]\n@scores | filter(# >= 80) | count = 4\n@scores | filter(# >= 80) | mean = 89.5\nhi = @scores | max = 95\nlo = @scores | min = 65\nhi - lo = 30 " spread`}
                            copyText={`@scores = [72, 91, 84, 65, 95, 88]\n@scores | filter(# >= 80) | count\n@scores | filter(# >= 80) | mean\nhi = @scores | max\nlo = @scores | min\nhi - lo " spread`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>AI Unit Conversion &amp; Follow-Up</h3>
                        <p>Ask AI inline — it inserts editable calculation lines with descriptive variable names you can reuse right below.</p>
                        <WorksheetBlock
                            title="ai-unit-conversion.rcalc"
                            code={`? speed of light in nautical miles\n" Speed of light in meters per second\nc_mps_val = 299792458 = 299792458\n" Meters in one international nautical mile\nmeters_per_nmi_val = 1852 = 1852\n" Speed of light in nautical miles per second\nc_nmi_per_sec_val = c_mps_val / meters_per_nmi_val = 161874.9773\nc_nmi_per_sec_val * 60 = 9712498.6393 " nautical miles per minute`}
                            copyText={`? speed of light in nautical miles\nc_mps_val = 299792458\nmeters_per_nmi_val = 1852\nc_nmi_per_sec_val = c_mps_val / meters_per_nmi_val\nc_nmi_per_sec_val * 60 " nautical miles per minute`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Bit Flags &amp; Base Formatting</h3>
                        <p>Combine binary, hex, and octal literals with bitwise functions and base formatting.</p>
                        <WorksheetBlock
                            title="bit-flags.rcalc"
                            code={`bitand(0b1010, 0b1100) | bin = 0b1000\nbitor(0b1010, 0b1100) | bin = 0b1110\nbitxor(0b1010, 0b1100) | hex = 0x6\nbitshl(0o10, 1) | oct = 0o20\nhex(255) = 0xff\n0xff + 1 = 256 " arithmetic with hex literal`}
                            copyText={`bitand(0b1010, 0b1100) | bin\nbitor(0b1010, 0b1100) | bin\nbitxor(0b1010, 0b1100) | hex\nbitshl(0o10, 1) | oct\nhex(255)\n0xff + 1 " arithmetic with hex literal`}
                        />
                    </article>
                </div>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><BookOpen size={20} />Operations Reference</h2>
                <HelpList items={helpContent.operations} />
            </section>

            <section id="precision-and-formatting" className="panel">
                <h2 className="icon-heading"><SlidersHorizontal size={20} />Precision &amp; Number Formatting</h2>
                <p>
                    Customize how Run-Calc formats results in <strong>Settings → Calculation</strong> or directly from
                    the status bar:
                </p>
                <ul>
                    <li><strong>Decimal places:</strong> Choose <strong>Auto</strong> (up to 10 decimals), <strong>Full</strong> (no rounding), quick presets like <strong>Financial (2)</strong> and <strong>Intermediate (4)</strong>, or any exact count from <code>0</code> to <code>15</code>.</li>
                    <li><strong>Decimal delimiter:</strong> Use dot (<code>1.23</code>), comma (<code>1,23</code>), or match your operating system setting.</li>
                    <li><strong>Scientific notation:</strong> Toggle compact notation (such as <code>1e+7</code> or <code>1e-7</code>) for very large or very small numbers (<strong>Scientific mode</strong> in the status bar <code>prec:</code> popover or <strong>Scientific notation</strong> in <strong>Settings → Calculation</strong>).</li>
                    <li><strong>Base formatting (hex, binary, octal):</strong> Format whole numbers with <code>hex(n)</code>, <code>bin(n)</code>, or <code>oct(n)</code> (or pipe them as <code>n | hex</code>, <code>n | bin</code>, <code>n | oct</code>). Results in <code>0x</code>, <code>0b</code>, or <code>0o</code> notation stay unchanged when you adjust decimal places or decimal separators, and carry over their base notation when you continue on the next line with <code>+</code>, <code>-</code>, <code>*</code>, or <code>/</code>. See the <a href="/functions">Function Reference</a> for all base formatting and bitwise functions.</li>
                    <li><strong>Auto-calculate:</strong> Pasting expressions always recalculates them. When <strong>Auto-calculate</strong> (shown as <strong>auto-eval</strong> in the status bar) is turned on, dependent lines refresh automatically after you press <kbd>Enter</kbd>.</li>
                    <li><strong>Use variables for new lines:</strong> Found in <strong>Settings → Editor</strong>; when continuing from a variable assignment with <code>+</code>, <code>-</code>, <code>*</code>, or <code>/</code>, inserts the variable name.</li>
                    <li><strong>Copy expressions only &amp; Clipboard preview:</strong> Click <code>copy: raw</code> / <code>copy: expr</code> in the status bar (or toggle <strong>Copy expressions only</strong> in <strong>Settings → Editor</strong>) to strip calculated results when copying lines, or show a paste button on empty lines when your clipboard holds a number (press <kbd>Tab</kbd> or click it to insert).</li>
                    <li><strong>Window behavior:</strong> Use <strong>Menu → Reset window layout</strong> (or <strong>Settings → Window → Window layout → Reset</strong>) to restore default size and position, or choose whether the close button hides Run-Calc to the tray/menu bar or quits.</li>
                </ul>
            </section>

            <section id="visual-cues" className="panel">
                <h2 className="icon-heading"><Eye size={20} />Reading the Gutter &amp; Visual Cues</h2>
                <p>
                    The left gutter and inline overlays help you spot issues and edit faster without leaving the keyboard:
                </p>
                <ul>
                    <li><strong>Red line &amp; <code>!</code> icon:</strong> The expression has a syntax or math error — check the status bar for a plain-language tip.</li>
                    <li><strong>Refresh icon (<RotateCw size={14} className="inline-ui-icon" aria-hidden="true" />) &amp; Stale Banner:</strong> A variable used on this line changed above; press <kbd>Enter</kbd>, click <strong>Re-evaluate All</strong> in the banner above the editor, or turn on Auto-calculate.</li>
                    <li><strong>Inline autocomplete suggestions:</strong> As you type variables, functions, or constants, a suggestion list appears below the cursor — press <kbd>Tab</kbd> to accept the top match (or <kbd>Enter</kbd> to evaluate and dismiss it).</li>
                    <li><strong><code>@</code> and <code>?</code> icons:</strong> Mark variable assignments (<code>@</code>) and AI prompt lines (<code>?</code>) in the gutter.</li>
                    <li><strong>Marked lines (<code>◆</code>):</strong> Press <kbd>Ctrl/Cmd + M</kbd> or click the left gutter on any row to highlight important lines.</li>
                    <li><strong>Hover <code>+</code> buttons:</strong> Move your mouse over any gutter row to insert a blank line above or below it.</li>
                    <li><strong>Hover copy icon (<Copy size={14} className="inline-ui-icon" aria-hidden="true" />):</strong> Click next to any numeric result to copy it to your clipboard.</li>
                </ul>
                <figure className="operations-step-figure">
                    <img
                        src="/images/gutter-cues.png"
                        alt="Close-up of the Run-Calc left gutter showing variable (@), stale refresh, error (!), and marked line (◆) icons"
                    />
                    <figcaption className="media-caption">
                        Gutter icons highlight variables, out-of-date results, errors, and marked lines at a glance.
                    </figcaption>
                </figure>
                <p>
                    <strong>See also:</strong>{' '}
                    <a href="/getting-started">Getting Started</a> ·{' '}
                    <a href="/functions">Function reference</a> ·{' '}
                    <a href="/shortcuts">Keyboard shortcuts</a> ·{' '}
                    <a href="/themes">Themes</a>
                </p>
            </section>
        </HelpLayout>
    );
}

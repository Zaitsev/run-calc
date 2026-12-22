import { HelpLayout } from '../components/HelpLayout';
import { WorksheetBlock } from '../components/WorksheetBlock';
import { Hash, Sparkles, Bot, Keyboard } from 'lucide-react';

export function TipsPage() {
    return (
        <HelpLayout
            currentPage="tips"
            title="Tips & Tricks"
            subtitle="Small copy-and-paste recipes for number bases, formatting, pipelines, and faster everyday math."
        >
            <section className="panel hero-panel operations-hero">
                <span className="hero-badge">Recipes &amp; Snippets</span>
                <h2 className="hero-title">Small tricks for faster everyday math</h2>
                <p className="hero-subtitle">
                    A collection of short, ready-to-run snippets you can paste straight into any Run-Calc worksheet —
                    from hex, binary, and octal math to readable large numbers and quick list pipelines.
                </p>
            </section>

            <section id="number-bases" className="panel">
                <h2 className="icon-heading"><Hash size={20} />Number Bases &amp; Quick Formatting</h2>
                <p className="operations-intro-note">
                    Type hexadecimal (<code>0x</code>), octal (<code>0o</code>), binary (<code>0b</code>), underscore-separated,
                    and scientific numbers directly — or convert whole numbers with <code>hex</code>, <code>bin</code>, and <code>oct</code>.
                </p>
                <div className="recipe-grid recipe-grid--two">
                    <article className="recipe-card">
                        <h3>Hex, Octal, Binary &amp; Mixed Literals</h3>
                        <p>Mix base prefixes, underscores, and scientific notation in the same worksheet.</p>
                        <WorksheetBlock
                            title="number-bases.rcalc"
                            code={`" Hex\n0xFF + 525 = 780\n0xff = 255\n" Octal\n0o22 = 18\n" Binary\n0b110 = 6\n" Binary + Octal\n0b110 + 0o22 = 24\n" Underscore + scientific\n1_000_000 + 1e6 = 2000000`}
                            copyText={`" Hex\n0xFF + 525\n0xff\n" Octal\n0o22\n" Binary\n0b110\n" Binary + Octal\n0b110 + 0o22\n" Underscore + scientific\n1_000_000 + 1e6`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Quick Formatting (hex, bin, oct)</h3>
                        <p>Format whole numbers using either function calls or <code>|</code> pipelines, then keep calculating.</p>
                        <WorksheetBlock
                            title="quick-formatting.rcalc"
                            code={`" Call or pipe form\nhex(255) = 0xff\n255 | hex = 0xff\nbin(6) = 0b110\noct(18) = 0o22\n" Negative values keep a leading minus\nhex(-255) = -0xff\n" Continue arithmetic from base literals\n0xff + 1 = 256`}
                            copyText={`" Call or pipe form\nhex(255)\n255 | hex\nbin(6)\noct(18)\n" Negative values keep a leading minus\nhex(-255)\n" Continue arithmetic from base literals\n0xff + 1`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Bitwise Checks &amp; Shifts</h3>
                        <p>Combine bitwise functions on integer literals with <code>| bin</code>, <code>| hex</code>, or <code>| oct</code> to inspect bits directly.</p>
                        <WorksheetBlock
                            title="bitwise-tricks.rcalc"
                            code={`" Mask and combine bits\nbitand(0b1010, 0b1100) | bin = 0b1000\nbitor(0b1010, 0b1100) | bin = 0b1110\nbitxor(0b1010, 0b1100) | hex = 0x6\n" Clear bits and shift\nbitnand(0b1010, 0b1100) | bin = 0b10\nbitshl(0o10, 1) | oct = 0o20`}
                            copyText={`" Mask and combine bits\nbitand(0b1010, 0b1100) | bin\nbitor(0b1010, 0b1100) | bin\nbitxor(0b1010, 0b1100) | hex\n" Clear bits and shift\nbitnand(0b1010, 0b1100) | bin\nbitshl(0o10, 1) | oct`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Readable Big Numbers</h3>
                        <p>Use underscores to group digits in decimal, scientific, hex, and binary numbers.</p>
                        <WorksheetBlock
                            title="readable-big-numbers.rcalc"
                            code={`" Underscores make large numbers easy to scan\nbudget = 1_250_000 = 1250000\nbudget + 2.5e5 = 1500000\n" Group hex and binary digits with underscores\n0xFF_FF = 65535\n0b1111_0000 = 240`}
                            copyText={`" Underscores make large numbers easy to scan\nbudget = 1_250_000\nbudget + 2.5e5\n" Group hex and binary digits with underscores\n0xFF_FF\n0b1111_0000`}
                        />
                    </article>
                </div>
            </section>

            <section id="worksheet-tricks" className="panel">
                <h2 className="icon-heading"><Sparkles size={20} />Everyday Worksheet Tricks</h2>
                <div className="recipe-grid recipe-grid--two">
                    <article className="recipe-card">
                        <h3>One-Line Scratchpad with Semicolons</h3>
                        <p>Chain short setup steps on one line with <code>;</code> — Run-Calc returns the final expression.</p>
                        <WorksheetBlock
                            title="semicolon-oneliner.rcalc"
                            code={`" Separate steps with ;\na = 10; b = 20; a + b = 30\n" Quick area check\nw = 12; h = 8; w * h = 96`}
                            copyText={`" Separate steps with ;\na = 10; b = 20; a + b\n" Quick area check\nw = 12; h = 8; w * h`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Ranges &amp; Compact List Pipelines</h3>
                        <p>Generate integer ranges with <code>..</code> and chain <code>filter</code>, <code>map</code>, and <code>sum</code>.</p>
                        <WorksheetBlock
                            title="ranges-and-pipelines.rcalc"
                            code={`" Sum 1 through 10\n1..10 | sum = 55\n" Sum only numbers greater than 5 in 1..10\n1..10 | filter(# > 5) | sum = 40\n" Apply a single-argument function to every item\n[1, 4, 9, 16] | map(sqrt) | sum = 10`}
                            copyText={`" Sum 1 through 10\n1..10 | sum\n" Sum only numbers greater than 5 in 1..10\n1..10 | filter(# > 5) | sum\n" Apply a single-argument function to every item\n[1, 4, 9, 16] | map(sqrt) | sum`}
                        />
                    </article>
                </div>
            </section>

            <section id="ai-tricks" className="panel">
                <h2 className="icon-heading"><Bot size={20} />Quick AI Prompts (BYOK)</h2>
                <p className="operations-intro-note">
                    Paste raw numbers or rough notes into a worksheet, add a <code>?</code> line, and press <kbd>Enter</kbd> on
                    the <code>?</code> line to generate editable variables and formulas. <strong>AI requires BYOK (Bring Your Own Key)</strong> —
                    configure your own API key in <strong>Settings → AI</strong> first (see <a href="/byok">AI Assistant setup</a>).
                </p>
                <div className="recipe-grid recipe-grid--two">
                    <article className="recipe-card">
                        <h3>Raw Numbers → Sum &amp; Average</h3>
                        <p>Example output after pressing <kbd>Enter</kbd> on the <code>?</code> line.</p>
                        <WorksheetBlock
                            title="ai-sum-average.rcalc"
                            code={`3 = 3\n4 = 4\n10 = 10\n236 = 236\n25 = 25\n? sum and average\n" Calculates the sum (278) and average (55.6) for the numbers listed above.\n" Store the numbers from above in a list\nnumbers_list = [3, 4, 10, 236, 25] = [3,4,10,236,25]\n" Calculate the total sum\ntotal_sum = numbers_list | sum = 278\n" Calculate the average\naverage_val = numbers_list | avg = 55.6`}
                            copyText={`3\n4\n10\n236\n25\n? sum and average`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Quick Receipt &amp; Split</h3>
                        <p>Copy, paste into a worksheet, and press <kbd>Enter</kbd> on the <code>?</code> line to try it.</p>
                        <WorksheetBlock
                            title="ai-expense-split.rcalc"
                            code={`14.50\n8.90\n42.00\n19.75\n6.25\n? total, average, and split 3 ways`}
                            copyText={`14.50\n8.90\n42.00\n19.75\n6.25\n? total, average, and split 3 ways`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Rough Notes → Structured Formula</h3>
                        <p>AI reads your <code>&quot;</code> notes too — press <kbd>Enter</kbd> on the <code>?</code> line to build formulas.</p>
                        <WorksheetBlock
                            title="ai-road-trip.rcalc"
                            code={`" Weekend road trip\n420 " km driven\n31.5 " liters of fuel\n1.92 " price per liter\n? fuel consumption per 100 km and total fuel cost`}
                            copyText={`" Weekend road trip\n420 " km driven\n31.5 " liters of fuel\n1.92 " price per liter\n? fuel consumption per 100 km and total fuel cost`}
                        />
                    </article>

                    <article className="recipe-card">
                        <h3>Quick Stats on Pasted Numbers</h3>
                        <p>Dump raw numbers and ask for multiple stats in one prompt.</p>
                        <WorksheetBlock
                            title="ai-quick-stats.rcalc"
                            code={`12\n18\n25\n9\n31\n? sum, average, min, and max`}
                            copyText={`12\n18\n25\n9\n31\n? sum, average, min, and max`}
                        />
                    </article>
                </div>
            </section>

            <section id="editor-tricks" className="panel">
                <h2 className="icon-heading"><Keyboard size={20} />Quick Editor Habits</h2>
                <ul>
                    <li><strong>Continue from the previous line:</strong> Start the next line with <code>+</code>, <code>-</code>, <code>*</code>, or <code>/</code> to automatically carry over the last result — including <code>0x</code>, <code>0b</code>, and <code>0o</code> results in their original base notation.</li>
                    <li><strong>Wrap selections in brackets:</strong> Select any part of a formula and type <code>(</code>, <code>[</code>, or <code>{'{'}</code> to wrap it in matching brackets.</li>
                    <li><strong>Add a blank line without calculating:</strong> Press <kbd>Ctrl/Cmd + Enter</kbd> (inserts above at the start of a line, or below anywhere else).</li>
                    <li><strong>Highlight key totals:</strong> Press <kbd>Ctrl/Cmd + M</kbd> or click the line number in the left gutter to mark a row with <code>◆</code>.</li>
                    <li><strong>Accept suggestions or paste numbers with Tab:</strong> Press <kbd>Tab</kbd> to accept the top autocomplete match, or paste a copied number on an empty line when <strong>Clipboard preview</strong> is enabled in <strong>Settings → Editor</strong>.</li>
                </ul>
                <p>
                    <strong>See also:</strong>{' '}
                    <a href="/operations">Operations</a> ·{' '}
                    <a href="/functions">Function reference</a> ·{' '}
                    <a href="/shortcuts">Keyboard shortcuts</a> ·{' '}
                    <a href="/worksheets">Worksheets</a> ·{' '}
                    <a href="/byok">AI Assistant</a>
                </p>
            </section>
        </HelpLayout>
    );
}

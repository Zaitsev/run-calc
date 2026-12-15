import { HelpLayout } from '../components/HelpLayout';
import { Palette, Store, Sliders, Lightbulb, Menu, X } from 'lucide-react';

export function ThemesPage() {
    return (
        <HelpLayout currentPage="themes" title="Themes" subtitle="Personalize the editor with built-in options or any VS Code-compatible theme.">
            <section className="panel">
                <h2 className="icon-heading"><Palette size={20} />Built-in themes</h2>
                <p>
                    Open <strong>Settings → Appearance → App theme</strong> to switch between the built-in presets that ship with
                    Run-Calc:
                </p>
                <ul>
                    <li><strong>System</strong> — follows your OS light / dark preference automatically.</li>
                    <li><strong>Light</strong> — a clean light background.</li>
                    <li><strong>Dark</strong> — a comfortable dark background.</li>
                    <li><strong>Light (High Contrast)</strong> — maximum contrast light theme for improved accessibility and visibility.</li>
                    <li><strong>Dark (High Contrast)</strong> — maximum contrast dark theme for improved accessibility and visibility.</li>
                </ul>
                <p>
                    Any community themes you install appear right below in the <strong>Downloaded themes</strong> list
                    under their own name (with a <X size={14} className="inline-ui-icon" aria-hidden="true" /> button to remove them).
                </p>
                <figure className="operations-step-figure">
                    <video controls muted playsInline aria-label="Video showing how to switch built-in and downloaded themes in Run-Calc.">
                        <source src="/images/operations/themes.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                </figure>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Store size={20} />Theme Store</h2>
                <p>
                    Run-Calc can install any color theme published on{' '}
                    <a href="https://open-vsx.org" target="_blank" rel="noopener noreferrer">Open VSX</a>.
                    The Theme Store is built right into the app:
                </p>
                <ol>
                    <li>Open <strong>Settings → Appearance</strong> and click <strong>Browse themes</strong> (or choose <strong><Menu size={14} className="inline-ui-icon" aria-hidden="true" /> Menu → Open Theme Store</strong>).</li>
                    <li>Type a theme name in the search box — results appear as you type.</li>
                    <li>Click <strong>Preview</strong> to see the theme live without saving it.</li>
                    <li>Click <strong>Accept</strong> to keep the theme, or click <strong>Cancel</strong> (or close the panel) to revert the preview.</li>
                    <li>The accepted theme is saved automatically and persists across restarts.</li>
                </ol>
                <p>
                    Any theme you previously accepted is restored when you next open the app — no re-download
                    is needed because the color tokens are stored locally.
                </p>
                <figure className="operations-step-figure">
                    <img
                        src="/images/theme-store-preview.png"
                        alt="Run-Calc built-in Open VSX Theme Store showing search results and live Preview and Accept buttons"
                    />
                    <figcaption className="media-caption">
                        Search Open VSX and preview themes live before accepting.
                    </figcaption>
                </figure>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Sliders size={20} />How custom themes work</h2>
                <p>
                    Run-Calc reads a subset of VS Code color tokens from the theme package and maps them to
                    the editor surface. Tokens used include:
                </p>
                <ul>
                    <li>Editor background and foreground</li>
                    <li>Status bar background, foreground, and border</li>
                    <li>Gutter background and line-number colors</li>
                    <li>Syntax token colors for numbers, operators, variables, functions, constants, comments, and punctuation</li>
                    <li>Link, error, and scroll-bar colors</li>
                </ul>
                <p>
                    Tokens not present in the theme package fall back to sensible defaults derived from
                    the theme's declared base (<code>dark</code> or <code>light</code>).
                </p>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><Lightbulb size={20} />Tips</h2>
                <ul>
                    <li>Search for popular names like <code>One Dark Pro</code>, <code>Dracula</code>, or <code>Catppuccin</code> to find well-known themes quickly.</li>
                    <li>If a theme looks off in one area, try another variant from the same publisher — many themes publish separate dark and light editions.</li>
                    <li>Switching back to <strong>System</strong> or <strong>Light / Dark</strong> does not delete your installed themes; they remain in <strong>Downloaded themes</strong>.</li>
                    <li>Font size is independent of the theme: zoom the editor with <strong>pinch-to-zoom</strong>, <kbd>Ctrl/Cmd + mouse wheel</kbd>, or <kbd>Ctrl/Cmd + =</kbd> / <kbd>-</kbd> (<kbd>Ctrl/Cmd + 0</kbd> resets). Adjust <strong>Menus &amp; Help panel text size</strong> and <strong>Worksheet text size</strong> in <strong>Settings</strong>.</li>
                </ul>
                <p>
                    <strong>See also:</strong>{' '}
                    <a href="/getting-started">Getting Started</a> ·{' '}
                    <a href="/operations#visual-cues">Reading the gutter &amp; visual cues</a> ·{' '}
                    <a href="/shortcuts">Keyboard shortcuts</a>
                </p>
            </section>
        </HelpLayout>
    );
}

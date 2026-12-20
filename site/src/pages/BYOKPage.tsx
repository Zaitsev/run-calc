import { HelpLayout } from '../components/HelpLayout';
import { HelpCircle, Bot, Star, Network, Brain, Sparkles, AlertCircle, Sliders, Menu } from 'lucide-react';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export function BYOKPage() {
    return (
        <HelpLayout currentPage="byok" title="AI Assistant & Key Setup" subtitle="Ask questions right inside your worksheet and connect your own AI key in a few simple steps.">
            <section id="using-ai" className="panel">
                <h2 className="icon-heading"><Sparkles size={20} />Using AI in Your Worksheet</h2>
                <p>
                    Once your key is connected, you can ask AI for quick lookups, unit conversions, or ready-to-run
                    formulas without leaving your notepad:
                </p>
                <ul>
                    <li><strong>Quick answer (<code>?</code>):</strong> Start a line with <code>?</code> (for example, <code>? convert 6.5 feet to centimeters</code>) to get a direct answer or calculation lines inserted below.</li>
                    <li><strong>Step-by-step explanation (<code>??</code>):</strong> Start a line with <code>??</code> to get plain-language notes alongside each generated calculation line.</li>
                    <li><strong>Reusable variables &amp; formulas:</strong> AI inserts ready-to-run calculation lines with descriptive variable names (or a direct numeric answer) that you can edit and reuse in later formulas.</li>
                </ul>
                <figure className="operations-step-figure">
                    <video controls muted playsInline aria-label="Video showing an AI prompt generating commented, runnable calculation lines with named variables.">
                        <source src="/images/ai-worksheet-demo.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                    <figcaption className="media-caption">
                        Ask with <code>?</code> or <code>??</code> to insert editable calculation lines and named variables.
                    </figcaption>
                </figure>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><HelpCircle size={20} />Setting Up Your Key (BYOK)</h2>
                <p>
                    Run-Calc does not have a built-in AI subscription. Instead you connect your own account
                    from one of the providers below — this is called <strong>BYOK</strong> (Bring Your Own Key).
                    Your key is stored safely on your computer only.
                </p>
                <ol className="byok-steps">
                    <li>Open <strong>Settings → AI</strong> in Run-Calc.</li>
                    <li>Pick a provider preset (OpenAI, Gemini, OpenRouter, or Anthropic).</li>
                    <li>Follow that provider's steps below to get a free or paid API key.</li>
                    <li>Copy the key, paste it into the <strong>Personal API key</strong> box (<code>Paste API key</code>), and click <strong>Save key</strong> (or <strong>Clear key</strong> to remove it).</li>
                    <li>Click <strong>Test and Save</strong>. A confirmation message means your key and settings are active.</li>
                </ol>
            </section>

            <section className="panel byok-grid" aria-label="Provider key setup steps">

                <article className="byok-card">
                    <h3 className="icon-heading"><Bot size={18} />OpenAI</h3>
                    <p className="byok-tag">Best if you already use ChatGPT or have an OpenAI account</p>
                    <ol>
                        <li><a href="https://platform.openai.com/signup" {...ext}>Create a free OpenAI account</a> (skip if you have one).</li>
                        <li>Sign in, then open <a href="https://platform.openai.com/api-keys" {...ext}>platform.openai.com/api-keys</a>.</li>
                        <li>Click <strong>Create new secret key</strong>, give it a name, and click <strong>Create</strong>.</li>
                        <li>Copy the key immediately — you will not see it again.</li>
                        <li>Paste it into Run-Calc and click <strong>Save key</strong>.</li>
                    </ol>
                    <p className="byok-note">Run-Calc preset: <strong>OpenAI</strong></p>
                </article>

                <article className="byok-card">
                    <h3 className="icon-heading"><Star size={18} />Gemini</h3>
                    <p className="byok-tag">Good choice if you have a Google account — has a free tier</p>
                    <ol>
                        <li>Go to <a href="https://aistudio.google.com/app/apikey" {...ext}>Google AI Studio</a> and sign in with your Google account.</li>
                        <li>Click <strong>Create API key</strong>.</li>
                        <li>Copy the key shown.</li>
                        <li>Paste it into Run-Calc and click <strong>Save key</strong>.</li>
                    </ol>
                    <p className="byok-note">Run-Calc preset: <strong>Gemini</strong></p>
                </article>

                <article className="byok-card">
                    <h3 className="icon-heading"><Network size={18} />OpenRouter</h3>
                    <p className="byok-tag">Great for trying many AI models from one account</p>
                    <ol>
                        <li><a href="https://openrouter.ai/sign-up" {...ext}>Create a free OpenRouter account</a> (or sign in).</li>
                        <li>Open <a href="https://openrouter.ai/settings/keys" {...ext}>openrouter.ai/settings/keys</a>.</li>
                        <li>Click <strong>Create Key</strong>, give it a name, and confirm.</li>
                        <li>Copy the key shown.</li>
                        <li>Paste it into Run-Calc and click <strong>Save key</strong>.</li>
                    </ol>
                    <p className="byok-note">Run-Calc preset: <strong>OpenRouter</strong></p>
                </article>

                <article className="byok-card">
                    <h3 className="icon-heading"><Brain size={18} />Anthropic (Claude)</h3>
                    <p className="byok-tag">The Anthropic preset in Run-Calc routes through OpenRouter — use an OpenRouter key</p>
                    <ol>
                        <li><a href="https://openrouter.ai/sign-up" {...ext}>Create a free OpenRouter account</a> (or sign in).</li>
                        <li>Open <a href="https://openrouter.ai/settings/keys" {...ext}>openrouter.ai/settings/keys</a> and create a key.</li>
                        <li>Copy the key shown.</li>
                        <li>In Run-Calc, choose the <strong>Anthropic</strong> preset.</li>
                        <li>Paste the OpenRouter key and click <strong>Save key</strong>.</li>
                    </ol>
                    <p className="byok-note">
                        Run-Calc preset: <strong>Anthropic</strong>{' '}
                        &mdash; uses an OpenRouter key because it connects through OpenRouter.
                    </p>
                </article>

            </section>

            <section className="panel">
                <h2 className="icon-heading"><AlertCircle size={20} />If Something Fails</h2>
                <ul>
                    <li><strong>"Not configured"</strong> — no key is saved yet. Paste it and click <strong>Save key</strong>.</li>
                    <li><strong>"Unauthorized"</strong> — key is wrong or expired. Create a new key and save it again.</li>
                    <li><strong>"Timeout"</strong> — network or provider delay. Try again, or raise <strong>Max wait time (seconds)</strong> in AI Settings.</li>
                    <li><strong>Changed provider?</strong> — save a key for the new preset and run <strong>Test and Save</strong> again.</li>
                    <li><strong>Inspect requests:</strong> Open <strong><Menu size={14} className="inline-ui-icon" aria-hidden="true" /> Menu → AI Debug Log</strong> to view sent prompts, endpoints, latency, and any error details. Click <strong>Clear</strong> inside the drawer to reset the log.</li>
                </ul>
            </section>

            <section className="panel byok-callout">
                <h2 className="icon-heading"><Sliders size={20} />Advanced: Custom Provider</h2>
                <p>
                    The <strong>Custom</strong> preset lets you point Run-Calc at any OpenAI-compatible endpoint
                    (such as a local model or a company proxy). Enter the <strong>API URL</strong> and{' '}
                    <strong>Model</strong> manually, then save the matching API key.
                </p>
                <p>
                    If you switch custom endpoints while a custom key is already saved, Run-Calc will warn you
                    about key reuse. Enable <strong>Allow key reuse across custom URLs</strong> in Settings, or save a
                    new key for the new endpoint. On Linux, you can also enable <strong>Alternative key storage (Linux)</strong>{' '}
                    if your system keyring is unavailable.
                </p>
                <p>
                    <strong>See also:</strong>{' '}
                    <a href="/getting-started">Getting Started</a> ·{' '}
                    <a href="/operations">Operations</a> ·{' '}
                    <a href="/privacy">Privacy summary</a>
                </p>
            </section>
        </HelpLayout>
    );
}

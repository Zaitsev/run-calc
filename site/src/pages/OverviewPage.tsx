import { HelpLayout } from '../components/HelpLayout';
import {
  Download,
  Layers,
  Wrench,
  Lock,
  Palette,
  Sparkles,
  FileCode2,
  Map,
} from 'lucide-react';

export function OverviewPage() {
  return (
    <HelpLayout
      currentPage="overview"
      title="Run-Calc"
      subtitle="A local-first desktop calculator for Windows and macOS. Plain text in, instant answers inline."
    >
      <section className="panel hero-panel">
        <p className="hero-badge">Windows &amp; macOS · Local-first · Open source</p>
        <h2 className="hero-title">A calculator that thinks in plain text.</h2>
        <p className="hero-subtitle">
          Stack notes, variables, and list pipelines line by line. Instant answers right where you type — no
          spreadsheet ceremony, no cloud account, no clutter.
        </p>

        <div className="hero-cta-row">
          <a
            className="hero-btn hero-btn--primary"
            href="https://github.com/Zaitsev/run-calc/releases"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Download size={16} aria-hidden="true" />
            Download Run-Calc
          </a>
          <a className="hero-btn hero-btn--secondary" href="/getting-started">2-Minute Tour</a>
          <a className="hero-btn hero-btn--secondary" href="/operations#examples">See Examples</a>
        </div>

        <p className="hero-actions-note">Free · Windows &amp; macOS · No account required</p>

        <figure className="operations-step-figure">
          <img
            src="/images/overview-hero.png"
            alt="Run-Calc desktop window showing plain-text notes, everyday arithmetic, variables, and inline results"
          />
          <figcaption className="media-caption">
            Notes, everyday math, and inline results in one plain-text worksheet.
          </figcaption>
        </figure>
      </section>

      <section className="panel">
        <h2 className="icon-heading"><Layers size={20} />Built for real work</h2>
        <div className="feature-grid">
          <article className="feature-card">
            <h3 className="icon-heading"><Wrench size={18} />Variables &amp; list pipelines</h3>
            <p>
              Assign values once and transform lists step by step with <code>|</code> pipelines. Chain calculations
              cleanly without opening a spreadsheet.
            </p>
            <pre className="recipe-code"><code>{`@bills = [45, 72, 18]\n@bills | filter(# > 20) | sum = 117`}</code></pre>
          </article>

          <article className="feature-card">
            <h3 className="icon-heading"><Lock size={18} />Private worksheets</h3>
            <p>
              Separate topics into independent tabs. Lock sensitive tabs with <kbd>Ctrl/Cmd + L</kbd>, enable
              auto-lock on inactivity, when minimized or hidden, or on sleep, and export encrypted{' '}
              <code>.rcalc</code> files protected by your computer&apos;s keyring.
            </p>
          </article>

          <article className="feature-card">
            <h3 className="icon-heading"><Palette size={18} />Your editor, your theme</h3>
            <p>
              Switch between Light, Dark, High Contrast, System, or preview and install VS Code themes from Open VSX
              without leaving the app.
            </p>
          </article>

          <article className="feature-card">
            <h3 className="icon-heading"><Sparkles size={18} />AI only when you ask</h3>
            <p>
              Start a line with <code>?</code> for a direct answer or <code>??</code> for a step-by-step explanation.
              Connects with your own API key (OpenAI, Gemini, OpenRouter, Anthropic, or a custom/local endpoint) — no
              subscription, no proxy.
            </p>
          </article>
        </div>
      </section>

      <section className="panel">
        <h2 className="icon-heading"><FileCode2 size={20} />See what fits in ten lines</h2>
        <div className="recipe-grid">
          <article className="recipe-card">
            <h3>Freelance Estimate</h3>
            <p>Calculate hours, rate, and tax inline.</p>
            <pre className="recipe-code"><code>{`hours = 18\nrate = 95\nsubtotal = hours * rate = 1710\nsubtotal * 1.21 = 2069.1 " with 21% VAT`}</code></pre>
          </article>

          <article className="recipe-card">
            <h3>Filtered Expenses</h3>
            <p>Filter a list and compute totals in one pass.</p>
            <pre className="recipe-code"><code>{`@expenses = [14.5, 89, 32, 120, 9.5]\n@expenses | filter(# >= 20) | sum = 241\n@expenses | mean = 53`}</code></pre>
          </article>

          <article className="recipe-card">
            <h3>AI Unit Lookup</h3>
            <p>Ask inline — AI inserts transparent, editable calculation lines.</p>
            <pre className="recipe-code"><code>{`? speed of light in nautical miles\n" Calculates the speed of light in international nautical miles per second by dividing 299,792,458 m/s by 1,852 meters per nautical mile.\n" Speed of light in meters per second\nc_mps_val = 299792458 = 299792458\n" Meters in one international nautical mile\nmeters_per_nmi_val = 1852 = 1852\n" Speed of light in nautical miles per second\nc_nmi_per_sec_val = c_mps_val / meters_per_nmi_val = 161874.9773`}</code></pre>
          </article>
        </div>
        <p className="recipe-footer-link">
          <a href="/operations#examples">Explore more copy-pasteable worksheets →</a>
        </p>
      </section>

      <section className="panel">
        <h2 className="icon-heading"><Map size={20} />Documentation</h2>
        <div className="docs-grid">
          <a className="doc-card" href="/getting-started">
            <strong>Getting Started</strong>
            <span>Two-minute tour of expressions, precision, and tabs.</span>
          </a>
          <a className="doc-card" href="/operations">
            <strong>Operations</strong>
            <span>Syntax, variables, list pipelines, and gutter cues.</span>
          </a>
          <a className="doc-card" href="/worksheets">
            <strong>Worksheets</strong>
            <span>Tabs, password locking, auto-lock, and encrypted .rcalc files.</span>
          </a>
          <a className="doc-card" href="/functions">
            <strong>Functions</strong>
            <span>Built-in math functions, list helpers, and constants.</span>
          </a>
          <a className="doc-card" href="/byok">
            <strong>AI Assistant</strong>
            <span>Inline ? and ?? prompts with your own API key.</span>
          </a>
          <a className="doc-card" href="/themes">
            <strong>Themes</strong>
            <span>Built-in themes and Open VSX community themes.</span>
          </a>
          <a className="doc-card" href="/shortcuts">
            <strong>Shortcuts</strong>
            <span>Keyboard commands for editing, evaluation, and tabs.</span>
          </a>
          <a className="doc-card" href="/whats-new">
            <strong>What&apos;s New</strong>
            <span>Recent features, fixes, and release notes.</span>
          </a>
        </div>
      </section>
    </HelpLayout>
  );
}

import type { ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BYOKPage } from './pages/BYOKPage';
import { FunctionsPage } from './pages/FunctionsPage';
import { GettingStartedPage } from './pages/GettingStartedPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OperationsPage } from './pages/OperationsPage';
import { OverviewPage } from './pages/OverviewPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ShortcutsPage } from './pages/ShortcutsPage';
import { ThemesPage } from './pages/ThemesPage';
import { TipsPage } from './pages/TipsPage';
import { WhatsNewPage } from './pages/WhatsNewPage';
import { WorksheetsPage } from './pages/WorksheetsPage';

export type StaticPage = {
    fileName: string;
    title: string;
    description: string;
    Component: ComponentType;
};

export const staticPages: StaticPage[] = [
    {
        fileName: 'index.html',
        title: 'Run-Calc Help Overview',
        description: 'Run-Calc — A local-first desktop calculator for Windows and macOS with variables, list pipelines, password-locked worksheets, Open VSX themes, and optional BYOK AI.',
        Component: OverviewPage,
    },
    {
        fileName: 'getting-started.html',
        title: 'Run-Calc Getting Started',
        description: 'Get started with Run-Calc in two minutes: basic usage, precision and formatting, visual options, worksheets and secure tabs, and optional AI.',
        Component: GettingStartedPage,
    },
    {
        fileName: 'operations.html',
        title: 'Run-Calc Operations Help',
        description: 'Learn Run-Calc operations, inline evaluation, variables, comments, pipelines, and practical calculator workflows.',
        Component: OperationsPage,
    },
    {
        fileName: 'tips.html',
        title: 'Run-Calc Tips & Tricks',
        description: 'Copy-and-paste Run-Calc tips, tricks, and recipes for hex, binary, and octal formatting, bitwise functions, readable numbers, and pipelines.',
        Component: TipsPage,
    },
    {
        fileName: 'shortcuts.html',
        title: 'Run-Calc Keyboard Shortcuts',
        description: 'Run-Calc keyboard shortcuts for editing, evaluating, navigation, and fast worksheet workflows.',
        Component: ShortcutsPage,
    },
    {
        fileName: 'worksheets.html',
        title: 'Run-Calc Worksheets Help',
        description: 'Learn how to create, rename, switch, delete, and save independent worksheet tabs in Run-Calc.',
        Component: WorksheetsPage,
    },
    {
        fileName: 'functions.html',
        title: 'Run-Calc Function Reference',
        description: 'Function reference for the Run-Calc evaluator, including math, array, predicate, and app-specific functions.',
        Component: FunctionsPage,
    },
    {
        fileName: 'byok.html',
        title: 'Run-Calc AI Assistant & Key Setup',
        description: 'Learn how to use AI in Run-Calc with ? and ??, generate editable calculation lines with named variables, and set up your own API key (BYOK) for OpenAI, Gemini, OpenRouter, or Anthropic.',
        Component: BYOKPage,
    },
    {
        fileName: 'themes.html',
        title: 'Run-Calc Themes Help',
        description: 'Theme help for Run-Calc, including built-in themes, Theme Store usage, and how VS Code-compatible custom themes work.',
        Component: ThemesPage,
    },
    {
        fileName: 'whats-new.html',
        title: "Run-Calc What's New",
        description: 'Latest Run-Calc release highlights, workflow changes, and behavior updates.',
        Component: WhatsNewPage,
    },
    {
        fileName: 'privacy.html',
        title: 'Run-Calc Privacy and Legal',
        description: 'Run-Calc full privacy policy, license, and local-first data handling summary.',
        Component: PrivacyPage,
    },
    {
        fileName: '404.html',
        title: 'Run-Calc Help - Page Not Found',
        description: 'The requested help page was not found. Open the Run-Calc help overview to continue.',
        Component: NotFoundPage,
    },
];

function escapeHtml(value: string): string {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function renderPageDocument(page: StaticPage): string {
    const PageComponent = page.Component;
    const bodyMarkup = renderToStaticMarkup(<PageComponent />);
    const themeInitScript = [
        '    <script>',
        '    (() => {',
        '        try {',
        '            const saved = localStorage.getItem("run-calc-site-theme");',
        '            if (saved === "light" || saved === "dark") {',
        '                document.documentElement.dataset.theme = saved;',
        '            }',
        '        } catch {}',
        '    })();',
        '    </script>',
    ].join('\n');

    const sharedEnhancementsScript = [
        '    <script>',
        '    (() => {',
        '        const root = document.documentElement;',
        '        const themeBtn = document.getElementById("site-theme-toggle");',
        '        function getEffectiveTheme() {',
        '            if (root.dataset.theme === "light" || root.dataset.theme === "dark") return root.dataset.theme;',
        '            return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";',
        '        }',
        '        function syncThemeLabel() {',
        '            if (!themeBtn) return;',
        '            const next = getEffectiveTheme() === "dark" ? "light" : "dark";',
        '            themeBtn.setAttribute("aria-label", "Switch to " + next + " theme");',
        '        }',
        '        syncThemeLabel();',
        '        if (themeBtn) {',
        '            themeBtn.addEventListener("click", () => {',
        '                const next = getEffectiveTheme() === "dark" ? "light" : "dark";',
        '                root.dataset.theme = next;',
        '                try { localStorage.setItem("run-calc-site-theme", next); } catch {}',
        '                syncThemeLabel();',
        '            });',
        '        }',
        '        document.querySelectorAll(".ws-copy-btn").forEach((btn) => {',
        '            btn.addEventListener("click", () => {',
        '                const text = btn.getAttribute("data-copy-text") || "";',
        '                const original = btn.textContent || "Copy";',
        '                const showCopied = () => {',
        '                    btn.textContent = "Copied";',
        '                    btn.classList.add("is-copied");',
        '                    setTimeout(() => {',
        '                        btn.textContent = original;',
        '                        btn.classList.remove("is-copied");',
        '                    }, 1400);',
        '                };',
        '                if (navigator.clipboard && navigator.clipboard.writeText) {',
        '                    navigator.clipboard.writeText(text).then(showCopied).catch(showCopied);',
        '                } else {',
        '                    showCopied();',
        '                }',
        '            });',
        '        });',
        '    })();',
        '    </script>',
    ].join('\n');

    const functionsFilterScript = page.fileName === 'functions.html'
        ? [
            '    <script>',
            '    (() => {',
            '        const input = document.getElementById("function-filter-input");',
            '        const emptyMsg = document.getElementById("function-filter-empty");',
            '        if (!input) return;',
            '        input.addEventListener("input", () => {',
            '            const q = input.value.trim().toLowerCase();',
            '            let totalVisible = 0;',
            '            document.querySelectorAll(".reference-group").forEach((section) => {',
            '                let visibleCount = 0;',
            '                section.querySelectorAll(".reference-function-item").forEach((item) => {',
            '                    const match = !q || (item.textContent || "").toLowerCase().includes(q);',
            '                    item.style.display = match ? "" : "none";',
            '                    if (match) visibleCount++;',
            '                });',
            '                section.style.display = visibleCount > 0 ? "" : "none";',
            '                const pill = section.id ? document.querySelector("[data-group-pill=\\"" + section.id + "\\"]") : null;',
            '                if (pill) {',
            '                    pill.style.display = visibleCount > 0 ? "" : "none";',
            '                    const countEl = pill.querySelector("strong");',
            '                    if (countEl) countEl.textContent = String(visibleCount);',
            '                }',
            '                totalVisible += visibleCount;',
            '            });',
            '            if (emptyMsg) emptyMsg.hidden = totalVisible > 0;',
            '        });',
            '    })();',
            '    </script>',
        ].join('\n')
        : '';

    return [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '    <meta charset="UTF-8" />',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        '    <link rel="icon" type="image/png" href="/hare-calc-128.png" />',
        `    <meta name="description" content="${escapeHtml(page.description)}" />`,
        `    <title>${escapeHtml(page.title)}</title>`,
        themeInitScript,
        '    <link rel="stylesheet" href="/styles.css" />',
        '</head>',
        '<body>',
        bodyMarkup,
        sharedEnhancementsScript,
        ...(functionsFilterScript ? [functionsFilterScript] : []),
        '</body>',
        '</html>',
    ].join('\n');
}

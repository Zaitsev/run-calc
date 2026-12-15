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
        description: 'Run-Calc privacy summary, legal links, and local-first data handling notes.',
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
    const functionsFilterScript = page.fileName === 'functions.html'
        ? [
            '    <script>',
            '    (() => {',
            '        const input = document.getElementById("function-filter-input");',
            '        const emptyMsg = document.getElementById("function-filter-empty");',
            '        if (!input) return;',
            '        input.addEventListener("input", () => {',
            '            const q = input.value.trim().toLowerCase();',
            '            document.querySelectorAll(".reference-nav-group").forEach((group) => {',
            '                let visibleCount = 0;',
            '                group.querySelectorAll(".reference-nav-function-list li").forEach((li) => {',
            '                    const haystack = (li.getAttribute("data-filter-text") || li.textContent || "").toLowerCase();',
            '                    const match = !q || haystack.includes(q);',
            '                    li.style.display = match ? "" : "none";',
            '                    if (match) visibleCount++;',
            '                });',
            '                group.style.display = visibleCount > 0 ? "" : "none";',
            '                if (q && visibleCount > 0) group.setAttribute("open", "");',
            '                if (!q) group.removeAttribute("open");',
            '            });',
            '            let totalVisible = 0;',
            '            document.querySelectorAll(".reference-group").forEach((section) => {',
            '                let visibleCount = 0;',
            '                section.querySelectorAll(".reference-function-item").forEach((item) => {',
            '                    const match = !q || (item.textContent || "").toLowerCase().includes(q);',
            '                    item.style.display = match ? "" : "none";',
            '                    if (match) visibleCount++;',
            '                });',
            '                section.style.display = visibleCount > 0 ? "" : "none";',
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
        '    <link rel="stylesheet" href="/styles.css" />',
        '</head>',
        '<body>',
        bodyMarkup,
        ...(functionsFilterScript ? [functionsFilterScript] : []),
        '</body>',
        '</html>',
    ].join('\n');
}

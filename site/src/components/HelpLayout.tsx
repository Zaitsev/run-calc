import type { PropsWithChildren } from 'react';
import { Download, Sun, Moon } from 'lucide-react';
import { GitHubIcon } from './GitHubIcon';

export type SitePageKey =
    | 'overview'
    | 'getting-started'
    | 'operations'
    | 'tips'
    | 'shortcuts'
    | 'worksheets'
    | 'functions'
    | 'byok'
    | 'themes'
    | 'whats-new'
    | 'privacy';

type HelpLayoutProps = PropsWithChildren<{
    title: string;
    subtitle: string;
    currentPage: SitePageKey;
}>;

type NavItem = {
    key: SitePageKey;
    label: string;
    href: string;
};

type NavGroup = {
    label: string;
    items: NavItem[];
};

const landingNavItems: NavItem[] = [
    { key: 'getting-started', label: 'Docs', href: '/getting-started' },
    { key: 'functions', label: 'Functions', href: '/functions' },
    { key: 'whats-new', label: "What's New", href: '/whats-new' },
];

const sidebarGroups: NavGroup[] = [
    {
        label: 'Start',
        items: [
            { key: 'overview', label: 'Overview', href: '/' },
            { key: 'getting-started', label: 'Getting Started', href: '/getting-started' },
        ],
    },
    {
        label: 'Core',
        items: [
            { key: 'operations', label: 'Operations', href: '/operations' },
            { key: 'tips', label: 'Tips & Tricks', href: '/tips' },
            { key: 'worksheets', label: 'Worksheets', href: '/worksheets' },
            { key: 'functions', label: 'Functions', href: '/functions' },
        ],
    },
    {
        label: 'Integrations',
        items: [
            { key: 'byok', label: 'AI Assistant', href: '/byok' },
            { key: 'themes', label: 'Themes', href: '/themes' },
        ],
    },
    {
        label: 'Reference',
        items: [
            { key: 'shortcuts', label: 'Shortcuts', href: '/shortcuts' },
            { key: 'whats-new', label: "What's New", href: '/whats-new' },
            { key: 'privacy', label: 'Privacy & License', href: '/privacy' },
        ],
    },
];

const DOWNLOAD_URL = 'https://github.com/Zaitsev/run-calc/releases';

export function HelpLayout({ title, subtitle, currentPage, children }: HelpLayoutProps) {
    const isLanding = currentPage === 'overview';

    return (
        <div className="site-frame">
            <header className="site-topbar">
                <div className="site-topbar-inner">
                    <a href="/" className="topbar-brand">
                        <img
                            src="/hare-calc-128.png"
                            alt=""
                            aria-hidden="true"
                            width={28}
                            height={28}
                            className="topbar-logo"
                        />
                        <span>Run-Calc</span>
                    </a>

                    {isLanding && (
                        <nav className="topbar-nav" aria-label="Main help pages">
                            {landingNavItems.map((item) => (
                                <a
                                    key={item.key}
                                    href={item.href}
                                    className="topbar-link"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </nav>
                    )}

                    <div className="topbar-actions">
                        <button
                            id="site-theme-toggle"
                            type="button"
                            className="topbar-theme-btn"
                            aria-label="Toggle color theme"
                            title="Toggle Light / Dark theme"
                        >
                            <Sun size={16} className="theme-icon theme-icon--sun" aria-hidden="true" />
                            <Moon size={16} className="theme-icon theme-icon--moon" aria-hidden="true" />
                        </button>
                        <a
                            href={DOWNLOAD_URL}
                            className="topbar-download-btn"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Download size={15} aria-hidden="true" />
                            <span>Download</span>
                        </a>
                    </div>
                </div>
            </header>

            {isLanding ? (
                <main className="site-landing">{children}</main>
            ) : (
                <div className="docs-shell">
                    <aside className="docs-sidebar" aria-label="Documentation navigation">
                        <nav className="docs-sidebar-nav">
                            {sidebarGroups.map((group) => (
                                <div key={group.label} className="docs-sidebar-group">
                                    <div className="docs-sidebar-heading">{group.label}</div>
                                    <ul className="docs-sidebar-list">
                                        {group.items.map((item) => (
                                            <li key={item.key}>
                                                <a
                                                    href={item.href}
                                                    className={`docs-sidebar-link${item.key === currentPage ? ' active' : ''}`}
                                                    aria-current={item.key === currentPage ? 'page' : undefined}
                                                >
                                                    {item.label}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </nav>
                    </aside>

                    <main className="docs-main">
                        <div className="docs-page-header">
                            <h1 className="docs-page-title">{title}</h1>
                            <p className="docs-page-subtitle">{subtitle}</p>
                        </div>
                        {children}
                    </main>
                </div>
            )}

            <footer className="site-footer">
                <div className="site-footer-inner">
                    <p className="site-footer-brand">Run-Calc — Local-first desktop calculator for Windows and macOS.</p>
                    <div className="site-footer-links">
                        <a href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download</a>
                        <a
                            href="https://github.com/Zaitsev/run-calc"
                            className="footer-github-link"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <GitHubIcon size={15} />
                            GitHub
                        </a>
                        <a href="/whats-new">What&apos;s New</a>
                        <a href="/privacy">Privacy &amp; License</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

import type { PropsWithChildren } from 'react';
import { Download } from 'lucide-react';
import { GitHubIcon } from './GitHubIcon';

export type SitePageKey = 'overview' | 'getting-started' | 'operations' | 'shortcuts' | 'worksheets' | 'functions' | 'byok' | 'themes' | 'whats-new' | 'privacy';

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

const navItems: NavItem[] = [
    { key: 'overview', label: 'Overview', href: '/' },
    { key: 'getting-started', label: 'Getting Started', href: '/getting-started' },
    { key: 'operations', label: 'Operations', href: '/operations' },
    { key: 'worksheets', label: 'Worksheets', href: '/worksheets' },
    { key: 'functions', label: 'Functions', href: '/functions' },
    { key: 'byok', label: 'AI Assistant', href: '/byok' },
    { key: 'themes', label: 'Themes', href: '/themes' },
    { key: 'shortcuts', label: 'Shortcuts', href: '/shortcuts' },
    { key: 'whats-new', label: "What's New", href: '/whats-new' },
];

export function HelpLayout({ title, subtitle, currentPage, children }: HelpLayoutProps) {
    return (
        <main className="container">
            <header>
                <div className="site-header-top">
                    <div className="site-brand">
                        <h1><img src="/hare-calc-128.png" alt="" aria-hidden="true" width={48} height={48} className="site-logo" />{title}</h1>
                        <p className="subtitle">{subtitle}</p>
                    </div>
                    <a
                        href="https://github.com/Zaitsev/run-calc/releases"
                        className="header-download-btn"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Download size={16} aria-hidden="true" />
                        Download
                    </a>
                </div>
                <nav aria-label="Main help pages">
                    {navItems.map((item) => (
                        <a
                            key={item.key}
                            href={item.href}
                            className={`nav-link${item.key === currentPage ? ' active' : ''}`}
                            aria-current={item.key === currentPage ? 'page' : undefined}
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>
            </header>
            {children}
            <footer className="site-footer">
                <p className="site-footer-brand">Run-Calc — Local-first desktop calculator for Windows and macOS.</p>
                <div className="site-footer-links">
                    <a href="https://github.com/Zaitsev/run-calc/releases" target="_blank" rel="noopener noreferrer">Download</a>
                    <a
                        href="https://github.com/Zaitsev/run-calc"
                        className="footer-github-link"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <GitHubIcon size={15} />
                        GitHub
                    </a>
                    <a href="/whats-new">What's New</a>
                    <a href="/privacy">Privacy &amp; License</a>
                </div>
            </footer>
        </main>
    );
}

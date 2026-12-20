import { Browser } from '@wailsio/runtime';
import { helpContent } from '@site/content/helpContent';
import type { HelpPage } from './types/app';
import { splitHelpTextSegments, tokenizeCalcSnippet } from './utils/helpCodeHighlight';

interface HelpPanelProps {
    helpSiteUrl: string;
    activeHelpPage: HelpPage;
    onActiveHelpPageChange: (page: HelpPage) => void;
}

type HelpSegment = { header?: string; items: string[] };

const HELP_TABS: Array<{ id: HelpPage; label: string }> = [
    { id: 'basics', label: 'Basics' },
    { id: 'operations', label: 'Operations' },
    { id: 'shortcuts', label: 'Shortcuts' },
    { id: 'worksheets', label: 'Worksheets' },
    { id: 'new', label: 'New' },
];

function toHelpSegments(items: string[]): HelpSegment[] {
    return items.reduce<HelpSegment[]>((acc, item) => {
        if (item.startsWith('## ')) {
            acc.push({ header: item.slice(3), items: [] });
            return acc;
        }

        if (acc.length === 0) {
            acc.push({ items: [] });
        }

        acc[acc.length - 1].items.push(item);
        return acc;
    }, []);
}

function parseShortcutItem(item: string): { keys: string; description: string } | null {
    const colonMatch = item.match(/^([^:]{1,64}):\s+(.+)$/);
    if (colonMatch) {
        return { keys: colonMatch[1].trim(), description: colonMatch[2].trim() };
    }
    const dashMatch = item.match(/^(.{1,64}?)\s+[—–-]\s+(.+)$/);
    if (dashMatch) {
        return { keys: dashMatch[1].trim(), description: dashMatch[2].trim() };
    }
    return null;
}

function renderHighlightedHelpText(text: string) {
    const segments = splitHelpTextSegments(text);
    return segments.map((segment, segIdx) => {
        if (segment.kind === 'text') {
            return segment.value;
        }
        const tokens = tokenizeCalcSnippet(segment.value);
        return (
            <code className="help-calc-code" key={`calc-${segIdx}`}>
                {tokens.map((tok, tokIdx) => (
                    <span className={`help-tok help-tok--${tok.type}`} key={`tok-${tokIdx}`}>
                        {tok.value}
                    </span>
                ))}
            </code>
        );
    });
}

const APP_DOWNLOAD_URL = 'https://github.com/Zaitsev/run-calc/releases';

export function HelpPanel({ helpSiteUrl, activeHelpPage, onActiveHelpPageChange }: HelpPanelProps) {
    return (
        <div className="settings-card settings-help-card">
            <div className="settings-card-header settings-help-header">
                <div className="settings-card-title">In-app help</div>
                <div className="settings-help-actions">
                    <button
                        type="button"
                        className="help-site-link"
                        onClick={() => Browser.OpenURL(helpSiteUrl)}
                    >
                        Full documentation site
                    </button>
                    <button
                        type="button"
                        className="help-site-link"
                        onClick={() => Browser.OpenURL(APP_DOWNLOAD_URL)}
                    >
                        Download app
                    </button>
                </div>
            </div>
            <div className="settings-help-tabs" role="tablist" aria-label="Help pages">
                {HELP_TABS.map((tab) => {
                    const isActive = activeHelpPage === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={`settings-help-tab${isActive ? ' settings-help-tab--active' : ''}`}
                            onClick={() => onActiveHelpPageChange(tab.id)}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>
            <div className="settings-help-content" role="tabpanel">
                {toHelpSegments(helpContent[activeHelpPage]).map((segment, index) => (
                    <div className="settings-help-section" key={`${activeHelpPage}-${segment.header ?? 'section'}-${index}`}>
                        {segment.header && <h3 className="settings-help-section-title">{segment.header}</h3>}
                        {segment.items.length > 0 && activeHelpPage === 'shortcuts' ? (
                            <ul className="help-shortcut-list">
                                {segment.items.map((item, itemIndex) => {
                                    const parsed = parseShortcutItem(item);
                                    if (!parsed) {
                                        return <li key={`${itemIndex}-${item.slice(0, 24)}`}>{item}</li>;
                                    }
                                    return (
                                        <li key={`${itemIndex}-${parsed.keys}`} className="help-shortcut-row">
                                            <kbd className="help-kbd">{parsed.keys}</kbd>
                                            <span className="help-shortcut-desc">{parsed.description}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : segment.items.length > 0 ? (
                            <ul className="help-item-list">
                                {segment.items.map((item, itemIndex) => (
                                    <li key={`${itemIndex}-${item.slice(0, 24)}`}>{renderHighlightedHelpText(item)}</li>
                                ))}
                            </ul>
                        ) : null}
                    </div>
                ))}
            </div>
        </div>
    );
}

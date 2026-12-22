import { useState } from 'react';
import { HelpLayout } from '../components/HelpLayout';
import { functionReferenceGroups, builtInConstants } from '../content/functionReference';
import { Layers, Info, Calculator, ListFilter, Sparkles, Sigma } from 'lucide-react';

function getFunctionAnchorId(groupId: string, functionName: string): string {
    const normalizedName = functionName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `${groupId}-${normalizedName}`;
}

function getGroupIcon(groupId: string) {
    switch (groupId) {
        case 'number-functions':
            return <Calculator size={20} />;
        case 'array-functions':
            return <ListFilter size={20} />;
        case 'app-specific-functions':
            return <Sparkles size={20} />;
        default:
            return <Layers size={20} />;
    }
}

function ReferenceExample({ text }: { text: string }) {
    return (
        <p className="reference-example">
            <span>
                Example: <code>{text}</code>
            </span>
            <button
                type="button"
                className="ws-copy-btn"
                data-copy-text={text}
                aria-label={`Copy example ${text}`}
            >
                Copy
            </button>
        </p>
    );
}

export function FunctionsPage() {
    const [query, setQuery] = useState('');
    const q = query.trim().toLowerCase();
    const totalFunctions = functionReferenceGroups.reduce((sum, group) => sum + group.functions.length, 0);

    const filteredGroups = functionReferenceGroups.map((group) => ({
        ...group,
        visibleFunctions: group.functions.filter((fn) =>
            !q || `${fn.signature} ${fn.description} ${fn.example ?? ''} ${fn.notes ?? ''}`.toLowerCase().includes(q),
        ),
    }));
    const visibleConstants = builtInConstants.filter((c) =>
        !q || `${c.symbol} ${c.approx} ${c.description} ${c.example}`.toLowerCase().includes(q),
    );
    const totalVisible =
        filteredGroups.reduce((sum, group) => sum + group.visibleFunctions.length, 0) + visibleConstants.length;

    return (
        <HelpLayout
            currentPage="functions"
            title="Function Reference"
            subtitle="All built-in math, list, and helper functions — plus built-in constants — available in Run-Calc."
        >
            <div className="reference-toolbar" aria-label="Filter and jump to function groups">
                <div className="reference-search-row">
                    <input
                        id="function-filter-input"
                        type="search"
                        className="reference-search-input"
                        placeholder="Filter functions & constants..."
                        aria-label="Filter functions and constants"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <span className="reference-count-badge">
                        {totalFunctions} functions · {builtInConstants.length} constants
                    </span>
                </div>
                <nav className="reference-jump-pills" aria-label="Jump to function group">
                    {filteredGroups.map((group) => (
                        <a
                            key={group.id}
                            href={`#${group.id}`}
                            className="reference-jump-pill"
                            data-group-pill={group.id}
                            style={group.visibleFunctions.length === 0 ? { display: 'none' } : undefined}
                        >
                            <span>{group.title}</span>
                            <strong>{group.visibleFunctions.length}</strong>
                        </a>
                    ))}
                    <a
                        href="#built-in-constants"
                        className="reference-jump-pill"
                        data-group-pill="built-in-constants"
                        style={visibleConstants.length === 0 ? { display: 'none' } : undefined}
                    >
                        <span>Built-in Constants</span>
                        <strong>{visibleConstants.length}</strong>
                    </a>
                </nav>
            </div>

            <div className="reference-content">
                <p id="function-filter-empty" className="panel reference-summary-text" hidden={totalVisible > 0}>
                    No matching functions or constants.
                </p>

                <section className="panel">
                    <h2 className="icon-heading"><Info size={20} />How to use this page</h2>
                    <ul>
                        <li>Use the search box or jump pills above to filter or jump to a function group or built-in constant.</li>
                        <li>In signatures, <code>list</code> refers to a Run-Calc list such as <code>[10, 20, 30]</code>.</li>
                        <li>Function and constant names are case-insensitive (for example, <code>PI</code> and <code>pi</code> both work).</li>
                        <li>You can also use <code>%</code> for integer remainder (for example, <code>11 % 5 = 1</code>) and <code>;</code> to separate multiple statements on one line.</li>
                        <li>All listed examples can be pasted directly into Run-Calc lines and evaluated.</li>
                    </ul>
                </section>

                {filteredGroups.map((group) => (
                    <section
                        key={group.id}
                        id={group.id}
                        className="panel reference-group"
                        style={group.visibleFunctions.length === 0 ? { display: 'none' } : undefined}
                    >
                        <h2 className="icon-heading">{getGroupIcon(group.id)}{group.title}</h2>
                        <p className="reference-summary-text">{group.intro}</p>
                        <ul className="reference-function-list">
                            {group.functions.map((fn) => {
                                const visible = group.visibleFunctions.includes(fn);
                                return (
                                    <li
                                        key={`${group.id}-${fn.name}`}
                                        id={getFunctionAnchorId(group.id, fn.name)}
                                        className="reference-function-item"
                                        style={visible ? undefined : { display: 'none' }}
                                    >
                                        <p className="reference-signature">
                                            <code>{fn.signature}</code>
                                        </p>
                                        <p>{fn.description}</p>
                                        {fn.example ? <ReferenceExample text={fn.example} /> : null}
                                        {fn.notes ? <p className="reference-notes">{fn.notes}</p> : null}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}

                <section
                    id="built-in-constants"
                    className="panel reference-group"
                    style={visibleConstants.length === 0 ? { display: 'none' } : undefined}
                >
                    <h2 className="icon-heading"><Sigma size={20} />Built-in Constants</h2>
                    <p className="reference-summary-text">
                        Predefined mathematical constants available anywhere in your expressions (case-insensitive).
                    </p>
                    <ul className="reference-function-list">
                        {builtInConstants.map((c) => {
                            const visible = visibleConstants.includes(c);
                            return (
                                <li
                                    key={`const-${c.symbol}`}
                                    id={getFunctionAnchorId('built-in-constants', c.symbol)}
                                    className="reference-function-item"
                                    style={visible ? undefined : { display: 'none' }}
                                >
                                    <p className="reference-signature">
                                        <code>{c.symbol}</code> &approx; <code>{c.approx}</code>
                                    </p>
                                    <p>{c.description}</p>
                                    <ReferenceExample text={c.example} />
                                </li>
                            );
                        })}
                    </ul>
                </section>
            </div>
        </HelpLayout>
    );
}

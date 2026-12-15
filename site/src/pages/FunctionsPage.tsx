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

export function FunctionsPage() {
    const totalFunctions = functionReferenceGroups.reduce((sum, group) => sum + group.functions.length, 0);

    return (
        <HelpLayout
            currentPage="functions"
            title="Function Reference"
            subtitle="All built-in math, list, and helper functions — plus built-in constants — available in Run-Calc."
        >
            <div className="reference-layout">
                <aside className="panel reference-sidebar" aria-label="Function reference navigation">
                    <h2 className="icon-heading"><Layers size={20} />Function Groups</h2>
                    <p className="reference-summary-text">
                        {totalFunctions} documented functions across {functionReferenceGroups.length} groups, plus {builtInConstants.length} built-in constants.
                    </p>
                    <input
                        id="function-filter-input"
                        type="search"
                        className="reference-search-input"
                        placeholder="Filter functions & constants..."
                        aria-label="Filter functions and constants"
                    />
                    <nav className="reference-sidebar-nav" aria-label="Function groups">
                        {functionReferenceGroups.map((group) => (
                            <details key={group.id} className="reference-nav-group">
                                <summary className="reference-nav-group-summary">
                                    <span>{group.title}</span>
                                    <strong>{group.functions.length}</strong>
                                </summary>
                                <ul className="reference-nav-function-list">
                                    {group.functions.map((fn) => (
                                        <li
                                            key={`${group.id}-${fn.name}`}
                                            data-filter-text={`${fn.name} ${fn.signature} ${fn.description} ${fn.example ?? ''} ${fn.notes ?? ''}`}
                                        >
                                            <a
                                                href={`#${getFunctionAnchorId(group.id, fn.name)}`}
                                                className="reference-nav-function-link"
                                            >
                                                {fn.name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </details>
                        ))}
                        <details className="reference-nav-group">
                            <summary className="reference-nav-group-summary">
                                <span>Built-in Constants</span>
                                <strong>{builtInConstants.length}</strong>
                            </summary>
                            <ul className="reference-nav-function-list">
                                {builtInConstants.map((c) => (
                                    <li
                                        key={`const-${c.symbol}`}
                                        data-filter-text={`${c.symbol} ${c.description} ${c.example}`}
                                    >
                                        <a
                                            href={`#${getFunctionAnchorId('built-in-constants', c.symbol)}`}
                                            className="reference-nav-function-link"
                                        >
                                            {c.symbol}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    </nav>
                </aside>

                <div className="reference-content">
                    <p id="function-filter-empty" className="panel reference-summary-text" hidden>
                        No matching functions or constants.
                    </p>
                    <section className="panel">
                        <h2 className="icon-heading"><Info size={20} />How to use this page</h2>
                        <ul>
                            <li>Use the left sidebar to jump to a function group or built-in constant.</li>
                            <li>In signatures, <code>list</code> refers to a Run-Calc list such as <code>[10, 20, 30]</code>.</li>
                            <li>Function and constant names are case-insensitive (for example, <code>PI</code> and <code>pi</code> both work).</li>
                            <li>You can also use <code>%</code> for integer remainder (for example, <code>11 % 5 = 1</code>) and <code>;</code> to separate multiple statements on one line.</li>
                            <li>All listed examples can be pasted directly into Run-Calc lines and evaluated.</li>
                        </ul>
                    </section>

                    {functionReferenceGroups.map((group) => (
                        <section key={group.id} id={group.id} className="panel reference-group">
                            <h2 className="icon-heading">{getGroupIcon(group.id)}{group.title}</h2>
                            <p className="reference-summary-text">{group.intro}</p>
                            <ul className="reference-function-list">
                                {group.functions.map((fn) => (
                                    <li
                                        key={`${group.id}-${fn.name}`}
                                        id={getFunctionAnchorId(group.id, fn.name)}
                                        className="reference-function-item"
                                    >
                                        <p className="reference-signature">
                                            <code>{fn.signature}</code>
                                        </p>
                                        <p>{fn.description}</p>
                                        {fn.example ? (
                                            <p className="reference-example">
                                                Example: <code>{fn.example}</code>
                                            </p>
                                        ) : null}
                                        {fn.notes ? <p className="reference-notes">{fn.notes}</p> : null}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}

                    <section id="built-in-constants" className="panel reference-group">
                        <h2 className="icon-heading"><Sigma size={20} />Built-in Constants</h2>
                        <p className="reference-summary-text">
                            Predefined mathematical constants available anywhere in your expressions (case-insensitive).
                        </p>
                        <ul className="reference-function-list">
                            {builtInConstants.map((c) => (
                                <li
                                    key={`const-${c.symbol}`}
                                    id={getFunctionAnchorId('built-in-constants', c.symbol)}
                                    className="reference-function-item"
                                >
                                    <p className="reference-signature">
                                        <code>{c.symbol}</code> &approx; <code>{c.approx}</code>
                                    </p>
                                    <p>{c.description}</p>
                                    <p className="reference-example">
                                        Example: <code>{c.example}</code>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </HelpLayout>
    );
}

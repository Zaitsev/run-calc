import type { ReactNode } from 'react';

type WorksheetBlockProps = {
    title?: string;
    code: string;
    copyText?: string;
};

const ASSIGNMENT_RE = /^(@?[A-Za-z_][A-Za-z0-9_]*)(\s*=\s*)(.*)$/;
const RESULT_TAIL_RE = /^(.*?)(\s*=\s*-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*$/i;

function splitComment(line: string): { expr: string; comment: string | null } {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('"')) {
        return { expr: '', comment: line };
    }
    const quoteIdx = line.indexOf(' "');
    if (quoteIdx >= 0) {
        return {
            expr: line.slice(0, quoteIdx),
            comment: line.slice(quoteIdx),
        };
    }
    return { expr: line, comment: null };
}

function renderExpression(expr: string, keyPrefix: string): ReactNode {
    if (!expr) return null;

    const trimmed = expr.trimStart();
    if (trimmed.startsWith('?')) {
        const leadingSpace = expr.slice(0, expr.length - trimmed.length);
        const prefixMatch = trimmed.match(/^(\?\??)(.*)$/);
        if (prefixMatch) {
            return (
                <>
                    {leadingSpace}
                    <span className="tok-res">{prefixMatch[1]}</span>
                    {prefixMatch[2]}
                </>
            );
        }
    }

    const assignMatch = expr.match(ASSIGNMENT_RE);
    if (assignMatch) {
        const [, varName, eq, rhs] = assignMatch;
        const tailMatch = rhs.match(RESULT_TAIL_RE);
        if (tailMatch) {
            return (
                <>
                    <span className="tok-var">{varName}</span>
                    {eq}
                    {tailMatch[1]}
                    <span className="tok-res">{tailMatch[2]}</span>
                </>
            );
        }
        return (
            <>
                <span className="tok-var">{varName}</span>
                {eq}
                {rhs}
            </>
        );
    }

    const tailMatch = expr.match(RESULT_TAIL_RE);
    if (tailMatch) {
        return (
            <>
                {tailMatch[1]}
                <span className="tok-res" key={`${keyPrefix}-res`}>{tailMatch[2]}</span>
            </>
        );
    }

    return expr;
}

export function WorksheetBlock({ title, code, copyText }: WorksheetBlockProps) {
    const lines = code.replace(/\r\n/g, '\n').split('\n');
    const rawCopy = copyText ?? code;

    return (
        <div className="ws-frame">
            {title && (
                <div className="ws-header">
                    <span className="ws-title">{title}</span>
                    <button
                        type="button"
                        className="ws-copy-btn"
                        data-copy-text={rawCopy}
                    >
                        Copy
                    </button>
                </div>
            )}
            <div className="ws-body" role="region" aria-label={title ? `${title} worksheet example` : 'Worksheet example'}>
                <div className="ws-lines">
                    {lines.map((line, index) => {
                        const trimmed = line.trimStart();
                        const isAi = trimmed.startsWith('?');
                        const isAssign = !isAi && ASSIGNMENT_RE.test(trimmed);
                        const cue = isAi ? '?' : isAssign ? '@' : '';
                        const { expr, comment } = splitComment(line);
                        const keyPrefix = `ws-${index}`;

                        return (
                            <div
                                key={keyPrefix}
                                className={`ws-line${isAi ? ' ws-line--ai' : ''}`}
                            >
                                <span className="ws-gutter" aria-hidden="true">
                                    <span className="ws-linenum">{index + 1}</span>
                                    {cue && (
                                        <span className={`ws-cue${isAi ? ' ws-cue--ai' : ' ws-cue--var'}`}>
                                            {cue}
                                        </span>
                                    )}
                                </span>
                                <code className="ws-code">
                                    {renderExpression(expr, keyPrefix)}
                                    {comment !== null && (
                                        <span className="tok-comment">{comment}</span>
                                    )}
                                </code>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

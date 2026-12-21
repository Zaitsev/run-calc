import { Fragment, type ReactNode } from 'react';

type MarkdownDocumentProps = {
    markdown: string;
    headingOffset?: number;
};

type Block =
    | { type: 'heading'; level: number; text: string }
    | { type: 'paragraph'; text: string }
    | { type: 'ul'; items: string[] }
    | { type: 'ol'; items: string[] };

const HEADING_RE = /^(#{1,6})\s+(.*)$/;
const UNORDERED_ITEM_RE = /^[-*+]\s+(.*)$/;
const ORDERED_ITEM_RE = /^\d+\.\s+(.*)$/;
const INLINE_TOKEN_RE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*/g;

function isSafeHref(href: string): boolean {
    return (
        /^https?:\/\//i.test(href) ||
        /^mailto:/i.test(href) ||
        href.startsWith('/') ||
        href.startsWith('#')
    );
}

function renderInline(text: string, keyPrefix = 'in'): ReactNode[] {
    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let tokenIndex = 0;

    for (const match of text.matchAll(INLINE_TOKEN_RE)) {
        const matchIndex = match.index ?? 0;
        if (matchIndex > lastIndex) {
            nodes.push(text.slice(lastIndex, matchIndex));
        }

        const key = `${keyPrefix}-${tokenIndex++}`;
        const [, linkLabel, linkHref, boldText, codeText, italicText] = match;

        if (linkLabel !== undefined && linkHref !== undefined) {
            if (isSafeHref(linkHref)) {
                const isExternal = /^https?:\/\//i.test(linkHref);
                nodes.push(
                    <a
                        key={key}
                        href={linkHref}
                        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                        {renderInline(linkLabel, key)}
                    </a>,
                );
            } else {
                nodes.push(match[0]);
            }
        } else if (boldText !== undefined) {
            nodes.push(<strong key={key}>{renderInline(boldText, key)}</strong>);
        } else if (codeText !== undefined) {
            nodes.push(<code key={key}>{codeText}</code>);
        } else if (italicText !== undefined) {
            nodes.push(<em key={key}>{renderInline(italicText, key)}</em>);
        }

        lastIndex = matchIndex + match[0].length;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return nodes;
}

function parseBlocks(markdown: string): Block[] {
    const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
    const blocks: Block[] = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i].trim();

        if (!line) {
            i++;
            continue;
        }

        const headingMatch = HEADING_RE.exec(line);
        if (headingMatch) {
            blocks.push({
                type: 'heading',
                level: headingMatch[1].length,
                text: headingMatch[2].trim(),
            });
            i++;
            continue;
        }

        if (UNORDERED_ITEM_RE.test(line)) {
            const items: string[] = [];
            while (i < lines.length) {
                const itemMatch = UNORDERED_ITEM_RE.exec(lines[i].trim());
                if (!itemMatch) break;
                items.push(itemMatch[1].trim());
                i++;
            }
            blocks.push({ type: 'ul', items });
            continue;
        }

        if (ORDERED_ITEM_RE.test(line)) {
            const items: string[] = [];
            while (i < lines.length) {
                const itemMatch = ORDERED_ITEM_RE.exec(lines[i].trim());
                if (!itemMatch) break;
                items.push(itemMatch[1].trim());
                i++;
            }
            blocks.push({ type: 'ol', items });
            continue;
        }

        const paragraphLines: string[] = [];
        while (i < lines.length) {
            const candidate = lines[i].trim();
            if (
                !candidate ||
                HEADING_RE.test(candidate) ||
                UNORDERED_ITEM_RE.test(candidate) ||
                ORDERED_ITEM_RE.test(candidate)
            ) {
                break;
            }
            paragraphLines.push(candidate);
            i++;
        }
        blocks.push({ type: 'paragraph', text: paragraphLines.join(' ') });
    }

    return blocks;
}

function renderHeading(level: number, text: string, key: string) {
    const clamped = Math.max(1, Math.min(6, level));
    const Tag = `h${clamped}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
    return <Tag key={key}>{renderInline(text, key)}</Tag>;
}

export function MarkdownDocument({ markdown, headingOffset = 1 }: MarkdownDocumentProps) {
    const blocks = parseBlocks(markdown);

    return (
        <div className="legal-doc">
            {blocks.map((block, index) => {
                const key = `b-${index}`;
                switch (block.type) {
                    case 'heading':
                        return renderHeading(block.level + headingOffset, block.text, key);
                    case 'paragraph':
                        return <p key={key}>{renderInline(block.text, key)}</p>;
                    case 'ul':
                        return (
                            <ul key={key}>
                                {block.items.map((item, itemIdx) => (
                                    <li key={`${key}-li-${itemIdx}`}>
                                        {renderInline(item, `${key}-li-${itemIdx}`)}
                                    </li>
                                ))}
                            </ul>
                        );
                    case 'ol':
                        return (
                            <ol key={key}>
                                {block.items.map((item, itemIdx) => (
                                    <li key={`${key}-li-${itemIdx}`}>
                                        {renderInline(item, `${key}-li-${itemIdx}`)}
                                    </li>
                                ))}
                            </ol>
                        );
                    default:
                        return <Fragment key={key} />;
                }
            })}
        </div>
    );
}

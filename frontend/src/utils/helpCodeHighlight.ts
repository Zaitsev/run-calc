export type CalcTokenType =
    | 'comment'
    | 'result'
    | 'variable-decl'
    | 'variable'
    | 'function'
    | 'number'
    | 'operator'
    | 'punctuation'
    | 'plain';

export interface HelpTextSegment {
    kind: 'text' | 'calc';
    value: string;
}

export interface CalcToken {
    type: CalcTokenType;
    value: string;
}

const KNOWN_FUNCTIONS = new Set([
    'filter',
    'map',
    'each',
    'sum',
    'mean',
    'min',
    'max',
    'count',
    'median',
    'avg',
    'round',
    'floor',
    'ceil',
    'abs',
    'sqrt',
    'pow',
    'sin',
    'cos',
    'tan',
    'asin',
    'acos',
    'atan',
    'atan2',
    'todeg',
    'torad',
    'log',
    'ln',
    'exp',
    'clamp',
    'sort',
    'unique',
]);

// Order matters: more specific multi-statement / pipeline / commented assignment patterns come first.
const MULTI_STMT_PART = String.raw`(?:@?[A-Za-z_][A-Za-z0-9_]*\s*=\s*(?:\[[^\]]*\]|[^;,()"]+)|@?[A-Za-z_][A-Za-z0-9_]*(?:\s*[+\-*/%]\s*@?[A-Za-z0-9_.]+)+(?:\s*=\s*-?\d+(?:\.\d+)?)?)`;
const INLINE_CALC_PATTERN = new RegExp(
    [
        // 1. Multi-statement chain separated by `;` (e.g. a = 10; b = 20; a + b = 30)
        `\\b${MULTI_STMT_PART}(?:\\s*;\\s*${MULTI_STMT_PART})+`,
        // 2. List pipeline with optional trailing `= result` (e.g. @prices | filter(# > 20) | sum = 77)
        String.raw`(?:@[A-Za-z_][A-Za-z0-9_]*|\[[^\]]*\])(?:\s*\|\s*[A-Za-z_][A-Za-z0-9_]*(?:\([^)]*\))?)+(?:\s*=\s*-?\d+(?:\.\d+)?)?`,
        // 3. Variable or list assignment with optional inline `" comment`
        String.raw`(?<![A-Za-z0-9_])@?[A-Za-z_][A-Za-z0-9_]*\s*=\s*(?:\[[^\]]*\]|-?\d+(?:\.\d+)?(?:\s*[+\-*/%]\s*-?\d+(?:\.\d+)?)*|@?[A-Za-z_][A-Za-z0-9_]*(?:\s*[+\-*/%]\s*@?[A-Za-z0-9_.]+)*)(?:\s+"[^.)\n]+)?`,
        // 4. Arithmetic expression with optional trailing `= result` (e.g. 2 + 2 * 4 = 10)
        String.raw`(?<![A-Za-z0-9_./])(?:\d+(?:\.\d+)?)(?:\s*[+\-*/%]\s*\d+(?:\.\d+)?)+(?:\s*=\s*-?\d+(?:\.\d+)?)?`,
    ].join('|'),
    'g',
);

const TOKEN_PATTERN = new RegExp(
    [
        String.raw`(?<ws>\s+)`,
        String.raw`(?<number>\d+(?:\.\d+)?)`,
        String.raw`(?<ident>@?[A-Za-z_][A-Za-z0-9_]*)`,
        String.raw`(?<operator>>=|<=|!=|==|[+\-*/%|=< >#])`.replace(' ', ''),
        String.raw`(?<punctuation>[\[\](),;])`,
        String.raw`(?<other>.)`,
    ].join('|'),
    'g',
);

function trimTrailingSentencePunctuation(raw: string): { calc: string; trailing: string } {
    let calc = raw;
    let trailing = '';

    while (calc.length > 0) {
        const last = calc[calc.length - 1];
        if (last === '.' || last === ',' || last === ';') {
            trailing = last + trailing;
            calc = calc.slice(0, -1);
            continue;
        }
        if (last === ')') {
            const opens = (calc.match(/\(/g) ?? []).length;
            const closes = (calc.match(/\)/g) ?? []).length;
            if (closes > opens) {
                trailing = last + trailing;
                calc = calc.slice(0, -1);
                continue;
            }
        }
        break;
    }

    const trimmedCalc = calc.trimEnd();
    if (trimmedCalc.length < calc.length) {
        trailing = calc.slice(trimmedCalc.length) + trailing;
        calc = trimmedCalc;
    }

    return { calc, trailing };
}

export function splitHelpTextSegments(text: string): HelpTextSegment[] {
    if (!text) return [];

    const segments: HelpTextSegment[] = [];
    let lastIndex = 0;

    INLINE_CALC_PATTERN.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = INLINE_CALC_PATTERN.exec(text)) !== null) {
        const rawMatch = match[0];
        const start = match.index;

        // Guard against matching inside keyboard shortcuts like `Ctrl/Cmd + = / -`
        const before = text.slice(Math.max(0, start - 10), start);
        if (/(?:Ctrl|Cmd|Alt|Shift)\s*(?:\/\s*(?:Ctrl|Cmd|Alt|Shift))?\s*\+\s*$/i.test(before)) {
            continue;
        }

        const { calc, trailing } = trimTrailingSentencePunctuation(rawMatch);
        if (!calc) {
            continue;
        }

        if (start > lastIndex) {
            segments.push({ kind: 'text', value: text.slice(lastIndex, start) });
        }

        segments.push({ kind: 'calc', value: calc });
        if (trailing) {
            segments.push({ kind: 'text', value: trailing });
        }

        lastIndex = start + rawMatch.length;
    }

    if (lastIndex < text.length) {
        segments.push({ kind: 'text', value: text.slice(lastIndex) });
    }

    return segments.length > 0 ? segments : [{ kind: 'text', value: text }];
}

function splitInlineComment(snippet: string): { code: string; comment: string } {
    const trimmed = snippet.trimStart();
    if (trimmed.startsWith('"')) {
        return { code: '', comment: snippet };
    }
    const idx = snippet.indexOf(' "');
    if (idx >= 0) {
        return {
            code: snippet.slice(0, idx),
            comment: snippet.slice(idx),
        };
    }
    return { code: snippet, comment: '' };
}

function tokenizeStatement(statement: string): CalcToken[] {
    const tokens: CalcToken[] = [];
    let work = statement;
    let resultSuffix = '';

    // Trailing evaluated result (`= 10`, `= 77`, `= 30`) when preceded by an expression/operator/pipe,
    // NOT a simple variable assignment like `total = 120` or `tax = 0.21`.
    const resultMatch = statement.match(/^(.*?)(\s*=\s*-?\d+(?:\.\d+)?)\s*$/);
    if (resultMatch) {
        const lhs = resultMatch[1];
        const isSimpleAssignment = /^\s*@?[A-Za-z_][A-Za-z0-9_]*\s*$/.test(lhs);
        const hasExpression = /[+\-*/%|()]/.test(lhs);
        if (!isSimpleAssignment && hasExpression) {
            work = lhs;
            resultSuffix = resultMatch[2];
        }
    }

    TOKEN_PATTERN.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = TOKEN_PATTERN.exec(work)) !== null) {
        const groups = match.groups;
        if (!groups) continue;

        if (groups.ws) {
            tokens.push({ type: 'plain', value: groups.ws });
        } else if (groups.number) {
            tokens.push({ type: 'number', value: groups.number });
        } else if (groups.ident) {
            const ident = groups.ident;
            const after = work.slice(match.index + ident.length);
            const isDecl = /^\s*=(?!=)/.test(after);
            const isCall = /^\s*\(/.test(after);
            const baseName = ident.startsWith('@') ? ident.slice(1).toLowerCase() : ident.toLowerCase();

            if (isDecl) {
                tokens.push({ type: 'variable-decl', value: ident });
            } else if (isCall || KNOWN_FUNCTIONS.has(baseName)) {
                tokens.push({ type: 'function', value: ident });
            } else {
                tokens.push({ type: 'variable', value: ident });
            }
        } else if (groups.operator) {
            tokens.push({ type: 'operator', value: groups.operator });
        } else if (groups.punctuation) {
            tokens.push({ type: 'punctuation', value: groups.punctuation });
        } else if (groups.other) {
            tokens.push({ type: 'plain', value: groups.other });
        }
    }

    if (resultSuffix) {
        const leadingWs = resultSuffix.match(/^\s*/)?.[0] ?? '';
        const resVal = resultSuffix.slice(leadingWs.length);
        if (leadingWs) {
            tokens.push({ type: 'plain', value: leadingWs });
        }
        if (resVal) {
            tokens.push({ type: 'result', value: resVal });
        }
    }

    return tokens;
}

export function tokenizeCalcSnippet(snippet: string): CalcToken[] {
    if (!snippet) return [];

    const { code, comment } = splitInlineComment(snippet);
    const tokens: CalcToken[] = [];

    if (code) {
        const parts = code.split(';');
        parts.forEach((part, index) => {
            tokens.push(...tokenizeStatement(part));
            if (index < parts.length - 1) {
                tokens.push({ type: 'punctuation', value: ';' });
            }
        });
    }

    if (comment) {
        tokens.push({ type: 'comment', value: comment });
    }

    return tokens;
}

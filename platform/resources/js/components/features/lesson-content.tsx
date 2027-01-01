import type { ReactNode } from 'react';

const languages: Record<string, string> = {
    py: 'Python',
    python: 'Python',
    js: 'JavaScript',
    jsx: 'React',
    html: 'HTML',
    css: 'CSS',
    sql: 'SQL',
    go: 'Go',
    sh: 'Terminal',
    json: 'JSON',
    rumus: 'Rumus',
    hasil: 'Hasil',
};
const words: Record<string, string> = {
    python: 'and as break class continue def elif else except False for from if import in is lambda None not or pass print return True try while with',
    js: 'async await break case catch class const continue default else export false for from function if import in let new null of return throw true try undefined while',
    sql: 'and as asc avg between by case count create cross default delete desc distinct else end exists from group having in inner insert into is join left like limit max min not null on or order over partition primary key rank references round select set sum table then union update values when where with',
    go: 'bool break case const continue default defer else error false for func go if import int interface make map nil package range return string struct switch true type var',
};
words.jsx = words.js;
words.py = words.python;

/** Quiet colours for code: comments, texts, numbers and the words of the language. */
function tint(code: string, language: string): ReactNode[] {
    const known = new Set((words[language] || '').split(' '));
    const comment = ['python', 'py', 'sh'].includes(language)
        ? '#.*'
        : language === 'sql'
          ? '--.*'
          : language === 'html'
            ? '<!--[\\s\\S]*?-->'
            : ['js', 'jsx', 'go'].includes(language)
              ? '\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/'
              : language === 'css'
                ? '\\/\\*[\\s\\S]*?\\*\\/'
                : '(?!)';
    const pattern = new RegExp(
        `(${comment})|("[^"\\n]*"|'[^'\\n]*'|\`[^\`]*\`)|(<\\/?[a-zA-Z][\\w-]*|\\/?>)|(\\b\\d[\\d_.]*\\b)|([A-Za-z_]\\w*)`,
        'g',
    );
    const parts: ReactNode[] = [];
    let cursor = 0;
    for (const found of code.matchAll(pattern)) {
        const tag = found[3] && ['html', 'jsx'].includes(language);
        const word = found[5] && known.has(language === 'sql' ? found[5].toLowerCase() : found[5]);
        const kind = found[1] ? 'note' : found[2] ? 'text' : tag || word ? 'word' : found[4] ? 'number' : '';
        if (!kind) continue;
        if (found.index > cursor) parts.push(code.slice(cursor, found.index));
        parts.push(
            <i key={found.index} data-tint={kind}>
                {found[0]}
            </i>,
        );
        cursor = found.index + found[0].length;
    }
    parts.push(code.slice(cursor));
    return parts;
}

export function Code({ children, language = '' }: { children: string; language?: string }) {
    const plain = !words[language] && !['html', 'css', 'sh'].includes(language);
    return (
        <div className="lesson-code" data-result={language === 'hasil' || undefined}>
            {language && <span className="code-language">{languages[language] || language}</span>}
            <pre tabIndex={0}>
                <code>{plain ? children : tint(children, language)}</code>
            </pre>
        </div>
    );
}

const cells = (line: string) =>
    line
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((cell) => cell.trim());

/** Small, intentionally HTML-free renderer for authored learning material. */
export function inline(text: string): ReactNode[] {
    const parts: ReactNode[] = [];
    const pattern = /(`[^`]+`|\*\*[^*]+\*\*|(?<![\w*])\*[^\s*][^*]*\*(?![\w*])|\[[^\]]+\]\([^\s)]+\))/g;
    let cursor = 0;
    for (const match of text.matchAll(pattern)) {
        const index = match.index || 0;
        if (index > cursor) parts.push(text.slice(cursor, index));
        const token = match[0];
        if (token.startsWith('`')) parts.push(<code key={index}>{token.slice(1, -1)}</code>);
        else if (token.startsWith('**')) parts.push(<strong key={index}>{token.slice(2, -2)}</strong>);
        else if (token.startsWith('*')) parts.push(<em key={index}>{token.slice(1, -1)}</em>);
        else {
            const link = /^\[([^\]]+)\]\(([^\s)]+)\)$/.exec(token);
            if (link) {
                let valid = false;
                try {
                    const url = new URL(link[2]);
                    valid = ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
                } catch {
                    valid = false;
                }
                parts.push(
                    valid ? (
                        <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer">
                            {link[1]}
                        </a>
                    ) : (
                        <span key={index}>{link[1]}</span>
                    ),
                );
            } else parts.push(token);
        }
        cursor = index + token.length;
    }
    if (cursor < text.length) parts.push(text.slice(cursor));
    return parts;
}

export function LessonContent({ content }: { content: string }) {
    const lines = content.replace(/\r\n?/g, '\n').split('\n');
    const blocks: ReactNode[] = [];
    let index = 0;
    while (index < lines.length) {
        const line = lines[index];
        if (!line.trim()) {
            index++;
            continue;
        }
        if (line.trimStart().startsWith('```')) {
            const code: string[] = [];
            const key = index;
            const language = line.trim().slice(3).trim();
            index++;
            while (index < lines.length && !lines[index].trimStart().startsWith('```')) code.push(lines[index++]);
            if (index < lines.length) index++;
            blocks.push(
                <Code key={key} language={language}>
                    {code.join('\n')}
                </Code>,
            );
            continue;
        }
        if (line.trim().startsWith('|') && /^[\s|:-]+$/.test(lines[index + 1] || '')) {
            const key = index;
            const head = cells(line);
            const rows: string[][] = [];
            index += 2;
            while (index < lines.length && lines[index].trim().startsWith('|')) rows.push(cells(lines[index++]));
            blocks.push(
                <div className="lesson-table" key={key} tabIndex={0}>
                    <table>
                        <thead>
                            <tr>
                                {head.map((cell, at) => (
                                    <th key={at} scope="col">
                                        {inline(cell)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, at) => (
                                <tr key={at}>
                                    {row.map((cell, i) => (
                                        <td key={i}>{inline(cell)}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>,
            );
            continue;
        }
        const heading = /^(#{1,6})\s+(.+)$/.exec(line);
        if (heading) {
            const key = index++;
            const title = inline(heading[2]);
            blocks.push(
                heading[1].length === 1 ? (
                    <h2 key={key}>{title}</h2>
                ) : heading[1].length === 2 ? (
                    <h3 key={key}>{title}</h3>
                ) : (
                    <h4 key={key}>{title}</h4>
                ),
            );
            continue;
        }
        if (/^\s*[-*+]\s+/.test(line)) {
            const items: ReactNode[] = [];
            const key = index;
            while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
                const text = lines[index].replace(/^\s*[-*+]\s+/, '');
                items.push(<li key={index++}>{inline(text)}</li>);
            }
            blocks.push(<ul key={key}>{items}</ul>);
            continue;
        }
        if (/^\s*\d+[.)]\s+/.test(line)) {
            const items: ReactNode[] = [];
            const key = index;
            const start = Number(line.trim().match(/^\d+/)?.[0] || 1);
            while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
                const text = lines[index].replace(/^\s*\d+[.)]\s+/, '');
                items.push(<li key={index++}>{inline(text)}</li>);
            }
            blocks.push(
                <ol key={key} start={start}>
                    {items}
                </ol>,
            );
            continue;
        }
        if (/^>\s?/.test(line)) {
            const quotes: string[] = [];
            const key = index;
            while (index < lines.length && /^>\s?/.test(lines[index])) quotes.push(lines[index++].replace(/^>\s?/, ''));
            blocks.push(<blockquote key={key}>{inline(quotes.join(' '))}</blockquote>);
            continue;
        }
        if (/^\s*(?:---+|\*\*\*+)\s*$/.test(line)) {
            blocks.push(<hr key={index++} />);
            continue;
        }
        const paragraphs: string[] = [];
        const key = index;
        while (
            index < lines.length &&
            lines[index].trim() &&
            !/^(?:#{1,6}\s|\s*[-*+]\s|\s*\d+[.)]\s|>|\||\s*```)/.test(lines[index])
        )
            paragraphs.push(lines[index++]);
        if (!paragraphs.length) paragraphs.push(lines[index++]);
        blocks.push(<p key={key}>{inline(paragraphs.join(' '))}</p>);
    }
    return <div className="lesson-content">{blocks}</div>;
}

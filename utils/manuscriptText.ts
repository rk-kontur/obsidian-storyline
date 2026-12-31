// ═══════════════════════════════════════════════════════
//  Scene text for the reader (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// Removes what the writer noted for himself from a scene body: tasks with
// everything indented below them, and Obsidian comments (`%%…%%`). Pure string
// functions, used by the export and the word count. Code is left untouched.

/** Stands for a removed comment until its line is cleaned up (private use character). */
const GAP = '\uE000';

const LIST_ITEM = /^(?:[-*+]|\d{1,9}[.)])[ \t]+/;
/** Any checkbox status counts (`[ ]`, `[x]`, `[!]`, `[>]` …), but not a link such as `[a](url)`. */
const TASK = new RegExp(LIST_ITEM.source + '\\[[^\\]]\\](?=[ \\t]|$)');
const FENCE = /^(`{3,}|~{3,})(.*)$/;

interface Line {
    /** Number of `>` in front (quotes and callouts) */
    depth: number;
    /** Indentation in columns, a tab reaches the next multiple of four */
    indent: number;
    text: string;
}

function parseLine(raw: string): Line {
    const quote = /^(?: {0,3}> ?)*/.exec(raw)?.[0] ?? '';
    const rest = raw.slice(quote.length);
    const space = /^[ \t]*/.exec(rest)?.[0] ?? '';
    let indent = 0;
    for (const char of space) indent += char === '\t' ? 4 - (indent % 4) : 1;
    return { depth: quote.split('>').length - 1, indent, text: rest.slice(space.length).trimEnd() };
}

/** Index of the line that closes the code fence opened at `start`, -1 if none does, undefined if no fence opens there. */
function fenceEnd(lines: Line[], start: number): number | undefined {
    const open = FENCE.exec(lines[start].text);
    if (!open || (open[1][0] === '`' && open[2].includes('`'))) return undefined;
    for (let i = start + 1; i < lines.length && lines[i].depth === lines[start].depth; i++) {
        const close = FENCE.exec(lines[i].text);
        if (close && !close[2].trim() && close[1][0] === open[1][0] && close[1].length >= open[1].length) return i;
    }
    return -1;
}

/** Joins the kept lines without leaving a hole of blank lines where others were dropped. */
function joinKept(raw: string[], dropped: Set<number>): string {
    const isBlank = (line: string | undefined) => line === undefined || line.trim() === '';
    const out: string[] = [];
    let afterDrop = false;
    raw.forEach((line, i) => {
        if (dropped.has(i)) {
            afterDrop = true;
        } else if (!afterDrop || !isBlank(line) || !isBlank(out[out.length - 1])) {
            out.push(line);
            afterDrop = false;
        }
    });
    if (!afterDrop) return out.join('\n');
    while (out.length && isBlank(out[out.length - 1])) out.pop();
    const text = out.join('\n').replace(/\r$/, '');
    const lineEnd = /\r?\n$/.exec(raw.join('\n'))?.[0] ?? '';
    return text ? text + lineEnd : '';
}

/**
 * Removes task blocks: the line with the checkbox and everything indented
 * below it (subtasks, plain sub-items, continuation lines; after a blank line
 * only what Markdown still counts to the item). Lists without a checkbox stay.
 */
export function stripTasks(text: string): string {
    if (!text.includes('[')) return text;
    const raw = text.split('\n');
    const lines = raw.map(parseLine);
    const dropped = new Set<number>();
    let i = 0;
    while (i < lines.length) {
        const codeEnd = fenceEnd(lines, i);
        if (codeEnd !== undefined) {
            if (codeEnd < 0) break; // never closed: code up to the end
            i = codeEnd + 1;
            continue;
        }
        const task = lines[i];
        if (!TASK.test(task.text)) {
            i++;
            continue;
        }
        let end = i + 1;
        while (end < lines.length && lines[end].depth === task.depth) {
            let next = end;
            while (next < lines.length && lines[next].depth === task.depth && !lines[next].text) next++;
            const line = lines[next];
            const minIndent = task.indent + (next > end ? 2 : 1);
            if (!line || line.depth !== task.depth || line.indent < minIndent) break;
            end = Math.max(next, fenceEnd(lines, next) ?? next) + 1;
        }
        while (i < end) dropped.add(i++);
    }
    return dropped.size ? joinKept(raw, dropped) : text;
}

/** Removes `%%…%%` comments, also over several lines. An opening `%%` without an end stays, so no prose gets lost. */
export function stripObsidianComments(text: string): string {
    if (!text.includes('%%')) return text;
    let marked = '';
    let pos = 0;
    let lineStart = true;
    while (pos < text.length) {
        if (lineStart) {
            lineStart = false;
            if (FENCE.test(parseLine(text.slice(pos).split('\n', 1)[0]).text)) {
                const rest = text.slice(pos).split('\n');
                const end = fenceEnd(rest.map(parseLine), 0);
                if (end !== undefined) {
                    const code = end < 0 ? rest.join('\n') : rest.slice(0, end + 1).join('\n');
                    marked += code;
                    pos += code.length;
                    continue;
                }
            }
        }
        if (text.startsWith('%%', pos)) {
            const end = text.indexOf('%%', pos + 2);
            if (end < 0) break;
            marked += GAP;
            pos = end + 2;
            continue;
        }
        // Inline code (within one line) is copied as it is.
        const code = text[pos] === '`' ? /^(`+)(?!`)[^\n]*?[^`\n]\1(?!`)/.exec(text.slice(pos))?.[0] : undefined;
        const chunk = code ?? (text[pos] === '`' ? /^`+/.exec(text.slice(pos))![0] : text[pos]);
        marked += chunk;
        pos += chunk.length;
        lineStart = chunk === '\n';
    }
    marked += text.slice(pos);
    if (!marked.includes(GAP)) return text;

    const dropped = new Set<number>();
    const raw = marked.split('\n').map((line, i) => {
        if (!line.includes(GAP)) return line;
        const clean = line
            .replace(new RegExp(`^([ \\t]*)${GAP}+[ \\t]*`), '$1')
            .replace(new RegExp(`[ \\t]${GAP}+(?=[ \\t]|\\r?$)`, 'g'), '')
            .split(GAP).join('');
        if (!clean.trim()) dropped.add(i);
        return clean;
    });
    return dropped.size ? joinKept(raw, dropped) : raw.join('\n');
}

/** Scene body as it goes into an export: never with comments, with tasks only on request. */
export function manuscriptBody(body: string, includeTasks: boolean): string {
    const text = stripObsidianComments(body);
    return includeTasks ? text : stripTasks(text);
}

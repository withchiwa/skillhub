// A lesson is plain text. A line with --- starts the next screen, and a block between ::: lines
// becomes a picture, something to play with, or a question. A question always gets a screen of its own.
//
//   :::pilih Kenapa jaraknya harus konsisten?
//   - Biar filenya kecil
//   + Biar kelompoknya langsung kelihatan
//   ? Ingat gambar tadi.
//   = Mata mengelompokkan benda dari jaraknya.
//   :::
//
// In a question "+" is right, "-" is wrong, "?" is a hint and "=" explains the answer. Other lines stand above the answers.

export interface Slider {
    id: string;
    label: string;
    min: number;
    max: number;
    step: number;
    start: number;
    unit: string;
}
export type Widget =
    | { kind: 'gambar'; name: string; caption: string; alt: string }
    | { kind: 'banding'; names: [string, string]; labels: [string, string]; caption: string }
    | { kind: 'kartu'; title: string; cards: [string, string][] }
    | { kind: 'grafik'; title: string; unit: string; bars: { label: string; value: number; key: boolean }[] }
    | {
          kind: 'hitung';
          title: string;
          sliders: Slider[];
          results: { id: string; label: string; formula: string; unit: string }[];
          verdicts: [string, string][];
      }
    | { kind: 'coba'; title: string; sliders: Slider[]; code: string };

interface Ask {
    ask: string;
    body: string;
    hint: string;
    why: string;
    code: boolean;
}
export type Question = Ask &
    (
        | { kind: 'pilih'; options: { text: string; right: boolean }[]; many: boolean }
        | { kind: 'kelompokkan'; groups: string[]; items: { text: string; group: number }[] }
        | { kind: 'urutkan'; items: string[] }
        | { kind: 'jodohkan'; pairs: [string, string][] }
        | { kind: 'lengkapi'; text: string; answers: string[]; extra: string[] }
        | { kind: 'ketik'; accepted: string[] }
        | { kind: 'geser'; min: number; max: number; step: number; unit: string; answer: number; near: number }
        | { kind: 'tunjuk'; lines: { text: string; right: boolean }[] }
        | { kind: 'tulis'; checks: string[] }
    );
export type Block = { text: string } | { widget: Widget };
export interface Part {
    blocks: Block[];
    question?: Question;
    problem?: string;
}

const range = /^(-?[\d.]+)\.\.(-?[\d.]+)(?:\s*\/\s*([\d.]+))?$/;
const pipes = (line: string) => line.split('|').map((item) => item.trim());
const pair = (line: string) => {
    const at = line.indexOf('=>');
    return at < 0 ? null : ([line.slice(0, at).trim(), line.slice(at + 2).trim()] as [string, string]);
};

// jarak | Jarak antar elemen | 0..48 / 4 | 8 | px
function slider(line: string): Slider | null {
    const [id, label, between, start, unit = ''] = pipes(line);
    const found = range.exec(between || '');
    if (!found || !/^[a-z]\w*$/.test(id) || !label || Number.isNaN(Number(start))) return null;
    return {
        id,
        label,
        min: Number(found[1]),
        max: Number(found[2]),
        step: Number(found[3] || 1),
        start: Number(start),
        unit,
    };
}

function widget(kind: string, title: string, lines: string[]): Widget | string {
    const filled = lines.filter((line) => line.trim());
    if (kind === 'gambar') {
        const alt = filled.find((line) => line.startsWith('alt:'));
        const caption = filled
            .filter((line) => line !== alt)
            .join(' ')
            .trim();
        return title
            ? { kind, name: title, caption, alt: alt?.slice(4).trim() || caption }
            : 'Nama gambarnya belum ditulis.';
    }
    if (kind === 'banding') {
        const names = pipes(title),
            labels = pipes(filled[0] || '');
        return names.length === 2 && labels.length === 2
            ? {
                  kind,
                  names: names as [string, string],
                  labels: labels as [string, string],
                  caption: filled.slice(1).join(' '),
              }
            : 'Tulis dua gambar dan dua label, dipisah tanda |.';
    }
    if (kind === 'kartu') {
        const cards = filled.map(pair).filter((card) => !!card);
        return cards.length ? { kind, title, cards } : 'Tulis tiap kartu sebagai: depan => belakang.';
    }
    if (kind === 'grafik') {
        const unit =
            filled
                .find((line) => line.startsWith('satuan '))
                ?.slice(7)
                .trim() || '';
        const bars = filled.flatMap((line) => {
            const found = pair(line.replace(/^\*\s*/, ''));
            return found && !Number.isNaN(Number(found[1]))
                ? [{ label: found[0], value: Number(found[1]), key: line.startsWith('*') }]
                : [];
        });
        return bars.length > 1
            ? { kind, title, unit, bars }
            : 'Tulis paling sedikit dua batang, misalnya: Senin => 12.';
    }
    if (kind === 'hitung') {
        const results = filled
            .filter((line) => line.startsWith('='))
            .map((line) => {
                const [id, label, formula, unit = ''] = pipes(line.slice(1));
                return { id, label, formula, unit };
            });
        const verdicts = filled
            .filter((line) => line.startsWith('?'))
            .map((line) => {
                const [test, ...text] = pipes(line.slice(1));
                return [test, text.join('|')] as [string, string];
            });
        const sliders = filled.filter((line) => !/^[=?]/.test(line)).map(slider);
        if (
            !sliders.length ||
            sliders.includes(null) ||
            !(results.length || verdicts.length) ||
            results.some((item) => !item.formula)
        )
            return 'Penggeser atau rumusnya belum lengkap.';
        const values: Record<string, number> = Object.fromEntries(
            (sliders as Slider[]).map((item) => [item.id, item.start]),
        );
        for (const item of results) values[item.id] = calculate(item.formula, values);
        const odd =
            results.find((item) => Number.isNaN(values[item.id]))?.formula ||
            verdicts.find(([test]) => test && Number.isNaN(calculate(test, values)))?.[0];
        return odd
            ? `Rumus ini belum bisa dihitung: ${odd}`
            : { kind, title, sliders: sliders as Slider[], results, verdicts };
    }
    const sliders: Slider[] = [];
    let at = 0;
    for (; at < lines.length; at++) {
        const found = slider(lines[at]);
        if (found) sliders.push(found);
        else if (lines[at].trim()) break;
    }
    const code = lines.slice(at).join('\n').trim();
    return code ? { kind: 'coba', title, sliders, code } : 'Kodenya masih kosong.';
}

function question(kind: string, code: boolean, ask: string, lines: string[]): Question | string {
    const marked: Record<'+' | '-' | '*' | '=' | '?' | '@', string[]> = {
        '+': [],
        '-': [],
        '*': [],
        '=': [],
        '?': [],
        '@': [],
    };
    const either: { text: string; right: boolean }[] = [],
        steps: string[] = [],
        pairs: [string, string][] = [],
        body: string[] = [];
    let fenced = false;
    for (const line of lines) {
        if (line.trimStart().startsWith('```')) fenced = !fenced;
        const mark = !fenced && /^([+\-*=?@])(?: (.*))?$/.exec(line);
        const step = !fenced && kind === 'urutkan' && /^\d+[.)] (.*)$/.exec(line);
        const two = !fenced && kind === 'jodohkan' && pair(line);
        if (mark) {
            const text = (mark[2] || '').trimEnd();
            marked[mark[1] as '+'].push(text);
            if (mark[1] === '+' || mark[1] === '-') either.push({ text, right: mark[1] === '+' });
        } else if (step) steps.push(step[1]);
        else if (two) pairs.push(two);
        else body.push(line);
    }
    const base: Ask = {
        ask,
        code,
        body: body.join('\n').trim(),
        hint: marked['?'].join(' '),
        why: marked['='].join('\n'),
    };
    const right = marked['+'].length;
    if (!ask) return 'Pertanyaannya belum ditulis.';
    switch (kind) {
        case 'pilih':
            return either.length > 1 && right
                ? { ...base, kind, options: either, many: right > 1 }
                : 'Butuh paling sedikit dua pilihan, dan satu yang benar (+).';
        case 'benar':
            return either.length
                ? {
                      ...base,
                      kind: 'kelompokkan',
                      groups: ['Benar', 'Salah'],
                      items: either.map((item) => ({ text: item.text, group: item.right ? 0 : 1 })),
                  }
                : 'Tulis pernyataannya dengan + (benar) atau - (salah).';
        case 'kelompokkan': {
            const groups = marked['*'].map((line) => {
                const at = line.indexOf(':');
                return [line.slice(0, at).trim(), pipes(line.slice(at + 1)).filter(Boolean)] as const;
            });
            return groups.length > 1 && groups.every(([name, items]) => name && items.length)
                ? {
                      ...base,
                      kind,
                      groups: groups.map((group) => group[0]),
                      items: groups.flatMap(([, items], group) => items.map((text) => ({ text, group }))),
                  }
                : 'Tulis paling sedikit dua kelompok: * Nama: isi | isi.';
        }
        case 'urutkan':
            return steps.length > 2
                ? { ...base, kind, items: steps }
                : 'Tulis paling sedikit tiga langkah bernomor, dalam urutan yang benar.';
        case 'jodohkan':
            return pairs.length > 1 ? { ...base, kind, pairs } : 'Tulis paling sedikit dua pasangan: kiri => kanan.';
        case 'lengkapi': {
            const answers = [...base.body.matchAll(/\[\[(.+?)\]\]/g)].map((found) => found[1]);
            return answers.length
                ? { ...base, kind, body: '', text: base.body, answers, extra: marked['-'] }
                : 'Tandai bagian yang dikosongkan dengan [[jawaban]].';
        }
        case 'ketik':
            return right ? { ...base, kind, accepted: marked['+'] } : 'Tulis jawaban yang diterima dengan +.';
        case 'geser': {
            const [between, answer, near, unit = ''] = pipes(marked['@'][0] || '');
            const found = range.exec(between || '');
            return found && answer && !Number.isNaN(Number(answer))
                ? {
                      ...base,
                      kind,
                      min: Number(found[1]),
                      max: Number(found[2]),
                      step: Number(found[3] || 1),
                      answer: Number(answer),
                      near: Number(near) || 0,
                      unit,
                  }
                : 'Tulis rentangnya: @ 0..100 / 5 | jawaban | toleransi | satuan.';
        }
        case 'tunjuk':
            return either.length > 1 && right === 1
                ? { ...base, kind, lines: either }
                : 'Tandai tepat satu baris dengan +, sisanya -.';
        case 'tulis':
            return { ...base, kind, checks: marked['-'] };
    }
    return `Jenis “${kind}” belum dikenal.`;
}

const widgets = ['gambar', 'banding', 'kartu', 'grafik', 'hitung', 'coba'];

export function parseLesson(content: string): Part[] {
    const parts: Part[] = [];
    let blocks: Block[] = [],
        text: string[] = [],
        fenced = false;
    const closeText = () => {
        if (text.some((line) => line.trim())) blocks.push({ text: text.join('\n').trim() });
        text = [];
    };
    const closePart = () => {
        closeText();
        if (blocks.length) parts.push({ blocks });
        blocks = [];
    };
    const lines = content.replace(/\r\n?/g, '\n').split('\n');
    for (let at = 0; at < lines.length; at++) {
        const line = lines[at];
        if (line.trimStart().startsWith('```')) fenced = !fenced;
        const start = !fenced && /^:::([a-z]+?)(-kode)?(?:\s+(.*))?$/.exec(line.trim());
        if (start) {
            const inside: string[] = [];
            while (++at < lines.length && lines[at].trim() !== ':::') inside.push(lines[at]);
            const [, kind, code, title = ''] = start;
            if (widgets.includes(kind)) {
                const made = widget(kind, title.trim(), inside);
                closeText();
                if (typeof made === 'string') {
                    closePart();
                    parts.push({ blocks: [], problem: made });
                } else blocks.push({ widget: made });
            } else {
                const made = question(kind, !!code, title.trim(), inside);
                closePart();
                parts.push(typeof made === 'string' ? { blocks: [], problem: made } : { blocks: [], question: made });
            }
        } else if (!fenced && /^---+$/.test(line.trim())) closePart();
        else text.push(line);
    }
    closePart();
    return parts;
}

// A small calculator for the formulas in :::hitung. It knows numbers, the sliders and a few functions, and nothing else.
const functions: Record<string, (...values: number[]) => number> = {
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    min: Math.min,
    max: Math.max,
    sqrt: Math.sqrt,
    abs: Math.abs,
    exp: Math.exp,
    log: Math.log,
};
const order: Record<string, [number, (a: number, b: number) => number]> = {
    or: [1, (a, b) => +(!!a || !!b)],
    and: [2, (a, b) => +(!!a && !!b)],
    '<': [3, (a, b) => +(a < b)],
    '>': [3, (a, b) => +(a > b)],
    '<=': [3, (a, b) => +(a <= b)],
    '>=': [3, (a, b) => +(a >= b)],
    '==': [3, (a, b) => +(a === b)],
    '+': [4, (a, b) => a + b],
    '-': [4, (a, b) => a - b],
    '*': [5, (a, b) => a * b],
    '/': [5, (a, b) => a / b],
    '^': [6, (a, b) => a ** b],
};
export function calculate(formula: string, values: Record<string, number>): number {
    const tokens = formula.match(/\d+(?:\.\d+)?|[a-z]\w*|<=|>=|==|[-+*/^()<>,]/g) || [];
    let at = 0;
    const one = (): number => {
        const token = tokens[at++];
        if (token === '-') return -one();
        if (token === '(') {
            const inside = many(0);
            at++;
            return inside;
        }
        if (tokens[at] === '(' && functions[token]) {
            const list: number[] = [];
            do {
                at++;
                list.push(many(0));
            } while (tokens[at] === ',');
            at++;
            return functions[token](...list);
        }
        return token in values ? values[token] : Number(token);
    };
    const many = (level: number): number => {
        let left = one();
        for (let next = order[tokens[at]]; next && next[0] > level; next = order[tokens[at]]) {
            at++;
            left = next[1](left, many(next[0]));
        }
        return left;
    };
    const result = many(0);
    // Something that was not understood must not pass for an answer.
    return at === tokens.length && tokens.join('') === formula.replace(/\s/g, '') ? result : NaN;
}

// The same question always shows the same order, but never the right one.
export function shuffled<T>(items: T[], seed: string): T[] {
    let state = Array.from(seed).reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
    const list = [...items];
    for (let at = list.length - 1; at > 0; at--) {
        state = (state * 1664525 + 1013904223) >>> 0;
        const other = Math.floor((state / 2 ** 32) * (at + 1));
        [list[at], list[other]] = [list[other], list[at]];
    }
    if (list.length > 1 && list.every((item, at) => item === items[at])) list.push(list.shift()!);
    return list;
}

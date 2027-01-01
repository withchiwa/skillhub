import { shuffled, type Question } from './lesson';

// What someone filled in. Its shape depends on the question: places in a list, or a text.
export type Given = (number | null)[] | string;
export interface Answer {
    given: Given;
    state: 'open' | 'right' | 'wrong' | 'shown';
}

const same = (text: string) =>
    text
        .toLowerCase()
        .replace(/[“”‘’`']/g, '"')
        .replace(/\s+/g, '')
        .replace(/[.;]+$/, '');
const count = (total: number) => Array.from({ length: total }, (_, at) => at);

export function blank(question: Question): Given {
    switch (question.kind) {
        case 'pilih':
        case 'tunjuk':
            return [];
        case 'kelompokkan':
            return question.items.map(() => null);
        case 'jodohkan':
            return question.pairs.map(() => null);
        case 'lengkapi':
            return question.answers.map(() => null);
        case 'urutkan':
            return shuffled(count(question.items.length), question.ask);
        case 'geser':
            return [null];
        default:
            return '';
    }
}

export function solution(question: Question): Given {
    switch (question.kind) {
        case 'pilih':
            return question.options.flatMap((option, at) => (option.right ? [at] : []));
        case 'tunjuk':
            return [question.lines.findIndex((line) => line.right)];
        case 'kelompokkan':
            return question.items.map((item) => item.group);
        case 'jodohkan':
            return count(question.pairs.length);
        case 'lengkapi':
            return count(question.answers.length);
        case 'urutkan':
            return count(question.items.length);
        case 'geser':
            return [question.answer];
        case 'ketik':
            return question.accepted[0];
        case 'tulis':
            return '';
    }
}

export const answered = (question: Question, given: Given) =>
    typeof given === 'string'
        ? given.trim().length > (question.kind === 'tulis' ? 9 : 0)
        : given.length > 0 && !given.includes(null);

// The chips of a fill-in question: the right words first, then the ones that do not belong.
export const chips = (question: Extract<Question, { kind: 'lengkapi' }>) => [...question.answers, ...question.extra];

// Which of the filled-in places are right. For a choice, the places are the options themselves.
export function marks(question: Question, given: Given): boolean[] {
    if (typeof given === 'string')
        return [question.kind !== 'ketik' || question.accepted.some((text) => same(text) === same(given))];
    switch (question.kind) {
        case 'pilih':
            return question.options.map((option, at) => option.right === given.includes(at));
        case 'tunjuk':
            return [question.lines[given[0]!]?.right];
        case 'kelompokkan':
            return question.items.map((item, at) => item.group === given[at]);
        case 'geser':
            return [given[0] !== null && Math.abs(given[0] - question.answer) <= question.near + 1e-9];
        // Two equal lines or words may trade places.
        case 'urutkan':
            return given.map((item, at) => question.items[item!] === question.items[at]);
        case 'jodohkan':
            return given.map((item, at) => item !== null && question.pairs[item][1] === question.pairs[at][1]);
        case 'lengkapi':
            return given.map((item, at) => item !== null && chips(question)[item] === question.answers[at]);
    }
    return [];
}

// Another try keeps what was already right.
export function again(question: Question, given: Given): Given {
    if (typeof given === 'string' || question.kind === 'urutkan' || question.kind === 'geser') return given;
    if (question.kind === 'pilih') return question.many ? given.filter((at) => question.options[at!].right) : [];
    if (question.kind === 'tunjuk') return [];
    const good = marks(question, given);
    return given.map((item, at) => (good[at] ? item : null));
}

// Unfinished lessons keep their place and answers on this device.
interface Kept {
    part: number;
    answers: Record<string, Answer>;
    at: number;
}
const shelf = (user: string) => 'skillhub:belajar:' + user;
function read(user: string): Record<string, Kept> {
    try {
        return JSON.parse(localStorage.getItem(shelf(user)) || '{}') || {};
    } catch {
        return {};
    }
}
export const keptLesson = (user: string, lesson: string): Kept | undefined => read(user)[lesson];
export function keepLesson(user: string, lesson: string, kept: Omit<Kept, 'at'> | null) {
    const all = read(user);
    if (kept) all[lesson] = { ...kept, at: Date.now() };
    else delete all[lesson];
    const recent = Object.entries(all)
        .sort((a, b) => b[1].at - a[1].at)
        .slice(0, 12);
    try {
        localStorage.setItem(shelf(user), JSON.stringify(Object.fromEntries(recent)));
    } catch {
        /* A full or closed storage only means starting at the first screen. */
    }
}

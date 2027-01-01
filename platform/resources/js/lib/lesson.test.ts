import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { again, answered, blank, marks, solution } from './answers';
import { calculate, parseLesson } from './lesson';

const courses = 'database/courses';
const drawings = 'public/images/materi';
const drawn = new Set(
    readdirSync(drawings).flatMap((file) =>
        [...readFileSync(`${drawings}/${file}`, 'utf8').matchAll(/<symbol id="([^"]+)"/g)].map(
            ([, id]) => file.replace('.svg', '/') + id,
        ),
    ),
);

function lessonsOf(file: string) {
    const [, ...rest] = readFileSync(`${courses}/${file}`, 'utf8').split(/^=== /m);
    return rest.map((text) => {
        const end = text.indexOf('\n');
        const [, title, minutes] = /^(.+) \| (\d+)$/.exec(text.slice(0, end)) ?? [];
        return { title, minutes: Number(minutes), content: text.slice(end + 1).trim() };
    });
}

describe('a formula', () => {
    it('follows the usual order', () => {
        expect(calculate('2 + 3 * 4', {})).toBe(14);
        expect(calculate('(harga - modal) * 2 / 4', { harga: 10, modal: 4 })).toBe(3);
        expect(calculate('10 - 4 - 3', {})).toBe(3);
        expect(calculate('2 ^ 3 + max(1, x)', { x: 5 })).toBe(13);
        expect(calculate('-x + 1 > 0', { x: 2 })).toBe(0);
        expect(calculate('x > 45 and y < 3', { x: 60, y: 7 })).toBe(0);
        expect(calculate('x > 45 and y < 3 or y == 7', { x: 60, y: 7 })).toBe(1);
    });

    it('says so when it cannot be read', () => {
        expect(calculate('x && y', { x: 1, y: 1 })).toBeNaN();
        expect(calculate('x + tidakada', { x: 1 })).toBeNaN();
        expect(parseLesson(':::hitung\nx | X | 1..9 | 3\n= y | Y | x ** 2\n:::')[0].problem).toMatch(
            /belum bisa dihitung/,
        );
    });
});

describe('a lesson', () => {
    it('is split into screens, and reports a broken block', () => {
        expect(parseLesson('Satu\n---\nDua')).toHaveLength(2);
        expect(parseLesson(':::pilih Tanpa jawaban benar\n- a\n- b\n:::')[0].problem).toBeTruthy();
    });

    it('keeps what was right for a second try', () => {
        const question = parseLesson(':::benar Coba\n+ a\n- b\n:::')[0].question!;
        expect(marks(question, [0, 0])).toEqual([true, false]);
        expect(again(question, [0, 0])).toEqual([0, null]);
    });
});

// Everything in these classes can be drawn, calculated, and solved...
describe.each(readdirSync(courses).filter((file) => file.endsWith('.md')))('%s', (file) => {
    const lessons = lessonsOf(file);

    it('has lessons with titles of their own', () => {
        expect(lessons.length).toBeGreaterThan(0);
        expect(new Set(lessons.map((lesson) => lesson.title)).size).toBe(lessons.length);
    });

    it.each(lessons)('$title', ({ title, minutes, content }) => {
        expect(title).toBeTruthy();
        expect(minutes).toBeGreaterThan(0);
        expect(minutes).toBeLessThanOrEqual(480);
        expect(content.length).toBeGreaterThanOrEqual(20);
        expect(content.length).toBeLessThanOrEqual(30000);

        const asked = new Set<string>();
        for (const { problem, blocks, question } of parseLesson(content)) {
            expect(problem).toBeUndefined();

            for (const block of blocks) {
                if ('text' in block) {
                    expect(block.text, 'a block is not closed').not.toContain(':::');
                    expect(block.text.split('```').length % 2, 'code is not closed').toBe(1);
                    continue;
                }
                const { widget } = block;
                const names = widget.kind === 'gambar' ? [widget.name] : widget.kind === 'banding' ? widget.names : [];
                for (const name of names) expect(drawn).toContain(name);

                const sliders = 'sliders' in widget ? widget.sliders : [];
                for (const { start, min, max } of sliders) expect(start >= min && start <= max).toBe(true);
                if (widget.kind !== 'hitung') continue;
                const values = Object.fromEntries(sliders.map((slider) => [slider.id, slider.start]));
                for (const { id, formula } of widget.results) {
                    values[id] = calculate(formula, values);
                    expect(values[id], formula).not.toBeNaN();
                }
                for (const [formula] of widget.verdicts) {
                    if (formula) expect(calculate(formula, values), formula).not.toBeNaN();
                }
            }

            if (!question) continue;
            expect(asked, 'asked twice').not.toContain(question.ask);
            asked.add(question.ask);
            if (question.kind === 'tulis') continue;
            expect(question.why, question.ask).toBeTruthy();
            const empty = blank(question);
            if (question.kind !== 'urutkan') expect(answered(question, empty), question.ask).toBeFalsy();
            expect(marks(question, empty).every(Boolean), `${question.ask} starts out solved`).toBe(false);
            expect(marks(question, solution(question)).every(Boolean), `${question.ask} has no solution`).toBe(true);
        }
    });
});

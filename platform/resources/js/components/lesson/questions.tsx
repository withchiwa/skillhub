import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Check, X } from '../icons';
import { Code, inline, LessonContent } from '../features/lesson-content';
import { chips, marks, type Answer, type Given } from '../../lib/answers';
import { shuffled, type Question } from '../../lib/lesson';
import { Slide, withUnit } from './widgets';

type Of<K extends Question['kind']> = Extract<Question, { kind: K }>;
interface Play<K extends Question['kind']> {
    question: Of<K>;
    given: (number | null)[];
    good: boolean[] | null;
    onChange: (given: Given) => void;
}

// What to do, in as few words as possible.
export const cues: Record<string, string> = {
    pilih: 'Pilih satu',
    kelompokkan: 'Taruh di tempatnya',
    urutkan: 'Geser sampai urut',
    jodohkan: 'Pasangkan',
    lengkapi: 'Isi yang kosong',
    ketik: 'Tulis jawabannya',
    geser: 'Geser ke tebakanmu',
    tunjuk: 'Ketuk barisnya',
    tulis: 'Tulis versimu',
};
const cue = (question: Question) =>
    question.kind === 'pilih' && question.many
        ? 'Pilih semua yang benar'
        : question.kind === 'kelompokkan' && question.groups[0] === 'Benar'
          ? 'Benar atau salah'
          : cues[question.kind];

const state = (good: boolean | undefined) => (good === undefined ? undefined : good ? 'right' : 'wrong');
const Mark = ({ good }: { good?: boolean }) =>
    good === undefined ? null : good ? (
        <Check className="mark" size={20} strokeWidth={3.2} aria-label="Benar" />
    ) : (
        <X className="mark" size={20} strokeWidth={3.2} aria-label="Belum tepat" />
    );
// A question about code is shown as code already, so the marks that some of them have around a line are left out.
const Line = ({ code, children }: { code: boolean; children: string }) =>
    code ? <code>{children.replace(/^`([^`]*)`$/, '$1')}</code> : <>{inline(children)}</>;

function Pick({ question, given, good, onChange }: Play<'pilih'>) {
    const seen = shuffled(
        question.options.map((_, at) => at),
        question.ask,
    );
    const press = (at: number) =>
        onChange(question.many ? (given.includes(at) ? given.filter((item) => item !== at) : [...given, at]) : [at]);
    return (
        <div className="picks" role="group" aria-label="Pilihan">
            {seen.map((at) => {
                const on = given.includes(at);
                // Of the options left alone, only a missed right one deserves a mark.
                const result = good && (on || (question.many && !good[at])) ? on && good[at] : undefined;
                return (
                    <button
                        type="button"
                        key={at}
                        className="choice"
                        aria-pressed={on}
                        data-state={state(result)}
                        data-many={question.many || undefined}
                        disabled={!!good}
                        onClick={() => press(at)}
                    >
                        <i aria-hidden>{on && <Check size={16} strokeWidth={3.6} />}</i>
                        <span>{inline(question.options[at].text)}</span>
                        <Mark good={result} />
                    </button>
                );
            })}
        </div>
    );
}

// One card at a time. Everything already placed waits below and can be picked up again.
function Sort({ question, given, good, onChange }: Play<'kelompokkan'>) {
    const seen = shuffled(
        question.items.map((_, at) => at),
        question.ask,
    );
    const now = seen.find((at) => given[at] === null);
    const put = (at: number, group: number | null) => onChange(given.map((item, i) => (i === at ? group : item)));
    return (
        <div className="sort">
            <div className="step" data-open={now !== undefined} inert={now === undefined}>
                <div>
                    <div className="sort-stage" data-left={Math.min(given.filter((item) => item === null).length, 3)}>
                        <p key={now ?? 'none'} aria-live="polite">
                            {now !== undefined && inline(question.items[now].text)}
                        </p>
                    </div>
                    <div className="sort-groups">
                        {question.groups.map((name, group) => (
                            <button
                                type="button"
                                key={name}
                                className="btn"
                                data-tone={group % 5}
                                onClick={() => now !== undefined && put(now, group)}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <ul>
                {seen
                    .filter((at) => given[at] !== null)
                    .map((at) => (
                        <li key={at}>
                            <button
                                type="button"
                                className="choice"
                                data-state={state(good?.[at])}
                                disabled={!!good}
                                onClick={() => put(at, null)}
                                title="Ambil lagi"
                            >
                                <span>{inline(question.items[at].text)}</span>
                                <b data-tone={given[at]! % 5}>{question.groups[given[at]!]}</b>
                                <Mark good={good?.[at]} />
                            </button>
                        </li>
                    ))}
            </ul>
        </div>
    );
}

// Rows follow the finger, and the others make room.
function Order({ question, given, good, onChange }: Play<'urutkan'>) {
    const list = useRef<HTMLOListElement>(null);
    const [drag, setDrag] = useState<{
        from: number;
        to: number;
        by: number;
        start: number;
        tops: number[];
        size: number;
    } | null>(null);
    const moved = (from: number, to: number) => {
        const next = [...given];
        next.splice(to, 0, ...next.splice(from, 1));
        return next;
    };
    const rows = () => [...list.current!.children] as HTMLElement[];
    function down(event: PointerEvent<HTMLLIElement>, from: number) {
        if (good || event.button) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const boxes = rows().map((row) => row.getBoundingClientRect());
        setDrag({
            from,
            to: from,
            by: 0,
            start: event.clientY,
            tops: boxes.map((box) => box.top + box.height / 2),
            size: boxes[from].height + 10,
        });
    }
    function move(event: PointerEvent) {
        if (!drag) return;
        const by = event.clientY - drag.start,
            center = drag.tops[drag.from] + by;
        const to = drag.tops.filter(
            (top, at) => at !== drag.from && (at < drag.from ? top < center : top <= center),
        ).length;
        setDrag({ ...drag, by, to });
    }
    function drop() {
        if (!drag) return;
        const row = rows()[drag.from],
            before = row.getBoundingClientRect().top;
        setDrag(null);
        if (drag.to !== drag.from) onChange(moved(drag.from, drag.to));
        requestAnimationFrame(() => {
            const off = before - row.getBoundingClientRect().top;
            if (off && !matchMedia('(prefers-reduced-motion:reduce)').matches)
                row.animate([{ transform: `translateY(${off}px)` }, { transform: 'none' }], {
                    duration: 220,
                    easing: 'cubic-bezier(.22,.8,.3,1)',
                });
        });
    }
    function key(event: KeyboardEvent, at: number) {
        const to = at + (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0);
        if (to === at || good) return;
        event.preventDefault();
        if (to >= 0 && to < given.length) onChange(moved(at, to));
    }
    const shift = (at: number) =>
        !drag
            ? 0
            : at === drag.from
              ? drag.by
              : at > drag.from && at <= drag.to
                ? -drag.size
                : at < drag.from && at >= drag.to
                  ? drag.size
                  : 0;
    return (
        <ol className="order" ref={list} data-dragging={!!drag || undefined}>
            {given.map((item, at) => (
                <li
                    key={item}
                    className="choice"
                    data-state={state(good?.[at])}
                    data-held={drag?.from === at || undefined}
                    style={{ transform: drag ? `translateY(${shift(at)}px)` : undefined }}
                    onPointerDown={(event) => down(event, at)}
                    onPointerMove={move}
                    onPointerUp={drop}
                    onPointerCancel={drop}
                >
                    <span>
                        <Line code={question.code}>{question.items[item!]}</Line>
                    </span>
                    <Mark good={good?.[at]} />
                    {!good && (
                        <button
                            type="button"
                            aria-label={`Pindahkan “${question.items[item!]}”, sekarang nomor ${at + 1}. Pakai panah atas atau bawah.`}
                            onKeyDown={(event) => key(event, at)}
                        >
                            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden>
                                <circle cx="6" cy="3.5" r="1.7" />
                                <circle cx="12" cy="3.5" r="1.7" />
                                <circle cx="6" cy="9" r="1.7" />
                                <circle cx="12" cy="9" r="1.7" />
                                <circle cx="6" cy="14.5" r="1.7" />
                                <circle cx="12" cy="14.5" r="1.7" />
                            </svg>
                        </button>
                    )}
                </li>
            ))}
        </ol>
    );
}

// Tap one on each side. A pair shares a colour and a number.
function Match({ question, given, good, onChange }: Play<'jodohkan'>) {
    const rights = shuffled(
        question.pairs.map((_, at) => at),
        question.ask,
    );
    const [held, setHeld] = useState<{ side: 0 | 1; at: number } | null>(null);
    function press(side: 0 | 1, at: number) {
        if (held && held.side !== side) {
            const left = side ? held.at : at,
                right = side ? at : held.at;
            onChange(given.map((item, i) => (i === left ? right : item === right ? null : item)));
            return setHeld(null);
        }
        setHeld(held?.at === at && held.side === side ? null : { side, at });
    }
    const cell = (side: 0 | 1, at: number) => {
        const left = side ? given.indexOf(at) : at;
        const tied = left >= 0 && given[left] !== null;
        return (
            <button
                type="button"
                key={at}
                className="choice"
                aria-pressed={held?.side === side && held.at === at}
                data-tone={tied ? left % 5 : undefined}
                data-state={tied ? state(good?.[left]) : undefined}
                disabled={!!good}
                onClick={() => press(side, at)}
            >
                <span>{inline(question.pairs[at][side])}</span>
                {tied && <b aria-label={`Pasangan ${left + 1}`}>{left + 1}</b>}
            </button>
        );
    };
    return (
        <div className="match">
            <div role="group" aria-label="Kiri">
                {question.pairs.map((_, at) => cell(0, at))}
            </div>
            <div role="group" aria-label="Kanan">
                {rights.map((at) => cell(1, at))}
            </div>
        </div>
    );
}

function Fill({ question, given, good, onChange }: Play<'lengkapi'>) {
    const bank = chips(question);
    const seen = shuffled(
        bank.map((_, at) => at),
        question.ask,
    );
    const put = (chip: number) => {
        const at = given.indexOf(null);
        if (at >= 0) onChange(given.map((item, i) => (i === at ? chip : item)));
    };
    let place = -1;
    const pieces = question.text.split(/\[\[.+?\]\]/);
    const body: ReactNode[] = pieces.flatMap((piece, i) => {
        const text = question.code ? piece : inline(piece);
        if (i === pieces.length - 1) return [<span key={'t' + i}>{text}</span>];
        const at = ++place,
            chip = given[at];
        return [
            <span key={'t' + i}>{text}</span>,
            <button
                type="button"
                key={'b' + i}
                className="gap"
                data-full={chip !== null || undefined}
                data-state={state(good?.[at])}
                disabled={!!good || chip === null}
                aria-label={chip === null ? `Bagian kosong ${at + 1}` : `${bank[chip]}, ketuk untuk melepas`}
                onClick={() => onChange(given.map((item, j) => (j === at ? null : item)))}
            >
                {chip === null ? '\u00a0' : bank[chip]}
            </button>,
        ];
    });
    return (
        <div className="fill">
            <div className={question.code ? 'fill-text fill-code' : 'fill-text'}>{body}</div>
            <div className="bank" role="group" aria-label="Pilihan kata">
                {seen.map((chip) => (
                    <button
                        type="button"
                        key={chip}
                        className="pill"
                        data-code={question.code || undefined}
                        disabled={!!good || given.includes(chip)}
                        onClick={() => put(chip)}
                    >
                        {bank[chip]}
                    </button>
                ))}
            </div>
        </div>
    );
}

function Guess({ question, given, good, onChange }: Play<'geser'>) {
    const value =
        given[0] ?? question.min + Math.round((question.max - question.min) / 2 / question.step) * question.step;
    const spot = (at: number) => ({ '--spot': (at - question.min) / (question.max - question.min) }) as CSSProperties;
    return (
        <fieldset className="guess" disabled={!!good} data-state={state(good?.[0])}>
            <p>{given[0] === null ? '?' : withUnit(value, question.unit)}</p>
            <Slide
                label={<span className="sr-only">Tebakanmu</span>}
                value={value}
                shown={withUnit(value, question.unit)}
                min={question.min}
                max={question.max}
                step={question.step}
                onChange={(next) => onChange([next])}
            />
            <div className="guess-scale" aria-hidden>
                <span>{withUnit(question.min, question.unit)}</span>
                <span>{withUnit(question.max, question.unit)}</span>
                {good?.[0] && value !== question.answer && <b style={spot(question.answer)} />}
            </div>
        </fieldset>
    );
}

function Find({ question, given, good, onChange }: Play<'tunjuk'>) {
    return (
        <div className={question.code ? 'find find-code' : 'find'} role="group" aria-label="Baris">
            {question.lines.map((line, at) => {
                const on = given[0] === at;
                return (
                    <button
                        type="button"
                        key={at}
                        aria-pressed={on}
                        data-state={on ? state(good?.[0]) : undefined}
                        disabled={!!good}
                        onClick={() => onChange([at])}
                    >
                        <i aria-hidden>{at + 1}</i>
                        <span>
                            <Line code={question.code}>{line.text || ' '}</Line>
                        </span>
                        {on && <Mark good={good?.[0]} />}
                    </button>
                );
            })}
        </div>
    );
}

export function QuestionBoard({
    question,
    answer,
    onChange,
    onEnter,
}: {
    question: Question;
    answer: Answer;
    onChange: (given: Given) => void;
    onEnter?: () => void;
}) {
    const { given } = answer;
    const good = answer.state === 'open' ? null : marks(question, given);
    const list = Array.isArray(given) ? given : [];
    return (
        <section className="ask" data-kind={question.kind}>
            <p className="ask-cue">{cue(question)}</p>
            <h3>{inline(question.ask)}</h3>
            {question.body && <LessonContent content={question.body} />}
            {question.kind === 'pilih' ? (
                <Pick question={question} given={list} good={good} onChange={onChange} />
            ) : question.kind === 'kelompokkan' ? (
                <Sort question={question} given={list} good={good} onChange={onChange} />
            ) : question.kind === 'urutkan' ? (
                <Order question={question} given={list} good={good} onChange={onChange} />
            ) : question.kind === 'jodohkan' ? (
                <Match question={question} given={list} good={good} onChange={onChange} />
            ) : question.kind === 'lengkapi' ? (
                <Fill question={question} given={list} good={good} onChange={onChange} />
            ) : question.kind === 'geser' ? (
                <Guess question={question} given={list} good={good} onChange={onChange} />
            ) : question.kind === 'tunjuk' ? (
                <Find question={question} given={list} good={good} onChange={onChange} />
            ) : question.kind === 'ketik' ? (
                <div className="type-in" data-state={state(good?.[0])}>
                    <input
                        className="input"
                        aria-label="Jawabanmu"
                        value={String(given)}
                        readOnly={!!good}
                        autoComplete="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        placeholder="Jawabanmu"
                        onChange={(event) => onChange(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                                onEnter?.();
                            }
                        }}
                    />
                    <Mark good={good?.[0]} />
                </div>
            ) : (
                <div className="write">
                    <textarea
                        className="textarea"
                        aria-label="Tulisanmu"
                        value={String(given)}
                        readOnly={!!good}
                        rows={6}
                        placeholder="Tulis di sini…"
                        onChange={(event) => onChange(event.target.value)}
                    />
                    <div className="step" data-open={!!good && question.checks.length > 0} inert={!good}>
                        <div>
                            <p className="play-title">Sudah ada di tulisanmu?</p>
                            <ul className="checks">
                                {question.checks.map((item) => (
                                    <Tick key={item}>{item}</Tick>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

function Tick({ children }: { children: string }) {
    const [on, setOn] = useState(false);
    return (
        <li>
            <button type="button" className="choice" data-many aria-pressed={on} onClick={() => setOn(!on)}>
                <i aria-hidden>{on && <Check size={16} strokeWidth={3.6} />}</i>
                <span>{inline(children)}</span>
            </button>
        </li>
    );
}

const cheers = ['Benar!', 'Tepat!', 'Betul sekali!'];
// The cat says how it went, then why.
export function Verdict({ question, state: how }: { question: Question; state: Answer['state'] }) {
    const own = question.kind === 'tulis';
    const title = own
        ? 'Bandingkan dengan contoh ini'
        : how === 'right'
          ? cheers[question.ask.length % 3]
          : how === 'shown'
            ? 'Ini jawabannya'
            : 'Belum tepat';
    const text =
        how === 'wrong'
            ? question.hint ||
              (question.kind === 'ketik' ||
              question.kind === 'geser' ||
              (question.kind === 'pilih' && !question.many) ||
              question.kind === 'tunjuk'
                  ? 'Coba lihat sekali lagi.'
                  : 'Yang bertanda silang masih keliru. Sisanya sudah benar.')
            : question.why;
    return (
        <div className="verdict" role="status">
            <svg className="verdict-cat" viewBox="0 0 64 60" aria-hidden>
                <path d="M9 40 7 9Q7 3 13 7L24 15Q32 13 40 15L51 7Q57 3 57 9L55 40C54 62 10 62 9 40Z" fill="#1b1a19" />
                <path d="M12 19 12 10 20 16ZM52 19 52 10 44 16Z" fill="#ff8a67" />
                {how === 'wrong' ? (
                    <>
                        <ellipse cx="22" cy="33" rx="6.5" ry="7.5" fill="#fff" />
                        <ellipse cx="42" cy="33" rx="6.5" ry="7.5" fill="#fff" />
                        <circle cx="24" cy="30" r="3" fill="#1b1a19" />
                        <circle cx="44" cy="30" r="3" fill="#1b1a19" />
                        <path
                            d="M27 47Q32 43 37 47"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                        />
                    </>
                ) : (
                    <>
                        <path
                            d="M15 34Q21 25 27 34M37 34Q43 25 49 34"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="3.4"
                            strokeLinecap="round"
                        />
                        <path
                            d="M26 42Q32 51 38 42Z"
                            fill="#ff8a67"
                            stroke="#fff"
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                    </>
                )}
            </svg>
            <div>
                <strong>{title}</strong>
                {text && <LessonContent content={text} />}
            </div>
        </div>
    );
}
export { Code };

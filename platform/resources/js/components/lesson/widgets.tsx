import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeftRight, RotateCcw } from '../icons';
import { inline } from '../features/lesson-content';
import { calculate, type Slider, type Widget } from '../../lib/lesson';

const inWords = (value: number) =>
    value.toLocaleString('id-ID', { maximumFractionDigits: Math.abs(value) < 100 ? 2 : 0 });
export const withUnit = (value: number, unit: string) =>
    unit === 'Rp'
        ? (value < 0 ? '-Rp' : 'Rp') + inWords(Math.abs(value))
        : inWords(value) + (!unit || /^[%°x]/.test(unit) ? unit : '\u00a0' + unit);

// "ui/jarak" is one of our own drawings, in /images/materi/ui.svg. Anything else has to be a full https address.
function Drawing({ name, alt }: { name: string; alt: string }) {
    if (/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name))
        return (
            <svg viewBox="0 0 640 360" role="img" aria-label={alt}>
                <use href={`/images/materi/${name.replace('/', '.svg#')}`} />
            </svg>
        );
    return name.startsWith('https://') ? <img src={name} alt={alt} loading="lazy" /> : null;
}
const Caption = ({ children }: { children: string }) => (children ? <figcaption>{inline(children)}</figcaption> : null);

export function Slide({
    label,
    value,
    shown,
    min,
    max,
    step,
    onChange,
}: {
    label: ReactNode;
    value: number;
    shown: string;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}) {
    return (
        <label className="slide">
            <span>
                {label}
                <output>{shown}</output>
            </span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-valuetext={shown}
                style={{ '--fill': (value - min) / (max - min) } as CSSProperties}
                onChange={(event) => onChange(Number(event.target.value))}
            />
        </label>
    );
}
const Slides = ({
    sliders,
    values,
    onChange,
}: {
    sliders: Slider[];
    values: Record<string, number>;
    onChange: (id: string, value: number) => void;
}) => (
    <div className="slides">
        {sliders.map((item) => (
            <Slide
                key={item.id}
                {...item}
                value={values[item.id]}
                shown={withUnit(values[item.id], item.unit)}
                onChange={(value) => onChange(item.id, value)}
            />
        ))}
    </div>
);
function useSlides(sliders: Slider[]) {
    const [values, setValues] = useState(() => Object.fromEntries(sliders.map((item) => [item.id, item.start])));
    return [values, (id: string, value: number) => setValues((known) => ({ ...known, [id]: value }))] as const;
}

function Compare({ names, labels, caption }: Extract<Widget, { kind: 'banding' }>) {
    const [at, setAt] = useState(50);
    return (
        <figure className="fig compare" style={{ '--at': at + '%' } as CSSProperties}>
            <div>
                <Drawing name={names[1]} alt={labels[1]} />
                <div className="compare-top">
                    <Drawing name={names[0]} alt={labels[0]} />
                </div>
                <b data-dim={at < 24 || undefined}>{labels[0]}</b>
                <b data-dim={at > 76 || undefined}>{labels[1]}</b>
                <i aria-hidden>
                    <ArrowLeftRight size={20} />
                </i>
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={at}
                    aria-label={`Geser antara ${labels[0]} dan ${labels[1]}`}
                    onChange={(event) => setAt(Number(event.target.value))}
                />
            </div>
            <Caption>{caption}</Caption>
        </figure>
    );
}

function FlipCard({ card: [front, back], at }: { card: [string, string]; at: number }) {
    const [open, setOpen] = useState(false);
    return (
        <button type="button" className="flip" data-tone={at % 5} aria-pressed={open} onClick={() => setOpen(!open)}>
            <span>
                <strong aria-hidden={open}>{inline(front)}</strong>
                <span aria-hidden={!open}>{inline(back)}</span>
            </span>
        </button>
    );
}

function Chart({ title, unit, bars }: Extract<Widget, { kind: 'grafik' }>) {
    const most = Math.max(...bars.map((bar) => bar.value));
    return (
        <figure className="play bars">
            <figcaption>{title}</figcaption>
            <ul data-key={bars.some((bar) => bar.key) || undefined}>
                {bars.map((bar) => (
                    <li key={bar.label} data-key={bar.key || undefined}>
                        <span>{bar.label}</span>
                        <i style={{ '--size': Math.max(bar.value / most, 0.006) } as CSSProperties} />
                        <b>{withUnit(bar.value, unit)}</b>
                    </li>
                ))}
            </ul>
        </figure>
    );
}

function Calculator({ title, sliders, results, verdicts }: Extract<Widget, { kind: 'hitung' }>) {
    const [values, change] = useSlides(sliders);
    const all: Record<string, number> = { ...values };
    for (const item of results) all[item.id] = calculate(item.formula, all);
    const verdict = verdicts.find(([test]) => !test || calculate(test, all));
    return (
        <div className="play calc" role="group" aria-label={title}>
            <p className="play-title">{title}</p>
            <Slides sliders={sliders} values={values} onChange={change} />
            {results.length > 0 && (
                <div className="calc-results" aria-live="polite">
                    {results.map((item) => (
                        <p key={item.id}>
                            <span>{item.label}</span>
                            <strong>{Number.isFinite(all[item.id]) ? withUnit(all[item.id], item.unit) : '–'}</strong>
                        </p>
                    ))}
                </div>
            )}
            {verdict && (
                <p className="calc-verdict" aria-live={results.length ? undefined : 'polite'}>
                    {inline(verdict[1])}
                </p>
            )}
        </div>
    );
}

const paper = `<!doctype html><style>@font-face{font-family:DM;src:url(/fonts/dm-sans-latin-wght-normal.woff2);font-weight:100 1000}*{box-sizing:border-box}html{overflow:hidden}body{margin:0;padding:20px;font:16px/1.6 DM,system-ui,sans-serif;color:#1b1a19}</style><body>`;

// The page inside has no scripts of its own. We only place the markup in it and move its variables.
function Sandbox({ title, sliders, code }: Extract<Widget, { kind: 'coba' }>) {
    const [values, change] = useSlides(sliders);
    const [text, setText] = useState(code);
    const [height, setHeight] = useState(160);
    const [ready, setReady] = useState(0);
    const frame = useRef<HTMLIFrameElement>(null);
    const id = useId();
    useEffect(() => {
        const page = frame.current?.contentDocument;
        if (!page?.body) return;
        const fit = () => setHeight(Math.min(Math.max(page.body.scrollHeight, 90), 460));
        page.body.innerHTML = text;
        const watch = new ResizeObserver(fit);
        watch.observe(page.body);
        fit();
        return () => watch.disconnect();
    }, [text, ready]);
    useEffect(() => {
        const root = frame.current?.contentDocument?.documentElement;
        for (const item of sliders) root?.style.setProperty('--' + item.id, values[item.id] + item.unit);
    }, [values, sliders, ready]);
    return (
        <div className="play sandbox" role="group" aria-label={title || 'Coba sendiri'}>
            {title && <p className="play-title">{title}</p>}
            <iframe
                ref={frame}
                title="Hasilnya"
                sandbox="allow-same-origin"
                srcDoc={paper}
                style={{ height }}
                onLoad={() => setReady((count) => count + 1)}
                tabIndex={-1}
            />
            {sliders.length ? (
                <Slides sliders={sliders} values={values} onChange={change} />
            ) : (
                <div className="sandbox-code">
                    <label htmlFor={id}>Ubah kodenya, hasilnya langsung ikut.</label>
                    {text !== code && (
                        <button type="button" onClick={() => setText(code)}>
                            <RotateCcw size={15} aria-hidden />
                            Kembalikan
                        </button>
                    )}
                    <textarea
                        id={id}
                        value={text}
                        spellCheck={false}
                        autoCapitalize="off"
                        autoCorrect="off"
                        rows={Math.min(Math.max(text.split('\n').length, 3), 16)}
                        onChange={(event) => setText(event.target.value)}
                    />
                </div>
            )}
        </div>
    );
}

export function LessonWidget({ widget }: { widget: Widget }) {
    switch (widget.kind) {
        case 'gambar':
            return (
                <figure className="fig">
                    <div>
                        <Drawing name={widget.name} alt={widget.alt} />
                    </div>
                    <Caption>{widget.caption}</Caption>
                </figure>
            );
        case 'banding':
            return <Compare {...widget} />;
        case 'kartu':
            return (
                <div className="flips" role="group" aria-label={widget.title || 'Kartu istilah'}>
                    {widget.title && <p className="play-title">{widget.title}</p>}
                    <div>
                        {widget.cards.map((card, at) => (
                            <FlipCard key={card[0]} card={card} at={at} />
                        ))}
                    </div>
                </div>
            );
        case 'grafik':
            return <Chart {...widget} />;
        case 'hitung':
            return <Calculator {...widget} />;
        case 'coba':
            return <Sandbox {...widget} />;
    }
}

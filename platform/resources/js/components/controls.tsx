import {
    useEffect,
    useEffectEvent,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentProps,
    type DragEvent,
    type KeyboardEvent,
    type ReactNode,
    type RefObject,
} from 'react';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, FileUp, X } from './icons';
import { Field, useField } from './form';
import { toLocalInput } from '../lib/format';

// A panel above everything else, dialogs included. It opens under its button, or over it near the bottom edge.
function Panel({
    anchor,
    onClose,
    className,
    children,
    ...props
}: { anchor: RefObject<HTMLElement | null>; onClose: () => void; className: string; children: ReactNode } & Omit<
    ComponentProps<'div'>,
    'className' | 'children'
>) {
    const ref = useRef<HTMLDivElement>(null);
    const close = useEffectEvent(onClose);
    useLayoutEffect(() => {
        const panel = ref.current;
        const button = anchor.current;
        if (!panel || !button) return;
        panel.showPopover?.();
        const place = () => {
            const box = button.getBoundingClientRect();
            const height = window.visualViewport?.height || window.innerHeight;
            const page = document.body.getBoundingClientRect();
            panel.style.minWidth = Math.min(box.width, page.width - 24) + 'px';
            const below = height - box.bottom - 18;
            const above = box.top - 18;
            const up = below < Math.min(panel.scrollHeight, 340) && above > below;
            panel.style.maxHeight = Math.max(up ? above : below, 160) + 'px';
            panel.style.left = Math.max(page.left + 12, Math.min(box.left, page.right - panel.offsetWidth - 12)) + 'px';
            panel.style.top =
                (up
                    ? Math.max(12, box.top - panel.offsetHeight - 7)
                    : Math.min(box.bottom + 7, height - panel.offsetHeight - 12)) + 'px';
        };
        place();
        const outside = (event: Event) => {
            if (event.target instanceof Node && !panel.contains(event.target) && !button.contains(event.target))
                close();
        };
        const scrolled = (event: Event) => {
            if (!(event.target instanceof Node && panel.contains(event.target))) place();
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        document.addEventListener('scroll', scrolled, true);
        window.addEventListener('resize', place);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('focusin', outside);
            document.removeEventListener('scroll', scrolled, true);
            window.removeEventListener('resize', place);
        };
    }, [anchor]);
    return (
        <div {...props} ref={ref} popover="manual" className={'panel ' + className}>
            {children}
        </div>
    );
}

export interface Option {
    value: string;
    label: string;
}

export function Select({
    name,
    value,
    defaultValue = '',
    options,
    onChange,
    label,
    placeholder = 'Pilih salah satu',
    required,
    disabled,
    className = '',
}: {
    name?: string;
    value?: string;
    defaultValue?: string;
    options: Option[];
    onChange?: (value: string) => void;
    label?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
}) {
    const field = useField();
    const own = useId();
    const id = field?.id || own;
    const [chosen, setChosen] = useState(defaultValue);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const button = useRef<HTMLButtonElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const typed = useRef({ text: '', at: 0 });
    const current = value ?? chosen;
    const picked = options.findIndex((option) => option.value === current);

    useLayoutEffect(() => {
        if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
    }, [open, active]);
    function show(index = picked) {
        setActive(Math.max(0, index));
        setOpen(true);
    }
    function choose(index: number) {
        setOpen(false);
        button.current?.focus();
        const next = options[index]?.value;
        if (next === undefined || next === current) return;
        setChosen(next);
        onChange?.(next);
    }
    function onKeyDown(event: KeyboardEvent) {
        const last = options.length - 1;
        const moves: Record<string, number> = {
            ArrowDown: Math.min(last, active + 1),
            ArrowUp: Math.max(0, active - 1),
            Home: 0,
            End: last,
        };
        if (event.key in moves) {
            event.preventDefault();
            if (open) setActive(moves[event.key]);
            else show();
        } else if (event.key === 'Enter' || (event.key === ' ' && !typed.current.text)) {
            event.preventDefault();
            if (open) choose(active);
            else show();
        } else if (event.key === 'Escape' && open) {
            event.preventDefault();
            setOpen(false);
        } else if (event.key === 'Tab') {
            setOpen(false);
        } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
            const recent = event.timeStamp - typed.current.at < 700 ? typed.current.text : '';
            typed.current = { text: recent + event.key.toLowerCase(), at: event.timeStamp };
            const found = options.findIndex((option) => option.label.toLowerCase().startsWith(typed.current.text));
            if (found >= 0) show(found);
        }
    }
    return (
        <div className={'pick ' + className}>
            <button
                ref={button}
                type="button"
                id={id}
                className="input pick-button"
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? id + '-list' : undefined}
                aria-activedescendant={open ? id + '-' + active : undefined}
                aria-label={label}
                aria-labelledby={label ? undefined : field?.labelledBy}
                aria-describedby={field?.describedBy}
                aria-invalid={field?.invalid || undefined}
                disabled={disabled}
                data-empty={picked < 0 || undefined}
                onKeyDown={onKeyDown}
                onClick={() => {
                    typed.current.text = '';
                    button.current?.focus();
                    if (open) setOpen(false);
                    else show();
                }}
            >
                <span>{options[picked]?.label || placeholder}</span>
                <ChevronDown size={18} aria-hidden />
            </button>
            {name && (
                <input
                    type="hidden"
                    name={name}
                    value={current}
                    data-required={required ? '' : undefined}
                    disabled={disabled}
                />
            )}
            {open && (
                <Panel
                    anchor={button}
                    onClose={() => setOpen(false)}
                    className="options"
                    onPointerDown={(event) => event.preventDefault()}
                >
                    <ul
                        ref={list}
                        id={id + '-list'}
                        role="listbox"
                        aria-label={label}
                        aria-labelledby={label ? undefined : field?.labelledBy}
                    >
                        {options.map((option, index) => (
                            <li
                                key={option.value}
                                id={id + '-' + index}
                                role="option"
                                aria-selected={index === picked}
                                data-active={index === active || undefined}
                                onPointerMove={() => {
                                    if (index !== active) setActive(index);
                                }}
                                onClick={() => choose(index)}
                            >
                                <span>{option.label}</span>
                                {index === picked && <Check size={18} strokeWidth={3} aria-hidden />}
                            </li>
                        ))}
                    </ul>
                </Panel>
            )}
        </div>
    );
}

// Dates are plain text, "2026-12-22" and "2026-12-22T09:00", always in WIB like the rest of the site.
const day = (date: string) => new Date(date.slice(0, 10) + 'T00:00:00Z');
const iso = (date: Date) => date.toISOString().slice(0, 10);
const shiftDay = (date: string, days: number) => {
    const next = day(date);
    next.setUTCDate(next.getUTCDate() + days);
    return iso(next);
};
const shiftMonth = (month: string, count: number) => {
    const next = day(month.slice(0, 7) + '-01');
    next.setUTCMonth(next.getUTCMonth() + count);
    return iso(next).slice(0, 7);
};
const words = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', ...options }).format(day(date));
const today = () => iso(new Date(Date.now() + 7 * 3600_000));
const halfHours = Array.from(
    { length: 48 },
    (_, index) => String(index >> 1).padStart(2, '0') + (index % 2 ? ':30' : ':00'),
);

function readTime(text: string) {
    const match = /^(\d{1,2})(?:[.:\s]?(\d{2}))?$/.exec(text.trim());
    if (!match || Number(match[1]) > 23 || Number(match[2] || 0) > 59) return '';
    return match[1].padStart(2, '0') + ':' + (match[2] || '00');
}

export function DateTimeField({
    name,
    value,
    defaultValue = '',
    onChange,
    after,
    late,
    from,
    required,
    clearable,
}: {
    name: string;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    after?: string;
    late?: string;
    from?: string;
    required?: boolean;
    clearable?: boolean;
}) {
    const field = useField();
    const own = useId();
    const id = field?.id || own;
    const [draft, setDraft] = useState(() => {
        const start = value ?? defaultValue;
        return { date: start.slice(0, 10), time: start.slice(11, 16), of: value };
    });
    // A new value from outside replaces what was being picked.
    if (draft.of !== value)
        setDraft({ date: value?.slice(0, 10) || draft.date, time: value?.slice(11, 16) || draft.time, of: value });
    const { date, time } = draft;
    const [open, setOpen] = useState(false);
    const [month, setMonth] = useState('');
    const [focus, setFocus] = useState('');
    const [text, setText] = useState('');
    const button = useRef<HTMLButtonElement>(null);
    const grid = useRef<HTMLDivElement>(null);
    const times = useRef<HTMLDivElement>(null);
    const moved = useRef(false);
    const complete = date && time ? `${date}T${time}` : '';
    const first = after?.slice(0, 10) || '';
    const start = shiftDay(month || today(), 0).slice(0, 7) + '-01';
    const offset = (day(start).getUTCDay() + 6) % 7;
    const length = new Date(Date.UTC(Number(start.slice(0, 4)), Number(start.slice(5, 7)), 0)).getUTCDate();
    const listed = (time && !halfHours.includes(time) ? [...halfHours, time].sort() : halfHours).filter(
        (item) => !after || !date || `${date}T${item}` > after,
    );

    useEffect(() => {
        if (!open || !moved.current) return;
        moved.current = false;
        grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    }, [open, focus]);
    useEffect(() => {
        if (!open || !times.current) return;
        const box = times.current;
        const near = [...box.querySelectorAll<HTMLElement>('button')].find(
            (item) => item.dataset.time! >= (time || '08:00'),
        );
        if (near) box.scrollTo({ left: near.offsetLeft - 8, top: near.offsetTop - 8, behavior: 'instant' });
        // Only when the list opens or belongs to another day.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, date]);

    function show() {
        const begin = date || from?.slice(0, 10) || (first > today() ? first : today());
        setMonth(begin.slice(0, 7));
        setFocus(begin);
        setText(time.replace(':', '.'));
        moved.current = true;
        setOpen(true);
    }
    function close() {
        setOpen(false);
    }
    function save(next: { date: string; time: string }) {
        setDraft({ ...draft, ...next });
        onChange?.(next.date && next.time ? `${next.date}T${next.time}` : '');
    }
    function pickTime(next: string) {
        save({ date, time: next });
        setText(next.replace(':', '.'));
        if (date) {
            close();
            button.current?.focus();
        }
    }
    function onDays(event: KeyboardEvent) {
        const steps: Record<string, string> = {
            ArrowLeft: shiftDay(focus, -1),
            ArrowRight: shiftDay(focus, 1),
            ArrowUp: shiftDay(focus, -7),
            ArrowDown: shiftDay(focus, 7),
        };
        const next = steps[event.key];
        if (!next) return;
        event.preventDefault();
        if (first && next < first) return;
        moved.current = true;
        setFocus(next);
        setMonth(next.slice(0, 7));
    }
    const days = Array.from({ length }, (_, index) => shiftDay(start, index));
    const stop = days.includes(focus) ? focus : days.find((item) => item >= first);
    return (
        <div className="pick">
            <button
                ref={button}
                type="button"
                id={id}
                className="input pick-button"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-labelledby={field ? `${field.labelledBy} ${id}` : undefined}
                aria-describedby={field?.describedBy}
                data-empty={!complete || undefined}
                data-invalid={field?.invalid || undefined}
                onClick={() => {
                    if (open) close();
                    else show();
                }}
            >
                <span>
                    {date
                        ? words(date, {
                              weekday: 'short',
                              day: 'numeric',
                              month: 'short',
                              year: date.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric',
                          }) + (time ? ', ' + time.replace(':', '.') : ', pilih jam')
                        : 'Pilih tanggal dan jam'}
                </span>
                <CalendarDays size={18} aria-hidden />
            </button>
            <input
                type="hidden"
                name={name}
                value={complete}
                data-required={
                    required ? (date ? 'Jamnya belum dipilih.' : 'Tanggal dan jamnya belum dipilih.') : undefined
                }
                data-after={after}
                data-late={late}
            />
            {open && (
                <Panel
                    anchor={button}
                    onClose={close}
                    className="when"
                    role="dialog"
                    aria-label="Pilih tanggal dan jam"
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                            event.preventDefault();
                            close();
                            button.current?.focus();
                        }
                    }}
                >
                    <div className="when-month">
                        <button
                            type="button"
                            className="icon-button"
                            aria-label="Bulan sebelumnya"
                            disabled={!!first && start.slice(0, 7) <= first.slice(0, 7)}
                            onClick={() => setMonth(shiftMonth(start, -1))}
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <strong aria-live="polite">{words(start, { month: 'long', year: 'numeric' })}</strong>
                        <button
                            type="button"
                            className="icon-button"
                            aria-label="Bulan berikutnya"
                            onClick={() => setMonth(shiftMonth(start, 1))}
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                    <div className="when-days" ref={grid} onKeyDown={onDays}>
                        {['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].map((item) => (
                            <span key={item} aria-hidden>
                                {item}
                            </span>
                        ))}
                        {days.map((item, index) => (
                            <button
                                key={item}
                                type="button"
                                style={index ? undefined : { gridColumnStart: offset + 1 }}
                                tabIndex={item === stop ? 0 : -1}
                                disabled={!!first && item < first}
                                aria-label={words(item, { weekday: 'long', day: 'numeric', month: 'long' })}
                                aria-pressed={item === date}
                                data-today={item === today() || undefined}
                                onClick={() => {
                                    setFocus(item);
                                    save({ date: item, time: time && after && `${item}T${time}` <= after ? '' : time });
                                }}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>
                    <div className="when-time">
                        <label>
                            Jam
                            <input
                                className="input"
                                inputMode="numeric"
                                maxLength={5}
                                placeholder="09.00"
                                value={text}
                                onChange={(event) => {
                                    setText(event.target.value);
                                    const next = readTime(event.target.value);
                                    if (next && event.target.value.trim().length > 3) save({ date, time: next });
                                }}
                                onBlur={() => {
                                    const next = readTime(text);
                                    if (next) {
                                        save({ date, time: next });
                                        setText(next.replace(':', '.'));
                                    } else setText(time.replace(':', '.'));
                                }}
                                onKeyDown={(event) => {
                                    if (event.key !== 'Enter') return;
                                    event.preventDefault();
                                    const next = readTime(text);
                                    if (next) pickTime(next);
                                }}
                            />
                        </label>
                        <div className="when-list" ref={times}>
                            {listed.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    data-time={item}
                                    aria-pressed={item === time}
                                    onClick={() => pickTime(item)}
                                >
                                    {item.replace(':', '.')}
                                </button>
                            ))}
                        </div>
                    </div>
                    {clearable && date && (
                        <button
                            type="button"
                            className="more-text when-clear"
                            onClick={() => {
                                save({ date: '', time: '' });
                                close();
                                button.current?.focus();
                            }}
                        >
                            Kosongkan
                        </button>
                    )}
                </Panel>
            )}
        </div>
    );
}

const minutesLater = (value: string, minutes: number) =>
    new Date(Date.parse(value + 'Z') + minutes * 60_000).toISOString().slice(0, 16);

// Choosing a start fills in the end, an hour later or as long as before.
export function StartAndEnd({ start = '', end = '', upcoming }: { start?: string; end?: string; upcoming?: boolean }) {
    const [now] = useState(() => (upcoming ? toLocalInput(new Date().toISOString()) : undefined));
    const [from, setFrom] = useState(start);
    const [to, setTo] = useState(end);
    function begin(next: string) {
        setFrom(next);
        if (next)
            setTo(
                minutesLater(next, from && to > from ? (Date.parse(to + 'Z') - Date.parse(from + 'Z')) / 60_000 : 60),
            );
    }
    return (
        <>
            <Field label="Mulai (WIB)">
                <DateTimeField name="startAt" value={from} onChange={begin} after={now} required />
            </Field>
            <Field label="Selesai (WIB)">
                <DateTimeField
                    name="endAt"
                    value={to}
                    onChange={setTo}
                    after={from || now}
                    from={from}
                    late="Selesainya harus setelah mulai."
                    required
                />
            </Field>
        </>
    );
}

export function NumberField({
    min,
    max,
    unit,
    onChange,
    ...props
}: Omit<ComponentProps<'input'>, 'min' | 'max' | 'onChange' | 'type'> & {
    min: number;
    max: number;
    unit: string;
    onChange?: (value: string) => void;
}) {
    const field = useField();
    return (
        <span className="input number-field">
            <input
                {...props}
                id={field?.id}
                aria-describedby={field?.describedBy}
                aria-invalid={field?.invalid || undefined}
                inputMode="numeric"
                autoComplete="off"
                maxLength={String(max).length}
                data-min={min}
                data-max={max}
                onChange={(event) => {
                    event.target.value = event.target.value.replace(/\D/g, '');
                    onChange?.(event.target.value);
                }}
            />
            <span aria-hidden>{unit}</span>
        </span>
    );
}

export function FileField({
    name,
    accept,
    limit,
    text,
    onProblem,
}: {
    name: string;
    accept: string;
    limit: number;
    text: string;
    onProblem: (message: string) => void;
}) {
    const field = useField();
    const input = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState('');
    const [over, setOver] = useState(false);
    const formats = accept.split(',');
    function read() {
        const chosen = input.current?.files?.[0];
        const fits =
            !chosen ||
            (chosen.size <= limit &&
                formats.some((format) =>
                    format.startsWith('.') ? chosen.name.toLowerCase().endsWith(format) : chosen.type === format,
                ));
        if (!fits && input.current) input.current.value = '';
        onProblem(
            fits
                ? ''
                : chosen.size > limit
                  ? `Ukuran berkas maksimal ${Math.round(limit / 1024 / 1024)} MB. Pilih berkas yang lebih kecil.`
                  : 'Jenis berkas ini belum didukung.',
        );
        setFile(fits ? chosen?.name || '' : '');
    }
    function drop(event: DragEvent) {
        event.preventDefault();
        setOver(false);
        if (!input.current || !event.dataTransfer.files.length) return;
        input.current.files = event.dataTransfer.files;
        read();
    }
    return (
        <div
            className="file-field"
            data-over={over || undefined}
            onDragOver={(event) => {
                event.preventDefault();
                setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={drop}
        >
            <input
                ref={input}
                className="sr-only"
                id={field?.id}
                type="file"
                name={name}
                accept={accept}
                aria-describedby={field?.describedBy}
                onChange={read}
            />
            <label htmlFor={field?.id}>
                <FileUp size={26} strokeWidth={1.7} aria-hidden />
                <span>
                    <strong>{file || text}</strong>
                    {file && <span>Ganti berkas</span>}
                </span>
            </label>
            {file && (
                <button
                    type="button"
                    className="icon-button"
                    aria-label="Batal pakai berkas ini"
                    onClick={() => {
                        if (input.current) input.current.value = '';
                        read();
                    }}
                >
                    <X size={18} />
                </button>
            )}
        </div>
    );
}

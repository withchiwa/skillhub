import { Head } from '@inertiajs/react';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from './icons';
import { DateStub } from './date-stub';
import { Art, covers, CoverPaint, type ArtName } from './page-cover';
import { formatDate, hours } from '../lib/format';

// A page as a deck of cards. The front card holds the one thing to do now, the rest is tucked under it.

export function DeckPage({
    page = '',
    title,
    text,
    picture,
    className = '',
    children,
}: {
    page?: string;
    title?: ReactNode;
    text?: ReactNode;
    picture?: ReactNode;
    className?: string;
    children: ReactNode;
}) {
    const cover = covers[page];
    return (
        <div className={'page-stack deck-page ' + className}>
            <Head title={typeof title === 'string' ? title : (cover?.name ?? cover?.title)} />
            <header className="page-cover deck-cover">
                <CoverPaint />
                <div className="page-cover-copy">
                    <h1>{title ?? cover.title}</h1>
                    {(text ?? cover?.text) && <p>{text ?? cover?.text}</p>}
                </div>
                {picture ?? (
                    <div className="course-picture pale" aria-hidden>
                        <Art name={cover.art} />
                    </div>
                )}
            </header>
            {children}
        </div>
    );
}

// Every step stays in place. One closes while the next one opens, so a card changes height without a jump.
export const Step = ({
    open,
    className = '',
    id,
    children,
}: {
    open: boolean;
    className?: string;
    id?: string;
    children: ReactNode;
}) => (
    <div className={'step ' + className} id={id} data-open={open} inert={!open}>
        <div>{children}</div>
    </div>
);

interface CardLook {
    at: number;
    type?: string;
    state?: string;
}
const place = (at: number) => ({ zIndex: 99 - at, '--at': Math.min(at, 3) }) as CSSProperties;

export const Cards = ({ label, alone, children }: { label: string; alone?: boolean; children: ReactNode }) => (
    <ol className={'deck-list' + (alone ? ' deck-alone' : '')} aria-label={label}>
        {children}
    </ol>
);

export const Card = ({ at, type, state, children }: CardLook & { children: ReactNode }) => (
    <li data-type={type} data-state={state} style={place(at)}>
        <div>{children}</div>
    </li>
);

// A card that opens in its own place.
export function FoldCard({
    at,
    type,
    state,
    lead,
    title,
    note,
    id,
    start = false,
    onOpen,
    children,
}: CardLook & {
    lead?: ReactNode;
    title: ReactNode;
    note?: ReactNode;
    id?: string;
    start?: boolean;
    onOpen?: () => void;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(start);
    const body = useId();
    return (
        <Card at={at} type={type} state={state}>
            <button
                type="button"
                id={id}
                className="deck-row"
                aria-expanded={open}
                aria-controls={body}
                onClick={() => {
                    setOpen(!open);
                    if (!open) onOpen?.();
                }}
            >
                {lead}
                <span>
                    {title}
                    {note && <small>{note}</small>}
                </span>
                <ChevronDown size={20} aria-hidden />
            </button>
            <Step open={open} id={body}>
                <div className="deck-body">{children}</div>
            </Step>
        </Card>
    );
}

// The front card when there is nothing to do: a drawing, one line, one way on.
export const FrontNote = ({
    art,
    title,
    text,
    children,
}: {
    art: ArtName;
    title: string;
    text?: ReactNode;
    children?: ReactNode;
}) => (
    <section className="deck-front meet">
        <div className="meet-note">
            <Art name={art} />
            <h2>{title}</h2>
            {text && <p>{text}</p>}
            {children}
        </div>
    </section>
);

// What is over stays out of sight until someone asks for it.
export function Under({ label, children }: { label: string; children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const body = useId();
    return (
        <div className="under">
            <button
                type="button"
                className="btn btn-secondary"
                aria-expanded={open}
                aria-controls={body}
                onClick={() => setOpen(!open)}
            >
                {label}
                <ChevronDown size={18} aria-hidden />
            </button>
            <Step open={open} id={body}>
                {children}
            </Step>
        </div>
    );
}

// A popup belongs to the page. Inside a card it would stay under the menus.
export function OnPage({ children }: { children: ReactNode }) {
    const page = document.querySelector('.page-stack');
    return page && createPortal(children, page);
}

// Free hours as the leaves of a calendar. The hours of the chosen day lie under it.
export function Leaves<T extends { id: string; startAt: string; endAt: string }>({
    slots,
    children,
    after,
}: {
    slots: T[];
    children: (slot: T, hours: string) => ReactNode;
    after?: ReactNode;
}) {
    const [day, setDay] = useState('');
    const name = (slot: T) => formatDate(slot.startAt, { weekday: 'long', month: 'long', year: undefined });
    const days = [
        ...[...slots]
            .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt))
            .reduce((all, slot) => all.set(name(slot), [...(all.get(name(slot)) || []), slot]), new Map<string, T[]>()),
    ];
    const today = days.some(([item]) => item === day) ? day : days[0]?.[0];
    return (
        <>
            <div className="leaves" role="group" aria-label="Pilih hari">
                {days.map(([item, list]) => (
                    <button
                        type="button"
                        key={item}
                        className="leaf"
                        aria-label={item}
                        aria-pressed={item === today}
                        onClick={() => setDay(item)}
                    >
                        <DateStub date={list[0].startAt} weekday />
                    </button>
                ))}
                {after}
            </div>
            {days.map(([item, list]) => (
                <Step key={item} open={item === today}>
                    <div className="hours" role="group" aria-label={`Jam di ${item}, WIB`}>
                        {list.map((slot) => children(slot, hours(slot)))}
                    </div>
                </Step>
            ))}
        </>
    );
}

const Line = ({ size = '' }: { size?: string }) => <i className={'boot-line ' + size} />;

// The deck while it loads: closed, with the lines of the card that is coming.
export function DeckOutline({ kind, label }: { kind?: 'calendar' | 'pass'; label: string }) {
    return (
        <>
            <span className="sr-only" role="status">
                {label}
            </span>
            <div className="deck deck-shut" aria-hidden>
                {kind === 'calendar' ? (
                    <div className="deck-front meet">
                        <div className="meet-split">
                            <Line size="boot-heading" />
                            <div>
                                <div className="leaves">
                                    {[1, 2, 3, 4].map((leaf) => (
                                        <i key={leaf} className="boot-leaf" />
                                    ))}
                                </div>
                                <div className="hours">
                                    <i className="boot-button" />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className={'deck-front' + (kind === 'pass' ? ' pass' : '')}>
                        {kind === 'pass' && <i className="boot-leaf" />}
                        <div className="deck-copy">
                            <Line size="boot-heading" />
                            <Line />
                            {kind !== 'pass' && <Line size="boot-half" />}
                        </div>
                        <i className="boot-button" />
                    </div>
                )}
                <ol className="deck-list">
                    {[0, 1, 2].map((at) => (
                        <Card key={at} at={at}>
                            <div className="deck-row" />
                        </Card>
                    ))}
                </ol>
            </div>
        </>
    );
}

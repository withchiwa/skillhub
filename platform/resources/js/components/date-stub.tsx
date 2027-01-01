import { formatDate } from '../lib/format';

const only = { day: undefined, month: undefined, year: undefined };

// The torn end of a ticket.
export function DateStub({ date, weekday = false }: { date: string; weekday?: boolean }) {
    return (
        <time className="date-stub" dateTime={date}>
            {weekday && <span>{formatDate(date, { ...only, weekday: 'short' })}</span>}
            <strong>{formatDate(date, { ...only, day: 'numeric' })}</strong>
            <span>{formatDate(date, { ...only, month: 'short' })}</span>
        </time>
    );
}

export const TIMEZONE = 'Asia/Jakarta';

export function formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Tanggal tidak tersedia';
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: TIMEZONE,
        ...options,
    }).format(date);
}

export function formatTime(value: string | Date) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return `${new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TIMEZONE }).format(date).replace('.', ':')} WIB`;
}

export const hours = ({ startAt, endAt }: { startAt: string; endAt: string }) =>
    `${formatTime(startAt).replace(' WIB', '')}–${formatTime(endAt).replace(' WIB', '')}`;

export function toISO(localDateTime: string) {
    const date = new Date(`${localDateTime}+07:00`);
    if (Number.isNaN(date.getTime())) throw new Error('Tanggal dan waktu tidak valid.');
    return date.toISOString();
}

export function toLocalInput(value: string) {
    const d = new Date(new Date(value).getTime() + 7 * 60 * 60 * 1000);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 16);
}

export function durationLabel(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return hours ? `${hours} jam${rest ? ` ${rest} menit` : ''}` : `${rest} menit`;
}

// "2,5 jam" is enough to choose a class. The class page has the exact time.
export function shortDuration(minutes: number) {
    if (minutes < 60) return `${minutes} menit`;
    return `${(Math.round(minutes / 30) / 2).toLocaleString('id')} jam`;
}

// Every word has to appear somewhere, in any order.
export function matches(query: string, ...texts: string[]) {
    const text = texts.join(' ').toLocaleLowerCase('id');
    return query
        .toLocaleLowerCase('id')
        .split(/\s+/)
        .every((word) => text.includes(word));
}

export function initials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

/** 1240 becomes 1.240. */
export const amount = (value: number) => value.toLocaleString('id-ID');

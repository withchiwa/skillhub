import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { router } from '@inertiajs/react';
import { Check, ChevronDown } from '@/components/icons';

export interface Campus {
    name: string;
    domains: string[];
}

// The same rule as the server: the campus domain itself or one of its subdomains.
export function acceptsEmail(campus: Campus, email: string) {
    const host = email.toLowerCase().split('@')[1] || '';
    return campus.domains.some((domain) => host === domain || host.endsWith('.' + domain));
}

let request: Promise<Campus[]> | undefined;
// A long list that only this field needs, so the page comes without it.
function loadCampuses() {
    request ||= new Promise<Campus[]>((resolve, reject) =>
        router.reload({
            only: ['campuses'],
            onSuccess: ({ props }) => resolve(props.campuses as Campus[]),
            onFinish: () => reject(new Error('The campuses did not load.')),
        }),
    );
    request.catch(() => {
        request = undefined;
    });
    return request;
}

const exact = 0;
// Students search by short name (unila), full name or domain.
function rank({ name, domains }: Campus, query: string) {
    const title = name.toLowerCase();
    const short = domains.map((domain) => domain.split('.')[0]);
    if (title === query || short.includes(query) || domains.includes(query)) return exact;
    if (short.some((value) => value.startsWith(query))) return 1;
    if ((' ' + title).includes(' ' + query)) return 2;
    const text = title + ' ' + domains.join(' ');
    return query.split(/\s+/).every((word) => text.includes(word)) ? 3 : -1;
}

export function CampusField({
    value,
    wanted,
    error,
    onSelect,
}: {
    // `wanted` is a domain of the campus that somebody chose before the page was loaded again.
    value: Campus | null;
    wanted?: string | null;
    error?: string;
    onSelect: (campus: Campus | null) => void;
}) {
    const id = useId();
    const [campuses, setCampuses] = useState<Campus[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [text, setText] = useState(value?.name || '');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const field = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const query = value ? '' : text.toLowerCase().replace(/^@/, '').trim();
    const matches = useMemo(
        () =>
            (campuses || [])
                .map((campus) => ({ campus, score: query ? rank(campus, query) : 1 }))
                .filter((item) => item.score >= 0)
                .sort((a, b) => a.score - b.score),
        [campuses, query],
    );

    function load() {
        setFailed(false);
        loadCampuses().then(
            (list) => {
                setCampuses(list);
                const before = !value && wanted && list.find((campus) => campus.domains.includes(wanted));
                if (before) choose(before);
            },
            () => setFailed(true),
        );
    }
    useEffect(load, []);

    // Keep the options above the on-screen keyboard.
    useEffect(() => {
        if (!open) return;
        const viewport = window.visualViewport;
        const reveal = () => {
            const bottom = field.current?.querySelector('.campus-options')?.getBoundingClientRect().bottom || 0;
            if (bottom > (viewport?.height || window.innerHeight))
                field.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
        };
        reveal();
        viewport?.addEventListener('resize', reveal);
        return () => viewport?.removeEventListener('resize', reveal);
    }, [open]);

    useEffect(() => {
        if (open && active >= 0) list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
    }, [open, active]);

    function show() {
        if (open) return;
        if (failed) load();
        setActive(value ? matches.findIndex((item) => item.campus.name === value.name) : -1);
        setOpen(true);
    }
    function choose(campus: Campus) {
        setText(campus.name);
        setOpen(false);
        onSelect(campus);
    }
    function leave() {
        setOpen(false);
        // Typing a complete short name is enough. No tap needed.
        if (!value && query && matches[0]?.score === exact && matches[1]?.score !== exact) choose(matches[0].campus);
    }
    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!open) show();
            else if (matches.length)
                setActive(
                    (active + (event.key === 'ArrowDown' ? 1 : active < 0 ? 0 : -1) + matches.length) % matches.length,
                );
        } else if (event.key === 'Enter' && open) {
            event.preventDefault();
            if (matches[active]) choose(matches[active].campus);
        } else if (event.key === 'Escape' && open) {
            event.preventDefault();
            setOpen(false);
        }
    }

    return (
        <div className="account-field campus-field" ref={field}>
            <div className="account-label">
                <label htmlFor={id}>Kampus</label>
            </div>
            <div className="account-input">
                <input
                    id={id}
                    name="university"
                    role="combobox"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    maxLength={120}
                    placeholder="Cari nama atau singkatan kampusmu"
                    value={text}
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls={id + '-options'}
                    aria-activedescendant={open && matches[active] ? id + '-' + active : undefined}
                    aria-invalid={!!error}
                    aria-describedby={error ? id + '-error' : undefined}
                    onClick={show}
                    onBlur={leave}
                    onKeyDown={onKeyDown}
                    onChange={(event) => {
                        setText(event.target.value);
                        setActive(event.target.value.trim() ? 0 : -1);
                        setOpen(true);
                        if (value) onSelect(null);
                    }}
                />
                {value ? (
                    <Check className="campus-mark" size={20} strokeWidth={3} aria-hidden />
                ) : (
                    <ChevronDown className="campus-mark" size={20} aria-hidden />
                )}
            </div>
            {open && (
                <div className="campus-options" onPointerDown={(event) => event.preventDefault()}>
                    {matches.length ? (
                        <ul ref={list} id={id + '-options'} role="listbox" aria-label="Kampus">
                            {matches.map(({ campus }, index) => (
                                <li
                                    key={campus.name + campus.domains[0]}
                                    id={id + '-' + index}
                                    role="option"
                                    aria-selected={campus.name === value?.name}
                                    data-active={index === active}
                                    onClick={() => choose(campus)}
                                >
                                    {campus.name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p role="status">
                            {failed
                                ? 'Daftar kampus belum bisa dimuat. Periksa koneksimu, lalu ketuk kolom ini lagi.'
                                : campuses
                                  ? 'Kampus tidak ditemukan. Coba nama lengkap atau singkatannya.'
                                  : 'Memuat daftar kampus…'}
                        </p>
                    )}
                </div>
            )}
            {error && (
                <p className="account-error" id={id + '-error'} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

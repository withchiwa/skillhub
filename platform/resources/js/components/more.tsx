import { useState, type ReactNode } from 'react';
import { ChevronDown } from './icons';

// Every page shows what is needed now. These three keep the rest one tap away.

export function More({ label = 'Detail', children }: { label?: string; children: ReactNode }) {
    return (
        <details className="more">
            <summary>
                {label}
                <ChevronDown size={16} aria-hidden />
            </summary>
            <div className="more-body">{children}</div>
        </details>
    );
}

export function LongText({ text }: { text: string }) {
    const [open, setOpen] = useState(false);
    const long = text.length > 220;
    return (
        <>
            <p className={'preserve-lines' + (long && !open ? ' clamp-3' : '')}>{text}</p>
            {long && (
                <button type="button" className="more-text" aria-expanded={open} onClick={() => setOpen(!open)}>
                    {open ? 'Ringkas' : 'Selengkapnya'}
                </button>
            )}
        </>
    );
}

export function useFirst<T>(items: T[], step: number) {
    const [count, setCount] = useState(step);
    const rest = items.length - count;
    return {
        shown: items.slice(0, count),
        more: rest > 0 && (
            <button type="button" className="btn btn-secondary more-button" onClick={() => setCount(count + step)}>
                Tampilkan {Math.min(rest, step)} lagi
            </button>
        ),
    };
}

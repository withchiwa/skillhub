import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, BookOpen, X, type LucideIcon } from '@/components/icons';
import { initials } from '@/lib/format';
import type { Cover } from '@/lib/types';
import { FigmaArt } from './figma-assets';
import { Art, type ArtName } from './page-cover';

export function Logo({
    compact = false,
    home = '/beranda',
    children,
}: {
    compact?: boolean;
    home?: string;
    children?: ReactNode;
}) {
    return (
        <Link href={home} className="brand" aria-label="SkillHub beranda">
            <img className="brand-mark" src="/figma/mark.svg" width="48" height="44" alt="" />
            {!compact && (
                <span>
                    SkillHub<sup>+</sup>
                </span>
            )}
            {children}
        </Link>
    );
}

export function EmptyState({
    icon: Icon = BookOpen,
    art,
    title,
    description,
    action,
}: {
    icon?: LucideIcon;
    art?: ArtName;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <div className="empty-state">
            {art ? (
                <Art name={art} />
            ) : (
                <span className="empty-icon">
                    <Icon size={28} strokeWidth={1.6} />
                </span>
            )}
            <h3>{title}</h3>
            <p>{description}</p>
            {action}
        </div>
    );
}

export function Badge({
    children,
    tone = 'neutral',
}: {
    children: ReactNode;
    tone?: 'green' | 'orange' | 'blue' | 'neutral' | 'red';
}) {
    return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
    const hue = Array.from(name).reduce((value, character) => value + character.charCodeAt(0), 0) % 5;
    return (
        <span
            className={`avatar avatar-${hue}`}
            style={{ width: size, height: size, fontSize: size * 0.32 }}
            aria-label={name}
        >
            {initials(name)}
        </span>
    );
}

export { Field, Form } from './form';

export function ProgressBar({ value }: { value: number }) {
    const percent = Math.min(100, Math.max(0, value));
    return (
        <div
            className="progress-bar"
            role="progressbar"
            aria-label="Progres belajar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <span style={{ width: `${percent}%` }} />
        </div>
    );
}

export function CoverArt({ kind, small = false }: { kind: Cover; small?: boolean }) {
    return (
        <div className={`cover-art cover-${kind}${small ? ' cover-small' : ''}`} aria-hidden="true">
            <FigmaArt kind={kind} />
        </div>
    );
}

// With `folder` the dialog is an opened folder: its label on the tab, the content on a sheet, the buttons on the front.
export function Modal({
    open,
    onClose,
    title,
    children,
    wide = false,
    folder,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    wide?: boolean;
    folder?: { state: string; label: string };
}) {
    const titleId = useId();
    const ref = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    }, [onClose]);
    useEffect(() => {
        if (!open) return;
        const previous = document.activeElement as HTMLElement | null;
        // The page keeps the width of its scrollbar, so nothing behind the dialog shifts.
        const page = document.documentElement;
        const old = page.style.cssText;
        const width = page.clientWidth;
        page.style.overflow = 'hidden';
        page.style.paddingRight = page.clientWidth - width + 'px';
        const frame = requestAnimationFrame(() => {
            (ref.current?.querySelector<HTMLElement>('[data-first]') || ref.current)?.focus();
        });
        const handleKey = (event: KeyboardEvent) => {
            // A picker inside the dialog closes first.
            if (event.key === 'Escape' && !event.defaultPrevented) closeRef.current();
            if (event.key === 'Tab') {
                const focusable = [
                    ...(ref.current?.querySelectorAll<HTMLElement>(
                        'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
                    ) || []),
                ].filter((element) => element.offsetParent !== null && !element.closest('[inert]'));
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
                    event.preventDefault();
                    last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first?.focus();
                }
            }
        };
        document.addEventListener('keydown', handleKey);
        return () => {
            cancelAnimationFrame(frame);
            page.style.cssText = old;
            document.removeEventListener('keydown', handleKey);
            previous?.focus();
        };
    }, [open]);
    if (!open) return null;
    return (
        <div
            className="modal-backdrop"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                className={`modal${wide ? ' modal-wide' : ''}${folder ? ' modal-folder' : ''}`}
                data-state={folder?.state}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                ref={ref}
                tabIndex={-1}
            >
                {folder && <p className="modal-tab">{folder.label}</p>}
                <div className="modal-header">
                    <h2 id={titleId}>{title}</h2>
                    <button className="icon-button" onClick={onClose} aria-label="Tutup dialog">
                        <X size={20} />
                    </button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
}

export function SectionHeading({
    title,
    description,
    href,
    linkText = 'Lihat semua',
}: {
    title: string;
    description?: string;
    href?: string;
    linkText?: string;
}) {
    return (
        <div className="section-heading">
            <div>
                <h2>{title}</h2>
                {description && <p>{description}</p>}
            </div>
            {href && (
                <Link className="text-link" href={href}>
                    {linkText}
                    <ArrowRight size={15} />
                </Link>
            )}
        </div>
    );
}

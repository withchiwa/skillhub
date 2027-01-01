import { Link, router, usePage } from '@inertiajs/react';
import { Activity, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AuthArt } from '@/components/auth/auth-art';
import { AccountAlert } from '@/components/auth/auth-fields';
import { ArrowRight, ChevronDown, LogOut, Search } from '@/components/icons';
import { NavPill } from '@/components/nav-pill';
import { Art, type ArtName } from '@/components/page-cover';
import { PageOutline } from '@/components/page-outline';
import { Avatar, Logo, Modal } from '@/components/ui';
import { carryPicture, move, passToMenu } from '@/lib/motion';
import { areaOf, direction, isInside, isOpen, outlineOf, roleFor, roles, rolesOf, type MenuItem } from '@/lib/roles';
import { isSending, messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import type { Role, Shared, User } from '@/lib/types';
import { rememberInside } from '@/lib/user';

/** How long the open page stays when the next one takes its time. */
const PATIENCE = 700;

/** A link to another page inside the shell. Everything else keeps the browser's own behaviour. */
function pageLink(event: Event) {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin) return null;

    return isInside(link.pathname) ? link : null;
}

/** The page that somebody is on the way to, and whether its outline stands in for it by now. */
function useGoing(path: string, role: Role) {
    const [going, setGoing] = useState<{ path: string; isLesson: boolean; waits: boolean } | null>(null);
    const [shown, setShown] = useState(path);
    if (shown !== path) {
        setShown(path);
        setGoing(null);
    }

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        let to = '';
        const stops = [
            router.on('before', ({ detail: { visit } }) => {
                const { pathname, searchParams } = visit.url;
                if (visit.method !== 'get' || visit.async || visit.prefetch) return;
                if (pathname === window.location.pathname || !isInside(pathname)) return;

                clearTimeout(timer);
                to = pathname;
                const next = { path: pathname, isLesson: searchParams.has('materi') };
                setGoing({ ...next, waits: false });
                timer = setTimeout(
                    () => void move(() => setGoing({ ...next, waits: true }), direction(path, pathname, role)),
                    PATIENCE,
                );
            }),
            router.on('finish', ({ detail: { visit } }) => {
                if (visit.url.pathname !== to) return;
                clearTimeout(timer);
                setGoing(null);
            }),
        ];

        return () => {
            clearTimeout(timer);
            stops.forEach((stop) => stop());
        };
    }, [path, role]);

    return going;
}

function useLinks() {
    useEffect(() => {
        const ahead = (event: Event) => {
            const link = pageLink(event);
            // Only looking at a role does not change to it...
            if (!link || link.closest('.role-switch') || link.pathname === window.location.pathname) return;
            router.prefetch(link.pathname + link.search, {}, { cacheFor: '3s' });
        };
        const open = (event: MouseEvent) => {
            if (passToMenu(event)) return;
            const link = pageLink(event);
            if (link) carryPicture(link);
        };
        document.addEventListener('pointerover', ahead, { passive: true });
        document.addEventListener('touchstart', ahead, { passive: true });
        document.addEventListener('focusin', ahead);
        document.addEventListener('click', open, true);

        // Going back shows a page the way it was. A newer copy is on its way...
        const stop = router.on('navigate', ({ detail: { type } }) => {
            if (type === 'history') router.reload();
        });

        return () => {
            document.removeEventListener('pointerover', ahead);
            document.removeEventListener('touchstart', ahead);
            document.removeEventListener('focusin', ahead);
            document.removeEventListener('click', open, true);
            stop();
        };
    }, []);
}

function Door({ item: { href, label, asset }, path, look = '' }: { item: MenuItem; path: string; look?: string }) {
    const open = isOpen(href, path);

    return (
        <Link href={href} className={look + (open ? ' active' : '')} aria-current={open ? 'page' : undefined}>
            <img src={`/figma/${asset}.svg`} width="24" height="24" alt="" />
            <span>{label}</span>
        </Link>
    );
}

interface AccountLink {
    href: string;
    label: string;
    art: ArtName;
    tint: string;
}

function accountLinks(user: User, role: Role): AccountLink[] {
    const profile: AccountLink = { href: '/profil', label: 'Profilku', art: 'salam', tint: '#cfc3ff' };
    if (role === 'admin') return [profile];
    if (role === 'mentor') {
        return [profile, { href: `/mentor/${user.id}`, label: 'Halaman mentorku', art: 'mentor', tint: 'var(--data)' }];
    }

    const mentor: AccountLink = { href: '/jadi-mentor', label: 'Jadi mentor', art: 'mentor', tint: 'var(--data)' };
    return [
        { href: '/jadwal', label: 'Jadwalku', art: 'pesawat', tint: 'var(--code)' },
        { href: '/workshop', label: 'Workshop', art: 'workshop', tint: 'var(--yellow)' },
        { href: '/tukar-skill', label: 'Tukar skill', art: 'tukar', tint: 'var(--business)' },
        profile,
        ...(user.role === 'student' ? [mentor] : []),
    ];
}

function AccountMenu({ user, role, path, ...dialog }: { user: User; role: Role; path: string } & Dialog) {
    const [leaving, setLeaving] = useState(false);

    return (
        <>
            <Modal {...dialog} title={user.name}>
                <div className="menu-sheet">
                    <p className="muted">{user.email}</p>
                    {rolesOf(user).length > 1 && (
                        <nav className="role-switch" aria-label="Masuk sebagai">
                            {rolesOf(user).map((one) => (
                                <Link
                                    key={one}
                                    href={roles[one].home}
                                    aria-current={one === role ? 'true' : undefined}
                                    onClick={dialog.onClose}
                                >
                                    {roles[one].label}
                                </Link>
                            ))}
                        </nav>
                    )}
                    <nav className="menu-doors" aria-label="Menu akun">
                        {accountLinks(user, role).map(({ href, label, art, tint }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={isOpen(href, path) ? 'page' : undefined}
                                style={{ '--tint': tint } as CSSProperties}
                                onClick={dialog.onClose}
                            >
                                <Art name={art} />
                                <span>{label}</span>
                            </Link>
                        ))}
                    </nav>
                    <button
                        className="text-link"
                        onClick={() => {
                            dialog.onClose();
                            setLeaving(true);
                        }}
                    >
                        Keluar akun
                    </button>
                </div>
            </Modal>
            {leaving && <SignOut email={user.email} onClose={() => setLeaving(false)} />}
        </>
    );
}

interface Dialog {
    open: boolean;
    onClose: () => void;
}

function SignOut({ email, onClose }: { email: string; onClose: () => void }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function leave() {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            await send('post', '/keluar');
        } catch (cause) {
            setError(messageOf(cause));
            setBusy(false);
        }
    }

    return (
        <Modal open onClose={() => !busy && onClose()} title="Keluar dari akun?">
            <div className="account-exit">
                <div className="account-exit-art">
                    <AuthArt desk="login" />
                </div>
                <p>
                    Kamu akan keluar dari <strong>{email}</strong> di perangkat ini. Progres belajarmu tetap tersimpan.
                </p>
                <AccountAlert>{error}</AccountAlert>
                <div className="account-exit-actions">
                    <button className="account-secondary" onClick={onClose} disabled={busy}>
                        Batal
                    </button>
                    <button className="account-primary" onClick={leave} disabled={busy} aria-busy={busy}>
                        <LogOut size={19} aria-hidden />
                        {busy ? 'Keluar…' : 'Keluar akun'}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

function CourseSearch({ open, onClose }: Dialog) {
    const [words, setWords] = useState('');

    return (
        <Modal open={open} onClose={onClose} title="Mau belajar apa?">
            <form
                className="stack"
                onSubmit={(event) => {
                    event.preventDefault();
                    onClose();
                    router.visit(`/jelajah?q=${encodeURIComponent(words.trim())}`);
                }}
            >
                <label className="search-input">
                    <Search size={19} />
                    <input
                        data-first
                        value={words}
                        onChange={(event) => setWords(event.target.value)}
                        placeholder="Desain, coding, fotografi…"
                        aria-label="Kata kunci kelas"
                    />
                </label>
                <button className="btn btn-primary" type="submit">
                    Jelajahi kelas <ArrowRight size={17} />
                </button>
            </form>
        </Modal>
    );
}

// The header and the menu stay in place from page to page. Only what is between them changes.
export function AppLayout({ children }: { children: ReactNode }) {
    const { url, props } = usePage<Shared>();
    const { user, unread, errorNotice } = props;
    const path = url.split(/[?#]/)[0];

    // The page decides which role is in use. Pages that belong to everyone keep the current one.
    const belongs = roleFor(path);
    const role: Role =
        belongs && (!user || rolesOf(user).includes(belongs)) ? belongs : (user?.signedInAs ?? 'student');

    const going = useGoing(path, role);
    useLinks();
    useEffect(rememberInside, [path]);

    const toast = useToast();
    useEffect(() => {
        if (errorNotice && !isSending()) toast(errorNotice, 'error');
    }, [errorNotice, toast]);

    const [dialog, setDialog] = useState<'menu' | 'search' | null>(null);
    const close = () => setDialog(null);

    // The menu answers a tap at once, also when the page behind it needs a moment.
    const at = going?.path ?? path;
    const { label, home, menu } = roles[role];

    return (
        <div className="app-layout" data-area={areaOf(going?.waits ? at : path)} data-role={role}>
            <a className="skip-link" href="#main-content">
                Lewati ke konten
            </a>
            <header className="topbar">
                <div className="topbar-inner">
                    <Logo home={home}>{role !== 'student' && <b className="brand-role">{label}</b>}</Logo>
                    <nav className="desktop-navigation" aria-label="Navigasi utama">
                        <NavPill at={at} />
                        {menu.map((item) => (
                            <Door key={item.href} item={item} path={at} look="top-nav-link" />
                        ))}
                    </nav>
                    <div className="topbar-actions">
                        {role === 'student' && (
                            <>
                                <button
                                    className="icon-button"
                                    onClick={() => setDialog('search')}
                                    aria-label="Cari kelas atau keterampilan"
                                >
                                    <img src="/figma/search.svg" width="24" height="24" alt="" />
                                </button>
                                <Link
                                    className="icon-button saved-header-button"
                                    href="/jelajah?saved=1"
                                    aria-label="Kelas tersimpan"
                                >
                                    <img src="/figma/save.svg" width="24" height="24" alt="" />
                                </Link>
                            </>
                        )}
                        <Link
                            className="notification-button icon-button"
                            href="/notifikasi"
                            aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ''}`}
                        >
                            <img src="/figma/bell.svg" width="24" height="24" alt="" />
                            {unread > 0 && <span className="notification-dot" />}
                        </Link>
                        {user && (
                            <button
                                className="topbar-profile"
                                onClick={() => setDialog('menu')}
                                aria-label="Buka menu akun"
                                aria-expanded={dialog === 'menu'}
                            >
                                <Avatar name={user.name} size={38} />
                                <ChevronDown size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </header>
            <main className="page-content" id="main-content" tabIndex={-1}>
                {going?.waits && <PageOutline area={outlineOf(going.path)} isLesson={going.isLesson} />}
                <Activity mode={going?.waits ? 'hidden' : 'visible'}>{children}</Activity>
            </main>
            <nav className="mobile-bottom-nav" aria-label="Navigasi ponsel">
                <NavPill at={at} />
                {menu.map((item) => (
                    <Door key={item.href} item={item} path={at} />
                ))}
            </nav>
            {user && <AccountMenu open={dialog === 'menu'} onClose={close} user={user} role={role} path={at} />}
            <CourseSearch open={dialog === 'search'} onClose={close} />
        </div>
    );
}

import type { Role, User } from './types';

// One account can be used in several ways. Each way has its own pages and its own menu.
export interface MenuItem {
    href: string;
    label: string;
    asset: string;
}

export const roles: Record<Role, { label: string; note: string; home: string; menu: MenuItem[] }> = {
    student: {
        label: 'Mahasiswa',
        note: 'Belajar dan bikin karya',
        home: '/beranda',
        menu: [
            { href: '/beranda', label: 'Beranda', asset: 'home' },
            { href: '/jelajah', label: 'Jelajahi', asset: 'explore' },
            { href: '/mentor', label: 'Mentor', asset: 'mentor' },
            { href: '/karya', label: 'Proyekku', asset: 'project' },
        ],
    },
    mentor: {
        label: 'Mentor',
        note: 'Ngobrol dan menilai karya',
        home: '/studio',
        menu: [
            { href: '/studio', label: 'Sesi', asset: 'video' },
            { href: '/studio/kelas', label: 'Kelas', asset: 'book' },
            { href: '/studio/karya', label: 'Karya', asset: 'project' },
            { href: '/studio/jam', label: 'Jamku', asset: 'calendar' },
            { href: '/profil', label: 'Profil', asset: 'user' },
        ],
    },
    admin: {
        label: 'Admin',
        note: 'Mengelola SkillHub',
        home: '/admin',
        menu: [
            { href: '/admin', label: 'Pengajuan', asset: 'mentor' },
            { href: '/admin/kelas', label: 'Kelas', asset: 'book' },
            { href: '/admin/workshop', label: 'Workshop', asset: 'calendar' },
            { href: '/admin/proyek', label: 'Proyek', asset: 'project' },
            { href: '/admin/pengguna', label: 'Pengguna', asset: 'user' },
        ],
    },
};

/** Every account can study. A mentor also teaches, an admin can do everything. */
export const rolesOf = (user: Pick<User, 'role'>): Role[] =>
    user.role === 'admin'
        ? ['student', 'mentor', 'admin']
        : user.role === 'mentor'
          ? ['student', 'mentor']
          : ['student'];

// Nobody owns these pages, so they keep the menu that is there.
const shared = ['profil', 'notifikasi', 'mentor'];
const studying = ['beranda', 'jelajah', 'belajar', 'karya', 'jadwal', 'workshop', 'tukar-skill', 'jadi-mentor'];

const firstPart = (path: string) => path.split('/')[1];

/** The role a page belongs to. The profile, the notifications and the mentors themselves belong to everyone. */
export function roleFor(path: string): Role | undefined {
    const area = firstPart(path);
    if (area === 'studio') return 'mentor';
    if (area === 'admin') return 'admin';

    return studying.includes(area) ? 'student' : undefined;
}

/** Whether a page opens between the header and the menu. */
export const isInside = (path: string) => !!roleFor(path) || shared.includes(firstPart(path));

/** The part of the site a page is in, which decides its colour. */
export function areaOf(path: string) {
    const [, area = '', room] = path.split('/');
    if (area === 'admin') return 'admin-' + (room || 'calon');

    return area === 'studio' && room ? 'studio-' + room : area;
}

/** The outline a page has while it loads. One thing out of a list has another shape than its list. */
export function outlineOf(path: string) {
    const [, area = '', room, thing] = path.split('/');
    const isOneThing = ['admin', 'studio'].includes(area) ? !!thing : !!room && area !== 'belajar';

    return areaOf(path) + (isOneThing ? '-detail' : '');
}

/** Whether a part of the menu is the one that is open. */
export function isOpen(href: string, path: string) {
    const isHome = Object.values(roles).some((role) => role.home === href);

    return (
        path === href ||
        (!isHome && path.startsWith(href + '/')) ||
        (href === '/jelajah' && path.startsWith('/belajar/'))
    );
}

/** Which way the mark in the menu moves. The page follows it. Another role brings its own menu, so that one fades. */
export function direction(from: string, to: string, role: Role): 'next' | 'prev' | 'role' | undefined {
    if ((roleFor(to) ?? role) !== role) return 'role';

    const place = (path: string) => roles[role].menu.findIndex((item) => item.href === path);
    const [before, after] = [place(from), place(to)];
    if (before < 0 || after < 0 || before === after) return undefined;

    return after > before ? 'next' : 'prev';
}

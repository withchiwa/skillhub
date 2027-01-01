import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Search, X } from './icons';

const artwork = {
    kelas: '0 0 320 200',
    mentor: '0 0 320 200',
    tukar: '0 0 320 200',
    workshop: '0 0 320 200',
    karya: '0 0 320 200',
    pesawat: '0 0 144 104',
    tanya: '0 0 144 112',
    salam: '0 0 390 218',
    paw: '-15 -14 30 28',
};
export type ArtName = keyof typeof artwork;

// The same drawings as the landing page, so both sides of the site feel like one place.
export function Art({ name, className }: { name: ArtName; className?: string }) {
    return (
        <svg className={'art' + (className ? ' ' + className : '')} viewBox={artwork[name]} aria-hidden="true">
            <use href={'/images/tur/kampus.svg#' + name} />
        </svg>
    );
}

type OutlineKind = 'cards' | 'tiles' | 'folders' | 'rows';
// `name` stands in the tab where the title is a question.
interface Cover {
    title: string;
    name?: string;
    text?: string;
    art: ArtName;
    outline?: OutlineKind;
    action?: boolean | 'search';
    deck?: 'day' | 'pass' | 'lines' | 'calendar';
}

// Titles live here because the loading outline shows the same cover before a page is ready.
export const covers: Record<string, Cover> = {
    jelajah: {
        title: 'Mau belajar apa hari ini?',
        name: 'Jelajahi kelas',
        art: 'kelas',
        outline: 'tiles',
        action: 'search',
    },
    mentor: { title: 'Mau tanya soal apa?', name: 'Mentor', art: 'mentor', outline: 'tiles', action: 'search' },
    karya: {
        title: 'Mau bikin apa hari ini?',
        name: 'Proyekku',
        text: 'Kerjakan satu, kirim hasilnya.',
        art: 'karya',
        outline: 'folders',
    },
    jadwal: { title: 'Jadwalku', text: 'Semua waktu dalam WIB.', art: 'pesawat', deck: 'day' },
    workshop: {
        title: 'Belajar bareng di workshop',
        name: 'Workshop',
        text: 'Ambil tiketnya sebelum tempatnya penuh.',
        art: 'workshop',
        outline: 'rows',
    },
    'tukar-skill': {
        title: 'Tukar skill sama teman',
        name: 'Tukar skill',
        text: 'Kamu ajarin, kamu diajarin.',
        art: 'tukar',
        deck: 'lines',
    },
    notifikasi: {
        title: 'Notifikasi',
        text: 'Kabar jadwal, kegiatan, dan ulasan karyamu.',
        art: 'pesawat',
        outline: 'rows',
        action: true,
    },
    profil: { title: 'Profilku', art: 'salam', deck: 'lines' },
    studio: { title: 'Sesi mentoring', text: 'Semua waktu dalam WIB.', art: 'mentor', deck: 'pass' },
    'studio-kelas': {
        title: 'Kelas yang kamu ajar',
        text: 'Ubah atau tambah materinya di sini.',
        art: 'kelas',
        outline: 'tiles',
    },
    'studio-karya': { title: 'Karya buat kamu nilai', name: 'Karya mahasiswa', art: 'karya', outline: 'folders' },
    'studio-jam': {
        title: 'Jam kosongmu',
        text: 'Mahasiswa memilih dari sini. Semua waktu dalam WIB.',
        art: 'pesawat',
        deck: 'calendar',
    },
    'jadi-mentor': {
        title: 'Jadi mentor',
        text: 'Bantu teman belajar dari yang kamu bisa.',
        art: 'mentor',
        deck: 'lines',
    },
    'admin-calon': { title: 'Calon mentor', art: 'salam', deck: 'lines' },
    'admin-kelas': {
        title: 'Kelas',
        text: 'Susun materinya, lalu terbitkan buat mahasiswa.',
        art: 'kelas',
        outline: 'tiles',
        action: 'search',
    },
    'admin-workshop': {
        title: 'Workshop',
        text: 'Siapkan acaranya, lalu buka pendaftarannya.',
        art: 'workshop',
        outline: 'rows',
        action: 'search',
    },
    'admin-proyek': {
        title: 'Proyek',
        text: 'Tugas yang nanti dikerjakan mahasiswa.',
        art: 'karya',
        outline: 'folders',
        action: 'search',
    },
    'admin-pengguna': {
        title: 'Pengguna',
        text: 'Semua mahasiswa, mentor, dan admin.',
        art: 'tanya',
        outline: 'rows',
        action: 'search',
    },
};

// The coloured block and its line. On a page change it moves and recolours on its own.
export const CoverPaint = () => <div className="cover-paint" aria-hidden />;

export function PageCover({
    page,
    action,
    ...own
}: {
    page: string;
    action?: ReactNode;
    title?: string;
    text?: string;
}) {
    const { title, text, art } = { ...covers[page], ...own };
    return (
        <header className="page-cover">
            <Head title={own.title ?? covers[page].name ?? title} />
            <CoverPaint />
            <div className="page-cover-copy">
                <h1>{title}</h1>
                {text && <p>{text}</p>}
                {action && <div className="page-cover-foot">{action}</div>}
            </div>
            <Art name={art} className="page-cover-art" />
        </header>
    );
}

export function CoverSearch({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label className="search-input cover-search">
            <Search size={21} aria-hidden />
            <input
                aria-label={label}
                placeholder={label}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            {value && (
                <button type="button" className="icon-button" onClick={() => onChange('')} aria-label="Hapus pencarian">
                    <X size={18} />
                </button>
            )}
        </label>
    );
}

const Line = ({ size = '' }: { size?: string }) => <i className={'boot-line ' + size} />;

// The outline of the shell hands over to the one of the page. One shared clock keeps that invisible.
function shareClock(node: HTMLElement | null) {
    for (const animation of node?.getAnimations?.({ subtree: true }) || []) animation.startTime = 0;
}

// Stands where the list will be, in the same shape.
export function Outline({ kind, label }: { kind: OutlineKind; label: string }) {
    return (
        <div ref={shareClock} className={'outline outline-' + kind} role="status">
            <span className="sr-only">{label}</span>
            {(kind === 'rows' ? [0, 1, 2] : [0, 1, 2, 3]).map((item) => (
                <div key={item} aria-hidden>
                    <i className="outline-art" />
                    <div>
                        <Line size="boot-short" />
                        <Line />
                        <Line size="boot-half" />
                    </div>
                </div>
            ))}
        </div>
    );
}

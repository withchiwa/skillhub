import type { ReactNode } from 'react';
import type { ArtName } from '@/components/page-cover';
import type { Role } from '@/lib/types';
import type { Desk } from './auth-art';

/** The forms that ask for a link. A used or expired link leads back to the one it came from. */
export type LinkForm = 'profile' | 'email' | 'forgot' | 'deletion';
export type Screen =
    | LinkForm
    | 'login'
    | 'role'
    | 'password'
    | 'sent'
    | 'confirm'
    | 'reset'
    | 'resetDone'
    | 'expired'
    | 'review'
    | 'signInFirst'
    | 'deleted';

/** Where somebody asks for a link. */
export const formPaths: Record<LinkForm, string> = {
    profile: '/daftar',
    email: '/masuk/email',
    forgot: '/lupa-sandi',
    deletion: '/hapus-akun',
};

export const screens: Record<Screen, { desk: Desk; title: string; button?: string; waiting?: string }> = {
    login: { desk: 'login', title: 'Masuk ke SkillHub', button: 'Masuk', waiting: 'Sedang masuk…' },
    role: { desk: 'login', title: 'Mau masuk sebagai apa?' },
    profile: { desk: 'register', title: 'Buat akun', button: 'Kirim tautan verifikasi', waiting: 'Mengirim…' },
    password: { desk: 'keyring', title: 'Buat kata sandi', button: 'Buat akun', waiting: 'Membuat akun…' },
    forgot: { desk: 'keyring', title: 'Lupa kata sandi?', button: 'Kirim tautan reset', waiting: 'Mengirim…' },
    email: { desk: 'mail', title: 'Masuk lewat email', button: 'Kirim tautan masuk', waiting: 'Mengirim…' },
    sent: { desk: 'mail', title: 'Cek emailmu' },
    confirm: { desk: 'mail', title: 'Konfirmasi masuk', button: 'Masuk ke SkillHub', waiting: 'Memeriksa tautan…' },
    reset: {
        desk: 'keyring',
        title: 'Atur ulang kata sandi',
        button: 'Simpan kata sandi',
        waiting: 'Menyimpan…',
    },
    resetDone: { desk: 'done', title: 'Kata sandi diperbarui' },
    expired: { desk: 'notice', title: 'Tautan tidak berlaku' },
    deletion: { desk: 'mail', title: 'Minta tautan baru', button: 'Kirim tautan konfirmasi', waiting: 'Mengirim…' },
    review: {
        desk: 'notice',
        title: 'Hapus akun ini?',
        button: 'Hapus akun secara permanen',
        waiting: 'Menghapus…',
    },
    signInFirst: { desk: 'notice', title: 'Masuk terlebih dulu' },
    deleted: { desk: 'notice', title: 'Akun sudah dihapus' },
};

export const roleArt: Record<Role, ArtName> = { student: 'kelas', mentor: 'mentor', admin: 'karya' };

export const greetings: Record<Desk, ReactNode> = {
    login: (
        <>
            Senang ketemu
            <br />
            <em>kamu lagi!</em>
        </>
    ),
    register: (
        <>
            Kenalan dulu,
            <br />
            <em>yuk!</em>
        </>
    ),
    keyring: (
        <>
            Satu kunci,
            <br />
            <em>banyak skill.</em>
        </>
    ),
    mail: (
        <>
            Ada surat
            <br />
            <em>buat kamu!</em>
        </>
    ),
    done: (
        <>
            Sudah beres,
            <br />
            <em>yuk lanjut!</em>
        </>
    ),
    notice: (
        <>
            Urus akunmu
            <br />
            <em>di sini.</em>
        </>
    ),
};

import { Link } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { reader } from '@/lib/form';
import { messageOf, Refusal, send } from '@/lib/server';
import { useUser } from '@/lib/user';
import { AuthArt } from './auth/auth-art';
import {
    AccountAlert,
    AccountField,
    AccountSubmit,
    PasswordPair,
    ResendButton,
    passwordErrors,
    useAccountErrors,
} from './auth/auth-fields';

// The same as the server asks for.
const SHORTEST = 10;

function FirstPassword({ email }: { email: string }) {
    const [busy, setBusy] = useState(false);
    const [resendAt, setResendAt] = useState(0);
    const [error, setError] = useState('');

    async function ask(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy || Date.now() < resendAt) return;
        setBusy(true);
        setError('');
        try {
            await send('post', '/kata-sandi/tautan');
            setResendAt(Date.now() + 60_000);
        } catch (cause) {
            setError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }

    return (
        <form className="account-password-form" onSubmit={ask} method="post">
            <h3>Buat kata sandi</h3>
            {resendAt ? (
                <>
                    <AccountAlert tone="success">
                        Cek emailmu di <strong>{email}</strong> untuk membuat kata sandi.
                    </AccountAlert>
                    <p className="password-note">
                        Tautan hanya bisa digunakan sekali. Kalau email belum muncul, cek folder spam.
                    </p>
                </>
            ) : (
                <p>
                    Kamu belum punya kata sandi. Kami bisa mengirim tautan ke <strong>{email}</strong> untuk membuatnya.
                </p>
            )}
            <AccountAlert>{error}</AccountAlert>
            {resendAt ? (
                <ResendButton until={resendAt} busy={busy} />
            ) : (
                <AccountSubmit busy={busy} waiting="Mengirim…">
                    Kirim tautan ke email
                </AccountSubmit>
            )}
        </form>
    );
}

export function AccountPassword() {
    const user = useUser();
    const setup = user.role === 'student' && !user.hasPassword;
    const [busy, setBusy] = useState(false);
    const [saved, setSaved] = useState(false);
    const feedback = useAccountErrors();

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const read = reader(form);
        const currentPassword = read('currentPassword');
        const password = read('password');
        const errors: Record<string, string> = {};
        if (!currentPassword) errors.currentPassword = 'Isi kata sandimu saat ini.';
        Object.assign(errors, passwordErrors(password, read('confirmation'), SHORTEST));
        if (currentPassword && currentPassword === password) errors.password = 'Gunakan kata sandi baru yang berbeda.';
        if (feedback.invalid(form, errors)) return;
        setBusy(true);
        try {
            await send('put', '/kata-sandi', { currentPassword, password });
            setSaved(true);
        } catch (cause) {
            if (!(cause instanceof Refusal) || !feedback.invalid(form, cause.fields))
                feedback.setMessage(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="account-security" tabIndex={-1} aria-labelledby="password-heading">
            <div className="security-heading">
                <h2 id="password-heading">Keamanan akun</h2>
                <AuthArt desk={setup ? 'mail' : saved ? 'done' : 'keyring'} />
            </div>
            {setup ? (
                <FirstPassword email={user.email} />
            ) : saved ? (
                <div className="account-password-form">
                    <AccountAlert tone="success">
                        Kata sandi berhasil diubah. Kamu sudah keluar dari perangkat lain.
                    </AccountAlert>
                    <button type="button" className="account-secondary" onClick={() => setSaved(false)}>
                        Ubah kata sandi lagi
                    </button>
                </div>
            ) : (
                <form method="post" onSubmit={submit} onChange={feedback.onChange} noValidate>
                    <fieldset className="account-password-form" disabled={busy}>
                        <input hidden readOnly name="email" autoComplete="username" value={user.email} />
                        <AccountField
                            label="Kata sandi saat ini"
                            name="currentPassword"
                            type="password"
                            required
                            maxLength={128}
                            autoComplete="current-password"
                            errors={feedback.errors}
                            aside={
                                user.role === 'student' && (
                                    <Link className="account-link" href="/lupa-sandi">
                                        Lupa kata sandi?
                                    </Link>
                                )
                            }
                        />
                        <PasswordPair isNew min={SHORTEST} errors={feedback.errors} />
                        <p className="password-note">
                            Setelah kata sandi berubah, kamu akan keluar dari semua perangkat lain.
                        </p>
                        <AccountAlert>{feedback.message}</AccountAlert>
                        <AccountSubmit busy={busy} waiting="Menyimpan…">
                            Perbarui kata sandi
                        </AccountSubmit>
                    </fieldset>
                </form>
            )}
        </section>
    );
}

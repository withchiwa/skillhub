import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AuthArt } from '@/components/auth/auth-art';
import {
    AccountAlert,
    AccountField,
    AccountSubmit,
    PasswordPair,
    passwordErrors,
    ResendButton,
    useAccountErrors,
} from '@/components/auth/auth-fields';
import { acceptsEmail, CampusField, type Campus } from '@/components/auth/campus-field';
import { GoogleOption } from '@/components/auth/google-option';
import { captchaHeaders, Recaptcha, type CaptchaHandle } from '@/components/auth/recaptcha';
import { formPaths, greetings, roleArt, screens, type LinkForm, type Screen } from '@/components/auth/screens';
import { ArrowLeft, ArrowRight, Check } from '@/components/icons';
import { Art } from '@/components/page-cover';
import { betweenPages } from '@/lib/motion';
import { roles } from '@/lib/roles';
import { reader } from '@/lib/form';
import { messageOf, Refusal, send } from '@/lib/server';
import type { Role, Shared } from '@/lib/types';
import { wasInside } from '@/lib/user';

interface Props extends Shared {
    screen: Screen;
    options: { campusRequired: boolean; google: boolean; recaptcha: string | null; passwordLength: number };
    /** The link that somebody opened, and the account it belongs to. */
    token?: string;
    email?: string;
    isFirst?: boolean;
    /** The form behind a link that is over. */
    form?: LinkForm;
    roles?: Role[];
    /** The link that is on its way. */
    sent?: { form: LinkForm; email: string; name?: string; campus?: string | null; university?: string | null };
    minutes?: number;
    againAt?: string;
}

/** What somebody typed already. It stays while they go from form to form, and is never kept longer than the page. */
interface Typed {
    name: string;
    email: string;
    university: string;
    campus: Campus | null;
}
let known: Typed = { name: '', email: '', university: '', campus: null };

const address = /^[a-z0-9_'+.-]*[a-z0-9_+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i;
const isAddress = (email: string) => address.test(email) && !email.startsWith('.') && !email.includes('..');

/** The buttons of these screens ask for an email, which takes proof that somebody is there. */
const guarded: Screen[] = ['login', 'profile', 'email', 'forgot'];

function LetterIcon() {
    return (
        <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="2"
            aria-hidden
        >
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="m3 6 9 7 9-7" />
        </svg>
    );
}

function RegistrationSteps({ current }: { current: number }) {
    return (
        <ol className="account-steps" aria-label="Langkah pendaftaran">
            {['Data diri', 'Verifikasi', 'Kata sandi'].map((label, index) => (
                <li key={label} aria-current={index === current ? 'step' : undefined} data-done={index < current}>
                    <i>{index < current ? <Check size={16} strokeWidth={3} aria-label="Selesai" /> : index + 1}</i>
                    {label}
                </li>
            ))}
        </ol>
    );
}

/** What is written under the title. */
function describe({ screen, options, email, isFirst, sent, status, info }: Props): ReactNode {
    switch (screen) {
        case 'login':
            return !status && !info && 'Lanjutkan kelas dan proyekmu.';
        case 'password':
            return (
                <>
                    Email <strong>{email}</strong> sudah terverifikasi.
                </>
            );
        case 'forgot':
            return 'Masukkan email akunmu. Kami akan mengirim tautan untuk membuat kata sandi baru.';
        case 'email':
            return options.campusRequired
                ? 'Kami akan mengirim tautan masuk ke email akunmu.'
                : 'Kami akan mengirim tautan masuk. Kalau belum terdaftar, akun baru akan dibuat saat kamu mengonfirmasi.';
        case 'sent':
            if (sent?.form === 'forgot') {
                return (
                    <>
                        Jika <strong>{sent.email}</strong> terdaftar sebagai akun mahasiswa, tautan reset akan dikirim
                        ke alamat itu.
                    </>
                );
            }
            return sent?.form === 'profile' ? (
                <>
                    Buka tautan yang kami kirim ke <strong>{sent.email}</strong> untuk memverifikasi emailmu.
                </>
            ) : (
                <>
                    Buka email dari SkillHub di <strong>{sent?.email}</strong> untuk melanjutkan.
                </>
            );
        case 'confirm':
            return 'Kalau kamu yang meminta tautan ini, tekan tombol di bawah untuk membuka akunmu.';
        case 'expired':
            return 'Tautan ini mungkin sudah pernah digunakan atau kedaluwarsa. Minta tautan baru untuk melanjutkan.';
        case 'reset':
            return isFirst
                ? 'Setelah disimpan, gunakan kata sandi ini saat masuk dengan email.'
                : 'Pilih kata sandi baru untuk akun SkillHub kamu.';
        case 'resetDone':
            return 'Sekarang kamu bisa masuk lagi dengan kata sandi baru.';
        case 'deletion':
            return (
                <>
                    Kami akan mengirim tautan untuk meninjau penghapusan akun <strong>{email}</strong>.
                </>
            );
        case 'review':
            return (
                <>
                    Akun <strong>{email}</strong> akan dihapus secara permanen. Kamu akan keluar dari semua perangkat.
                    Tindakan ini tidak bisa dibatalkan.
                </>
            );
        case 'signInFirst':
            return 'Masuk dengan akun yang menerima email, lalu buka kembali tautan untuk meninjau penghapusan.';
        case 'deleted':
            return 'Kamu sudah keluar dari semua perangkat.';
        default:
            return null;
    }
}

// Signing in, registering and everything around it share this page, so going from one to the next is one motion.
export default function Auth() {
    const { props } = usePage<Props>();
    const { screen, options, token = '', email: account = '', isFirst, sent } = props;
    const [typed, setTyped] = useState(known);
    const [busy, setBusy] = useState(false);
    const [picked, setPicked] = useState<Role | null>(null);
    const [isTaken, setTaken] = useState(false);
    const [isAgain, setAgain] = useState(false);
    const [hasEnded, setEnded] = useState(() => wasInside() && screen === 'login');
    const widget = useRef<CaptchaHandle>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const feedback = useAccountErrors();

    // What the server said stays until somebody does something about it.
    const [answered, setAnswered] = useState<unknown>(null);
    const message = feedback.message || (answered !== props.errorNotice && props.errorNotice) || '';

    // Every screen starts fresh, but with what was typed before.
    const [shown, setShown] = useState(screen);
    if (shown !== screen) {
        setShown(screen);
        setBusy(false);
        setPicked(null);
        setTaken(false);
        setAgain(false);
        setEnded(false);
        feedback.clear();
    }
    const first = useRef(screen);
    useEffect(() => {
        if (first.current === screen) return;
        first.current = screen;
        const field = document.querySelector<HTMLElement>('.auth-page [aria-invalid=true]:enabled');
        (field || heading.current)?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
    }, [screen]);

    function type(change: Partial<Typed>) {
        known = { ...known, ...change };
        setTyped(known);
    }
    // Phones often reload the page after a visit to the mail app, and then only the server knows what was typed.
    useEffect(() => {
        if (sent && !known.email) type({ email: sent.email, name: sent.name ?? '', university: sent.university ?? '' });
    }, [sent]);

    const notice: { tone: 'success' | 'info'; text: string } | null = isAgain
        ? { tone: 'success', text: 'Permintaan kirim ulang sudah diterima.' }
        : props.status
          ? { tone: 'success', text: props.status }
          : props.info
            ? { tone: 'info', text: props.info }
            : hasEnded
              ? { tone: 'info', text: 'Sesimu sudah berakhir. Masuk lagi untuk melanjutkan.' }
              : null;

    /** Problems that show up before anything is sent. */
    function check(read: (name: string) => string, asksTwice: boolean) {
        const errors: Record<string, string> = {};
        const isCampus = screen === 'profile' && options.campusRequired;
        const email = read('email').trim();

        if (screen === 'profile' && read('name').trim().length < 2) {
            errors.name = 'Isi nama lengkap, minimal 2 karakter.';
        }
        if (isCampus && !typed.campus) errors.university = 'Pilih kampusmu dari daftar.';
        if (guarded.includes(screen)) {
            if (!email) errors.email = 'Isi alamat emailmu.';
            else if (!isAddress(email)) {
                errors.email = isCampus ? 'Gunakan email kampusmu.' : 'Periksa lagi alamat emailmu.';
            } else if (isCampus && typed.campus && !acceptsEmail(typed.campus, email)) {
                errors.email = 'Gunakan email kampusmu.';
            }
        }
        if (screen === 'login' && !read('password')) errors.password = 'Isi kata sandimu.';
        if (asksTwice) {
            Object.assign(errors, passwordErrors(read('password'), read('confirmation'), options.passwordLength));
        }

        return errors;
    }

    async function request(read: (name: string) => string) {
        const email = read('email').trim();
        const proof = async () => ({ headers: await captchaHeaders(widget, options.recaptcha), viewTransition });
        const viewTransition = betweenPages(window.location.pathname);

        switch (screen) {
            case 'login':
                return send(
                    'post',
                    '/masuk',
                    { email, password: read('password') },
                    { ...(await proof()), replace: true },
                );
            case 'password':
                return send('post', `/daftar/${token}`, { password: read('password') }, { replace: true });
            case 'confirm':
                return send('post', `/masuk/tautan/${token}`, {}, { replace: true });
            case 'reset':
                return send(
                    'post',
                    `/lupa-sandi/${token}`,
                    { email: account, password: read('password') },
                    { viewTransition, replace: true },
                );
            case 'review':
                return send('delete', `/hapus-akun/${token}`, {}, { viewTransition, replace: true });
            case 'deletion':
                return send('post', '/hapus-akun', {}, { viewTransition });
            case 'sent':
                return send('post', '/cek-email', {}, sent?.form === 'deletion' ? {} : await proof());
            case 'profile':
                return send(
                    'post',
                    '/daftar',
                    {
                        name: read('name').trim(),
                        email,
                        ...(options.campusRequired
                            ? { campus: typed.campus?.domains[0] }
                            : { university: read('university').trim() }),
                    },
                    await proof(),
                );
            default:
                return send('post', formPaths[screen as LinkForm], { email }, await proof());
        }
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const read = reader(form);

        if (screen === 'review' && !read('acknowledged')) {
            feedback.setMessage('Baca dan centang pernyataan sebelum melanjutkan.');
            (form.elements.namedItem('acknowledged') as HTMLInputElement | null)?.focus();
            return;
        }
        if (feedback.invalid(form, check(read, !!form.elements.namedItem('confirmation')))) return;

        setBusy(true);
        setAgain(false);
        setAnswered(props.errorNotice);
        try {
            await request(read);
            // The next screen starts on its own. Only here the same one stays...
            if (screen === 'sent') {
                setAgain(true);
                setBusy(false);
            }
        } catch (cause) {
            setBusy(false);
            explain(form, cause);
        }
    }

    function explain(form: HTMLFormElement, cause: unknown) {
        const fields = cause instanceof Refusal ? cause.fields : {};
        const { campus, email, ...others } = fields;
        // Whether the address or the password was wrong stays open.
        if (email && screen !== 'profile') return feedback.setMessage(email);

        setTaken(!!email?.includes('sudah terdaftar'));
        const shownHere = { ...others, ...(email && { email }), ...(campus && { university: campus }) };
        const hasField = Object.keys(shownHere).some((name) => form.elements.namedItem(name));
        if (!hasField || !feedback.invalid(form, shownHere)) feedback.setMessage(messageOf(cause));
    }

    async function choose(role: Role) {
        if (busy) return;
        setBusy(true);
        setPicked(role);
        feedback.clear();
        try {
            await send('put', '/masuk/peran', { role }, { replace: true });
        } catch (cause) {
            feedback.setMessage(messageOf(cause));
            setPicked(null);
            setBusy(false);
        }
    }

    // For someone who opened this device with another person's session.
    async function leave() {
        if (busy) return;
        setBusy(true);
        try {
            await send('post', '/keluar', {}, { viewTransition: betweenPages(window.location.pathname) });
        } catch (cause) {
            feedback.setMessage(messageOf(cause));
            setBusy(false);
        }
    }

    const { desk, button, waiting } = screens[screen];
    const title = screen === 'reset' && isFirst ? 'Buat kata sandi' : screens[screen].title;
    const isLogin = screen === 'login';
    const isProfile = screen === 'profile';
    const step = isProfile ? 0 : screen === 'sent' && sent?.form === 'profile' ? 1 : screen === 'password' ? 2 : -1;
    const asksEmail = guarded.includes(screen);
    const { errors } = feedback;
    const description = !hasEnded && describe(props);

    return (
        <main className="auth-page" data-desk={desk} data-view={screen}>
            <Head title={isLogin ? 'Masuk' : title}>
                {/* These addresses can hold a token, which no other site may learn. */}
                <meta head-key="referrer" name="referrer" content="same-origin" />
            </Head>
            <div className="auth-cover">
                <a href="/" className="brand" aria-label="SkillHub, halaman depan">
                    <img className="brand-mark" src="/figma/mark.svg" width="48" height="44" alt="" />
                    <span>
                        SkillHub<sup>+</sup>
                    </span>
                </a>
                <div className="auth-hello" aria-hidden="true">
                    {greetings[desk]}
                </div>
                <div className="auth-desk">
                    <AuthArt desk={desk} />
                </div>
            </div>
            <section className="auth-sheet" aria-labelledby="account-title">
                <div className="account-content">
                    <h1 id="account-title" ref={heading} tabIndex={-1}>
                        {title}
                    </h1>
                    {description && <p className="account-description">{description}</p>}
                    <form
                        noValidate
                        method="post"
                        onSubmit={submit}
                        onChange={(event) => {
                            setAnswered(props.errorNotice);
                            feedback.onChange(event as never);
                        }}
                    >
                        <fieldset disabled={busy}>
                            {step >= 0 && <RegistrationSteps current={step} />}
                            {notice && <AccountAlert tone={notice.tone}>{notice.text}</AccountAlert>}
                            {isProfile && (
                                <AccountField
                                    label="Nama lengkap"
                                    name="name"
                                    autoComplete="name"
                                    value={typed.name}
                                    onChange={(event) => type({ name: event.target.value })}
                                    placeholder="Nama lengkapmu"
                                    required
                                    minLength={2}
                                    maxLength={80}
                                    errors={errors}
                                />
                            )}
                            {isProfile && options.campusRequired && (
                                <CampusField
                                    value={typed.campus}
                                    wanted={sent?.campus}
                                    error={errors.university}
                                    onSelect={(campus) => {
                                        type({ campus });
                                        feedback.dismiss('university', 'email');
                                    }}
                                />
                            )}
                            {asksEmail && (
                                <AccountField
                                    label="Email"
                                    name="email"
                                    type="email"
                                    autoComplete={isLogin ? 'username' : 'email'}
                                    placeholder={options.campusRequired ? 'Email kampusmu' : 'Alamat emailmu'}
                                    inputMode="email"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    value={typed.email}
                                    onChange={(event) => type({ email: event.target.value })}
                                    required
                                    maxLength={254}
                                    errors={errors}
                                />
                            )}
                            {isProfile && !options.campusRequired && (
                                <AccountField
                                    label="Universitas"
                                    name="university"
                                    autoComplete="organization"
                                    value={typed.university}
                                    onChange={(event) => type({ university: event.target.value })}
                                    placeholder="Nama kampusmu"
                                    maxLength={120}
                                    errors={errors}
                                    aside={<span>Opsional</span>}
                                />
                            )}
                            {isLogin && (
                                <AccountField
                                    label="Kata sandi"
                                    name="password"
                                    type="password"
                                    placeholder="Masukkan kata sandi"
                                    required
                                    maxLength={128}
                                    autoComplete="current-password"
                                    errors={errors}
                                    aside={
                                        <Link className="account-link" href="/lupa-sandi" preserveState>
                                            Lupa kata sandi?
                                        </Link>
                                    }
                                />
                            )}
                            {(screen === 'password' || screen === 'reset') && (
                                <>
                                    <input
                                        type="hidden"
                                        autoComplete="username"
                                        name="email"
                                        value={account}
                                        readOnly
                                    />
                                    <PasswordPair
                                        errors={errors}
                                        isNew={screen === 'reset'}
                                        min={options.passwordLength}
                                    />
                                </>
                            )}
                            {screen === 'role' && (
                                <div className="role-cards">
                                    {props.roles?.map((role) => (
                                        <button
                                            type="button"
                                            key={role}
                                            data-role={role}
                                            aria-busy={picked === role}
                                            onClick={() => choose(role)}
                                        >
                                            <Art name={roleArt[role]} />
                                            <span>
                                                <strong>{roles[role].label}</strong>
                                                {roles[role].note}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {screen === 'sent' && (
                                <div className="account-instructions">
                                    <p>
                                        Tautan berlaku <strong>{props.minutes} menit</strong> dan hanya bisa dipakai
                                        sekali.
                                    </p>
                                    <p>Belum ada email? Cek folder spam atau kirim ulang.</p>
                                </div>
                            )}
                            {(asksEmail || (screen === 'sent' && sent?.form !== 'deletion')) && (
                                <Recaptcha widget={widget} siteKey={options.recaptcha} />
                            )}
                            <AccountAlert>{message}</AccountAlert>
                            {screen === 'review' && (
                                <label className="confirm-removal">
                                    <input type="checkbox" name="acknowledged" required />
                                    Saya memahami bahwa akun ini akan dihapus.
                                </label>
                            )}
                            {button && (
                                <AccountSubmit busy={busy} waiting={waiting ?? ''}>
                                    {button}
                                </AccountSubmit>
                            )}
                            {screen === 'sent' && (
                                <ResendButton until={Date.parse(props.againAt ?? '') || 0} busy={busy} />
                            )}
                            {screen === 'expired' && (
                                <Link className="account-primary" href={formPaths[props.form ?? 'email']} preserveState>
                                    Minta tautan baru
                                    <ArrowRight size={21} aria-hidden />
                                </Link>
                            )}
                            {(screen === 'resetDone' || screen === 'signInFirst') && (
                                <Link className="account-primary" href="/masuk" preserveState>
                                    Masuk
                                    <ArrowRight size={21} aria-hidden />
                                </Link>
                            )}
                            {screen === 'deleted' && (
                                <a href="/" className="account-primary">
                                    Kembali ke halaman depan
                                </a>
                            )}
                            {screen === 'review' && (
                                <Link className="account-secondary" href="/profil">
                                    Batalkan
                                </Link>
                            )}
                            {screen === 'sent' && sent && sent.form !== 'deletion' && (
                                <Link className="account-link" href={formPaths[sent.form]} preserveState>
                                    Ubah email
                                </Link>
                            )}
                            {isLogin && (
                                <div className="account-methods">
                                    <div className="account-divider">atau</div>
                                    {options.google && <GoogleOption disabled={busy} />}
                                    <Link className="account-secondary" href="/masuk/email" preserveState>
                                        <LetterIcon />
                                        Masuk lewat email
                                    </Link>
                                </div>
                            )}
                        </fieldset>
                    </form>
                    {isLogin ? (
                        <p className="account-switch">
                            Belum punya akun?{' '}
                            <Link href="/daftar" preserveState>
                                Daftar sekarang
                            </Link>
                        </p>
                    ) : screen === 'role' ? (
                        <p className="account-switch">
                            Bukan akunmu?{' '}
                            <button type="button" onClick={leave} disabled={busy}>
                                Keluar
                            </button>
                        </p>
                    ) : isProfile ? (
                        <p className="account-switch">
                            {isTaken ? 'Sudah terdaftar?' : 'Sudah punya akun?'}{' '}
                            <Link href="/masuk" preserveState>
                                Masuk
                            </Link>
                        </p>
                    ) : (
                        !['resetDone', 'deleted', 'review', 'signInFirst'].includes(screen) && (
                            <Link className="account-link account-back" href="/masuk" preserveState>
                                <ArrowLeft size={18} aria-hidden />
                                Kembali ke masuk
                            </Link>
                        )
                    )}
                </div>
            </section>
        </main>
    );
}

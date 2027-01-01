import { useEffect, useId, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { ArrowRight, Check, CircleAlert, Eye, EyeOff } from '@/components/icons';

type Errors = Record<string, string>;
type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
    name: string;
    label: string;
    errors: Errors;
    aside?: ReactNode;
};

export function AccountField({ label, errors, aside, name, type = 'text', ...input }: FieldProps) {
    const id = useId();
    const [visible, setVisible] = useState(false);
    const password = type === 'password';
    const message = errors[name];
    return (
        <div className="account-field">
            <div className="account-label">
                <label htmlFor={id}>{label}</label>
                {aside}
            </div>
            <div className={'account-input' + (password ? ' account-secret' : '')}>
                <input
                    {...input}
                    id={id}
                    name={name}
                    type={password && visible ? 'text' : type}
                    aria-invalid={!!message}
                    aria-describedby={message ? id + '-error' : undefined}
                />
                {password && (
                    <button
                        type="button"
                        className="account-eye"
                        disabled={input.disabled}
                        aria-label={(visible ? 'Sembunyikan ' : 'Tampilkan ') + label.toLowerCase()}
                        aria-controls={id}
                        onClick={() => setVisible(!visible)}
                    >
                        {visible ? <EyeOff size={21} aria-hidden /> : <Eye size={21} aria-hidden />}
                    </button>
                )}
            </div>
            {message && (
                <p className="account-error" id={id + '-error'} role="alert">
                    {message}
                </p>
            )}
        </div>
    );
}

// The hash reads no further than this many bytes, and an emoji takes four of them.
const LONGEST = 72;
const isTooLong = (password: string) => new TextEncoder().encode(password).length > LONGEST;

export function PasswordPair({ errors, min, isNew = false }: { errors: Errors; min: number; isNew?: boolean }) {
    const [valid, setValid] = useState(false);
    const [matches, setMatches] = useState<boolean | null>(null);
    function update(event: ChangeEvent<HTMLInputElement>) {
        const { elements } = event.currentTarget.form!;
        const password = (elements.namedItem('password') as HTMLInputElement).value;
        const confirmation = (elements.namedItem('confirmation') as HTMLInputElement).value;
        setValid(password.length >= min && !isTooLong(password));
        setMatches(confirmation ? password === confirmation : null);
    }
    return (
        <>
            <AccountField
                name="password"
                type="password"
                label={isNew ? 'Kata sandi baru' : 'Kata sandi'}
                errors={errors}
                placeholder="Buat kata sandi"
                autoComplete="new-password"
                required
                minLength={min}
                maxLength={LONGEST}
                onChange={update}
                aria-description={'Minimal ' + min + ' karakter.'}
            />
            <div className="account-rules" aria-live="polite">
                <span data-valid={valid}>
                    {valid ? <Check size={14} aria-hidden /> : <i aria-hidden />}Minimal {min} karakter
                </span>
                {matches !== null && (
                    <span data-valid={matches}>
                        {matches ? <Check size={14} aria-hidden /> : <i aria-hidden />}
                        {matches ? 'Sudah cocok' : 'Belum cocok'}
                    </span>
                )}
            </div>
            <AccountField
                name="confirmation"
                type="password"
                label="Konfirmasi kata sandi"
                errors={errors}
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
                required
                maxLength={LONGEST}
                onChange={update}
            />
        </>
    );
}

export function passwordErrors(password: string, confirmation: string, min: number): Errors {
    const errors: Errors = {};
    if (password.length < min) errors.password = 'Gunakan minimal ' + min + ' karakter.';
    else if (isTooLong(password))
        errors.password = 'Kata sandi terlalu panjang. Coba gunakan lebih sedikit karakter atau emoji.';
    if (!confirmation) errors.confirmation = 'Ulangi kata sandimu.';
    else if (password !== confirmation) errors.confirmation = 'Kata sandi belum sama. Periksa lagi, ya.';
    return errors;
}

export function useAccountErrors() {
    const [errors, setErrors] = useState<Errors>({});
    const [message, setMessage] = useState('');
    function clear() {
        setErrors({});
        setMessage('');
    }
    function onChange(event: ChangeEvent<HTMLFormElement>) {
        const field = event.target.name;
        dismiss(field, field === 'password' ? 'confirmation' : '');
    }
    function dismiss(...fields: string[]) {
        setMessage('');
        if (Object.keys(errors).length) {
            setErrors((previous) =>
                Object.fromEntries(Object.entries(previous).filter(([field]) => !fields.includes(field))),
            );
        }
    }
    function invalid(form: HTMLFormElement, next: Errors) {
        const first = Object.keys(next)[0];
        setErrors(next);
        setMessage('');
        if (!first) return false;
        requestAnimationFrame(() => {
            const field = form.elements.namedItem(first);
            if (field instanceof HTMLInputElement) field.focus();
        });
        return true;
    }
    return { errors, message, setMessage, invalid, clear, onChange, dismiss };
}

export function AccountAlert({
    children,
    tone = 'error',
}: {
    children: ReactNode;
    tone?: 'success' | 'error' | 'info';
}) {
    if (!children) return null;
    return (
        <div className={'account-alert is-' + tone} role={tone === 'error' ? 'alert' : 'status'}>
            {tone === 'success' ? <Check size={20} aria-hidden /> : <CircleAlert size={20} aria-hidden />}
            <div>{children}</div>
        </div>
    );
}

export function ResendButton({ until, busy }: { until: number; busy: boolean }) {
    const [now, setNow] = useState(Date.now);
    const seconds = Math.max(0, Math.ceil((until - now) / 1000));
    useEffect(() => {
        setNow(Date.now());
        const timer = setInterval(() => {
            const current = Date.now();
            setNow(current);
            if (current >= until) clearInterval(timer);
        }, 1000);
        return () => clearInterval(timer);
    }, [until]);
    return (
        <button type="submit" className="account-secondary" disabled={busy || seconds > 0} aria-busy={busy}>
            {busy ? 'Mengirim…' : seconds ? 'Kirim ulang dalam ' + seconds + ' detik' : 'Kirim ulang email'}
        </button>
    );
}

export function AccountSubmit({ children, busy, waiting }: { children: ReactNode; busy: boolean; waiting: string }) {
    return (
        <button type="submit" className="account-primary" disabled={busy} aria-busy={busy}>
            {busy ? (
                waiting
            ) : (
                <>
                    {children}
                    <ArrowRight size={21} aria-hidden />
                </>
            )}
        </button>
    );
}

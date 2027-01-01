import { useEffect, useRef, useState, type RefObject } from 'react';
import { Refusal } from '@/lib/server';

interface Widget {
    render: (
        container: HTMLElement,
        options: {
            sitekey: string;
            size: 'invisible';
            badge: 'inline';
            callback: (token: string) => void;
            'expired-callback': () => void;
            'error-callback': () => void;
        },
    ) => number;
    execute: (id: number) => void;
    reset: (id: number) => void;
}

declare global {
    interface Window {
        grecaptcha?: Widget;
        recaptchaReady?: () => void;
    }
}

let loader: Promise<Widget> | undefined;

function load() {
    loader ||= new Promise<Widget>((resolve, reject) => {
        const script = document.createElement('script');
        const fail = () => {
            window.clearTimeout(timer);
            script.remove();
            delete window.recaptchaReady;
            loader = undefined;
            reject(new Error('reCAPTCHA did not load.'));
        };
        const timer = window.setTimeout(fail, 15_000);
        window.recaptchaReady = () => {
            if (!window.grecaptcha?.render) return fail();
            window.clearTimeout(timer);
            delete window.recaptchaReady;
            resolve(window.grecaptcha);
        };
        script.async = true;
        script.onerror = fail;
        script.src = 'https://www.google.com/recaptcha/api.js?render=explicit&onload=recaptchaReady&hl=id';
        document.head.appendChild(script);
    });

    return loader;
}

export type CaptchaHandle = () => Promise<string>;

const unavailable = () => new Refusal('Verifikasi belum tersedia. Coba lagi sebentar.');

/** The header that proves a visitor is a person, or none where nobody asks for it. */
export async function captchaHeaders(
    widget: RefObject<CaptchaHandle | null>,
    siteKey: string | null,
): Promise<Record<string, string>> {
    if (!siteKey) return {};
    if (!widget.current) throw unavailable();

    return { 'X-Recaptcha-Token': await widget.current() };
}

export function Recaptcha({ widget, siteKey }: { widget: RefObject<CaptchaHandle | null>; siteKey: string | null }) {
    const host = useRef<HTMLDivElement>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const container = host.current;
        if (!siteKey || !container || failed) return;

        let active = true;
        let id: number | undefined;
        let finish: ((token?: string) => void) | undefined;
        const fail = () => {
            finish?.();
            if (active) setFailed(true);
        };
        const ready = load()
            .then((api) => {
                if (!active) return undefined;
                id = api.render(container, {
                    sitekey: siteKey,
                    size: 'invisible',
                    badge: 'inline',
                    callback: (token) => finish?.(token),
                    'expired-callback': () => finish?.(),
                    'error-callback': fail,
                });
                return api;
            })
            .catch(() => fail());

        widget.current = async () => {
            const api = await ready;
            if (!active || !api || id === undefined || finish) throw unavailable();
            const shown = id;

            return new Promise<string>((resolve, reject) => {
                const timeout = window.setTimeout(fail, 90_000);
                finish = (token) => {
                    window.clearTimeout(timeout);
                    finish = undefined;
                    if (token) resolve(token);
                    else reject(unavailable());
                };
                try {
                    api.reset(shown);
                    api.execute(shown);
                } catch {
                    fail();
                }
            });
        };

        return () => {
            active = false;
            finish?.();
            widget.current = null;
            if (id !== undefined) window.grecaptcha?.reset(id);
            container.replaceChildren();
        };
    }, [widget, siteKey, failed]);

    if (!siteKey) return null;

    return (
        <div className="auth-captcha">
            {failed ? (
                <div className="auth-links" role="alert">
                    <span>Verifikasi belum tersedia.</span>
                    <button type="button" onClick={() => setFailed(false)}>
                        Coba lagi
                    </button>
                </div>
            ) : (
                <div ref={host} className="auth-captcha-widget" />
            )}
            <small>
                Situs ini dilindungi oleh reCAPTCHA.{' '}
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                    Kebijakan Privasi
                </a>{' '}
                dan{' '}
                <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
                    Persyaratan Layanan
                </a>{' '}
                Google berlaku.
            </small>
        </div>
    );
}

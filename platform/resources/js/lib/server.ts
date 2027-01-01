import { router } from '@inertiajs/react';
import type { Shared } from './types';

type Payload = Parameters<typeof router.post>[1];
type Options = NonNullable<Parameters<typeof router.post>[2]>;

/** What the server had against a change, in words for the visitor. `fields` holds the problems of single inputs. */
export class Refusal extends Error {
    constructor(
        message: string,
        readonly fields: Record<string, string> = {},
    ) {
        super(message);
        this.name = 'Refusal';
    }
}

export const messageOf = (cause: unknown, otherwise = 'Belum berhasil disimpan. Coba lagi.') =>
    cause instanceof Error && cause.message ? cause.message : otherwise;

let underway = 0;
/** Whoever sends a change shows its refusal too, so nobody else has to. */
export const isSending = () => underway > 0;

/** These take the place of the page that sent something, so nobody waits for an answer there anymore. */
const isElsewhere = (component: string, signsIn: boolean) =>
    component === 'Error' || (component === 'Auth' && !signsIn);

/**
 * Sends a change and waits for the page that comes back, with everything it changed already in its props. A refusal is
 * thrown with the reason.
 */
export function send<Props>(
    method: 'post' | 'put' | 'patch' | 'delete',
    url: string,
    data: Payload = {},
    options: Options = {},
): Promise<Props> {
    const signsIn = !!document.querySelector('.auth-page');

    return new Promise((resolve, reject) => {
        const refuse = (message: string, fields?: Record<string, string>) => reject(new Refusal(message, fields));

        router.visit(url, {
            method,
            data,
            preserveScroll: true,
            preserveState: true,
            viewTransition: false,
            ...options,
            onStart: () => void underway++,
            onFinish: () => void underway--,
            onSuccess: ({ component, props }) => {
                // A change can touch any page, so what was fetched ahead is old...
                router.flushAll();
                if (isElsewhere(component, signsIn)) return;

                const { errorNotice } = props as unknown as Shared;
                if (errorNotice) refuse(errorNotice);
                else resolve(props as Props);
            },
            onError: (errors) => refuse(Object.values(errors)[0], errors),
            onCancel: () => refuse('Belum sempat terkirim. Coba lagi.'),
            onNetworkError: () => {
                refuse('Koneksi terputus. Periksa internetmu, lalu coba lagi.');
                return false;
            },
            onHttpException: ({ status }) => {
                refuse(
                    status === 413
                        ? 'Yang kamu kirim terlalu besar.'
                        : 'Server belum bisa memproses permintaan ini. Coba lagi sebentar.',
                );
                return false;
            },
        });
    });
}

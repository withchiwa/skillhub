import { usePage } from '@inertiajs/react';
import type { Shared, User } from './types';

/** Whoever is signed in. Only for pages that nobody else can open. */
export function useUser(): User {
    const { user } = usePage<Shared>().props;
    if (!user) throw new Error('This page needs somebody who is signed in.');

    return user;
}

/** The part of the address after the question mark. */
export function useQuery() {
    const [, query = ''] = usePage().url.split('#')[0].split('?');

    return new URLSearchParams(query);
}

let isInsideNow = false;
/** Told by the pages for people who are signed in. */
export function rememberInside() {
    isInsideNow = true;
}
/** Whether the sign-in page took the place of a page for people who are signed in. */
export function wasInside() {
    const was = isInsideNow;
    isInsideNow = false;

    return was;
}

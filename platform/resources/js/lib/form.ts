import type { FormEvent } from 'react';

/** Reads the inputs of a form as they were typed. A file is no text. */
export function reader(form: HTMLFormElement) {
    const data = new FormData(form);

    return (name: string) => {
        const value = data.get(name);

        return typeof value === 'string' ? value : '';
    };
}

/** Keeps the browser from sending a form, and reads its inputs without the spaces around them. */
export function valuesOf(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const read = reader(event.currentTarget);

    return (name: string) => read(name).trim();
}

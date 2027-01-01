import {
    cloneElement,
    createContext,
    isValidElement,
    useContext,
    useId,
    useState,
    type ComponentProps,
    type FormEvent,
    type ReactElement,
    type ReactNode,
} from 'react';

type Control = HTMLInputElement | HTMLTextAreaElement;
const FieldErrors = createContext<Record<string, string>>({});
const FieldContext = createContext<{ id: string; labelledBy: string; describedBy?: string; invalid: boolean } | null>(
    null,
);
// The controls in this folder read their name, hint and error from the field around them.
export const useField = () => useContext(FieldContext);

function problem(control: Control) {
    if (control.disabled) return '';
    const { validity, value, dataset } = control;
    const checked = control instanceof HTMLInputElement && control.type === 'checkbox';
    if (dataset.required !== undefined && !value) return dataset.required || 'Pilih salah satu dulu.';
    if (dataset.after && value && value <= dataset.after) return dataset.late || 'Pilih waktu yang belum lewat.';
    if (validity.valueMissing) return checked ? 'Centang dulu untuk lanjut.' : 'Bagian ini belum diisi.';
    if (dataset.min && value) {
        const number = Number(value);
        if (!/^\d+$/.test(value) || number < Number(dataset.min) || number > Number(dataset.max))
            return `Isi angka ${dataset.min} sampai ${dataset.max}.`;
    }
    if (validity.typeMismatch || validity.patternMismatch) return 'Tulis tautan lengkap, diawali https://';
    if (validity.tooShort || (value && 'minLength' in control && control.minLength > value.trim().length))
        return `Tulis minimal ${control.minLength} karakter.`;
    return '';
}

const fieldOf = (control: Element) => control.closest<HTMLElement>('[data-field]');

// Checks on send and explains each problem next to its field, in the words of the site.
export function Form({
    onSubmit,
    children,
    ...props
}: Omit<ComponentProps<'form'>, 'onSubmit'> & { onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
    const [errors, setErrors] = useState<Record<string, string>>({});
    const controls = (form: HTMLFormElement) =>
        [...form.elements].filter(
            (item): item is Control => item instanceof HTMLInputElement || item instanceof HTMLTextAreaElement,
        );
    function submit(event: FormEvent<HTMLFormElement>) {
        const found: Record<string, string> = {};
        let first: HTMLElement | null = null;
        for (const control of controls(event.currentTarget)) {
            const field = fieldOf(control);
            const text = field && problem(control);
            if (!text || found[field.dataset.field!]) continue;
            found[field.dataset.field!] = text;
            first ||= field;
        }
        setErrors(found);
        if (!first) return onSubmit(event);
        event.preventDefault();
        for (
            let fold = first.closest('details:not([open])');
            fold;
            fold = fold.parentElement!.closest('details:not([open])')
        )
            (fold as HTMLDetailsElement).open = true;
        first.scrollIntoView({ block: 'center' });
        first.querySelector<HTMLElement>('input:not([type=hidden]), textarea, button')?.focus({ preventScroll: true });
    }
    // A message leaves as soon as its field is right.
    function recheck(event: FormEvent<HTMLFormElement>) {
        if (!Object.keys(errors).length) return;
        const form = event.currentTarget;
        requestAnimationFrame(() =>
            setErrors((current) =>
                Object.fromEntries(
                    Object.entries(current).flatMap(([id]) => {
                        const text = controls(form)
                            .filter((control) => fieldOf(control)?.dataset.field === id)
                            .map(problem)
                            .find(Boolean);
                        return text ? [[id, text]] : [];
                    }),
                ),
            ),
        );
    }
    return (
        <form {...props} noValidate onSubmit={submit} onInput={recheck} onClick={recheck} onKeyUp={recheck}>
            <FieldErrors value={errors}>{children}</FieldErrors>
        </form>
    );
}

export function Field({
    label,
    error,
    hint,
    children,
}: {
    label: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}) {
    const id = useId();
    const found = useContext(FieldErrors)[id];
    const message = error || found;
    const describedBy = [hint && id + '-hint', message && id + '-error'].filter(Boolean).join(' ') || undefined;
    const native = isValidElement(children) && typeof children.type === 'string';
    return (
        <div className={`field${message ? ' field-invalid' : ''}`} data-field={id}>
            <label className="field-label" id={id + '-label'} htmlFor={id}>
                {label}
            </label>
            <FieldContext value={{ id, labelledBy: id + '-label', describedBy, invalid: !!message }}>
                {native
                    ? cloneElement(children as ReactElement<ComponentProps<'input'>>, {
                          id,
                          'aria-describedby': describedBy,
                          'aria-invalid': message ? true : undefined,
                      })
                    : children}
            </FieldContext>
            {hint && (
                <span className="field-hint" id={id + '-hint'}>
                    {hint}
                </span>
            )}
            {message && (
                <span className="field-error" id={id + '-error'} role="alert">
                    {message}
                </span>
            )}
        </div>
    );
}

import type { ReactNode } from 'react';
import { ArrowRight } from '@/components/icons';
import { Field } from '@/components/ui';
import { Select } from '@/components/controls';
import type { Cover, PublicUser } from '@/lib/types';

// Parts that the pages of the admins share.

const covers: { value: Cover; label: string }[] = [
    { value: 'design', label: 'Desain' },
    { value: 'code', label: 'Pemrograman' },
    { value: 'photo', label: 'Fotografi' },
    { value: 'data', label: 'Data & analitik' },
    { value: 'business', label: 'Bisnis' },
    { value: 'writing', label: 'Penulisan' },
];
export const CoverSelect = ({ value = 'design' }: { value?: Cover }) => (
    <Field label="Gambar sampul">
        <Select name="cover" defaultValue={value} options={covers} />
    </Field>
);

export function MentorSelect({
    mentors,
    name,
    value,
    label = 'Mentor',
}: {
    mentors: PublicUser[];
    name: string;
    value?: string;
    label?: string;
}) {
    const known = !value || mentors.some((mentor) => mentor.id === value);
    return (
        <Field label={label} hint={known ? undefined : 'Mentor yang lama sudah tidak aktif. Pilih penggantinya.'}>
            <Select
                name={name}
                required
                defaultValue={known ? value || '' : ''}
                placeholder="Pilih mentor"
                options={mentors.map((mentor) => ({
                    value: mentor.id,
                    label: mentor.name + (mentor.role === 'admin' ? ' (admin)' : ''),
                }))}
            />
        </Field>
    );
}

export interface Content {
    id: string;
    title: string;
    published: boolean;
}
export const drafts = <T extends Content>(items: T[]) =>
    [...items].sort((a, b) => Number(a.published) - Number(b.published));

// Whether something is out or still being prepared. It only shows once there is something to tell apart.
export function StatePills({
    items,
    value,
    onChange,
}: {
    items: Content[];
    value: string;
    onChange: (value: string) => void;
}) {
    if (!value && (items.every((item) => item.published) || !items.some((item) => item.published))) return null;
    return (
        <div className="category-pills" role="group" aria-label="Status">
            {[
                ['', 'Semua'],
                ['draft', 'Draf'],
                ['out', 'Terbit'],
            ].map(([id, label]) => (
                <button
                    key={id}
                    className={`pill${value === id ? ' active' : ''}`}
                    aria-pressed={value === id}
                    onClick={() => onChange(id)}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
export const inState = (value: string) => (item: Content) => !value || item.published === (value === 'out');

// What happens when something goes out to everyone, or comes back.
export const outcome = (item: Content) =>
    item.published
        ? 'Tidak tampil lagi buat mahasiswa. Riwayat dan karya yang sudah ada tetap tersimpan.'
        : 'Langsung bisa dilihat semua mahasiswa.';
export function Publish({
    item,
    busy,
    problem,
    onYes,
    onNo,
}: {
    item: Content;
    busy: boolean;
    problem: ReactNode;
    onYes: () => void;
    onNo: () => void;
}) {
    return (
        <>
            <p>{outcome(item)}</p>
            {problem}
            <div className="form-actions">
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={onNo}>
                    Kembali
                </button>
                <button
                    type="button"
                    className={`btn ${item.published ? 'btn-danger' : 'btn-primary'}`}
                    disabled={busy}
                    aria-busy={busy}
                    onClick={onYes}
                >
                    {busy ? (
                        'Menyimpan…'
                    ) : item.published ? (
                        'Ya, jadikan draf'
                    ) : (
                        <>
                            Ya, terbitkan
                            <ArrowRight size={17} />
                        </>
                    )}
                </button>
            </div>
        </>
    );
}

// The two ways on from an opened workshop or project. The one it waits for comes first.
export function Doors({ item, onEdit, onPublish }: { item: Content; onEdit: () => void; onPublish: () => void }) {
    return (
        <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={item.published ? onPublish : onEdit}>
                {item.published ? 'Jadikan draf' : 'Ubah isinya'}
            </button>
            <button type="button" className="btn btn-primary" onClick={item.published ? onEdit : onPublish}>
                {item.published ? 'Ubah isinya' : 'Terbitkan'}
                <ArrowRight size={17} />
            </button>
        </div>
    );
}

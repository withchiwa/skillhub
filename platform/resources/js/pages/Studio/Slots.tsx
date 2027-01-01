import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from '@/components/icons';
import { reader } from '@/lib/form';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { Form, Modal } from '@/components/ui';
import { StartAndEnd } from '@/components/controls';
import { DateStub } from '@/components/date-stub';
import { DeckPage, FrontNote, Leaves, Step } from '@/components/deck';
import { useClock } from '@/components/features/use-clock';
import { formatDate, hours, toISO } from '@/lib/format';
import type { MentorSlot } from '@/lib/types';

// The same calendar students choose from. Here the hours can be opened and taken back.
export default function MentorHoursPage({ slots: all }: { slots: MentorSlot[] }) {
    const toast = useToast();
    const [adding, setAdding] = useState(false);
    const [removing, setRemoving] = useState<MentorSlot | null>(null);
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState('');
    const now = useClock();
    const slots = all.filter((item) => new Date(item.startAt).getTime() > now);
    const booked = slots.filter((item) => item.booked).length;

    async function run(work: () => Promise<unknown>, done: string, close: () => void) {
        if (busy) return;
        setBusy(true);
        setFormError('');
        try {
            await work();
            close();
            toast(done);
        } catch (cause) {
            setFormError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }
    function add(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const read = reader(event.currentTarget);
        void run(
            async () => {
                const startAt = toISO(read('startAt'));
                const endAt = toISO(read('endAt'));
                if (new Date(endAt) <= new Date(startAt)) throw new Error('Waktu selesai harus setelah waktu mulai.');
                await send('post', '/studio/jam', { startAt, endAt });
            },
            'Jam barumu sudah terbuka.',
            () => setAdding(false),
        );
    }
    const ask = (open: boolean) => {
        setFormError('');
        setAdding(open);
    };

    const problem = formError && (
        <p className="form-error" role="alert">
            {formError}
        </p>
    );
    return (
        <DeckPage
            page="studio-jam"
            picture={
                <div className="course-picture day" aria-hidden>
                    <DateStub date={new Date(now).toISOString()} weekday />
                </div>
            }
        >
            <div className="deck">
                {!slots.length && !adding ? (
                    <FrontNote
                        art="pesawat"
                        title="Belum ada jam yang terbuka"
                        text="Buka satu jam dulu, biar mahasiswa bisa pilih."
                    >
                        <button className="btn btn-primary" onClick={() => ask(true)}>
                            <Plus size={18} />
                            Buka jam
                        </button>
                    </FrontNote>
                ) : (
                    <section className="deck-front meet open-hours">
                        <Step open={!adding}>
                            <div className="meet-split">
                                <div className="hours-copy">
                                    <h2>{slots.length} jam terbuka</h2>
                                    {booked > 0 && <p>{booked} sudah dipesan.</p>}
                                </div>
                                <div>
                                    <Leaves
                                        slots={slots}
                                        after={
                                            <button type="button" className="leaf leaf-add" onClick={() => ask(true)}>
                                                <Plus size={26} aria-hidden />
                                                <span>Tambah</span>
                                            </button>
                                        }
                                    >
                                        {(slot, time) =>
                                            slot.booked ? (
                                                <span key={slot.id} className="hour" data-booked>
                                                    {time}
                                                    <small>dipesan</small>
                                                </span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    key={slot.id}
                                                    className="hour"
                                                    aria-label={`Hapus jam ${time}`}
                                                    onClick={() => {
                                                        setFormError('');
                                                        setRemoving(slot);
                                                    }}
                                                >
                                                    {time}
                                                    <Trash2 size={17} aria-hidden />
                                                </button>
                                            )
                                        }
                                    </Leaves>
                                </div>
                            </div>
                        </Step>
                        <Step open={adding}>
                            <Form onSubmit={add} className="meet-split" key={String(adding)}>
                                <div className="hours-copy">
                                    <h2>Kapan kamu bisa?</h2>
                                    <p>Paling lama 4 jam sekali buka.</p>
                                </div>
                                <div className="stack">
                                    <StartAndEnd upcoming />
                                    {adding && problem}
                                    <div className="deck-act">
                                        <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                                            {busy ? 'Membuka…' : 'Buka jam ini'}
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            type="button"
                                            disabled={busy}
                                            onClick={() => ask(false)}
                                        >
                                            Batal
                                        </button>
                                    </div>
                                </div>
                            </Form>
                        </Step>
                    </section>
                )}
            </div>
            <Modal
                open={!!removing}
                onClose={() => {
                    if (!busy) setRemoving(null);
                }}
                title="Hapus jam ini?"
            >
                <div className="stack">
                    <p className="muted">
                        {removing &&
                            `${formatDate(removing.startAt, { weekday: 'long', month: 'long', year: undefined })}, ${hours(removing)}. Mahasiswa tidak bisa memilihnya lagi.`}
                    </p>
                    {problem}
                    <div className="form-actions">
                        <button className="btn btn-secondary" disabled={busy} onClick={() => setRemoving(null)}>
                            Kembali
                        </button>
                        <button
                            className="btn btn-danger"
                            disabled={busy}
                            onClick={() =>
                                removing &&
                                run(
                                    () => send('delete', `/studio/jam/${removing.id}`),
                                    'Jamnya sudah dihapus.',
                                    () => setRemoving(null),
                                )
                            }
                        >
                            {busy ? 'Menghapus…' : 'Ya, hapus'}
                        </button>
                    </div>
                </div>
            </Modal>
        </DeckPage>
    );
}

import { useState, type FormEvent } from 'react';
import { ArrowRight } from '@/components/icons';
import { reader } from '@/lib/form';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { Field, Form, Modal } from '@/components/ui';
import { NumberField } from '@/components/controls';
import { Under } from '@/components/deck';
import { More, useFirst } from '@/components/more';
import { Folder, Folders } from '@/components/folder';
import { Art, PageCover } from '@/components/page-cover';
import { Says } from '@/components/says';
import { WorkLinks } from '@/components/features/portfolio';
import type { Submission } from '@/lib/types';
import { useUser } from '@/lib/user';

function Works({ items, onOpen }: { items: Submission[]; onOpen: (submission: Submission) => void }) {
    const { shown, more } = useFirst(items, 8);
    return (
        <>
            <Folders>
                {shown.map((item) => (
                    <Folder
                        key={item.id}
                        title={item.title}
                        state={item.status === 'reviewed' ? 'graded' : 'sent'}
                        note={
                            item.status === 'reviewed' ? `Nilai ${item.score}, ${item.student.name}` : item.student.name
                        }
                        onOpen={() => onOpen(item)}
                    />
                ))}
            </Folders>
            {more}
        </>
    );
}

// The folders students sent. Open one, look at it, and give it a grade.
export default function MentorWorksPage({ submissions }: { submissions: Submission[] }) {
    const user = useUser();
    const toast = useToast();
    const [opened, setOpened] = useState<Submission | null>(null);
    const [grading, setGrading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState('');
    const assigned = submissions.filter(
        (item) => item.student.id !== user.id && (user.role === 'admin' || item.project.mentor.id === user.id),
    );
    // Whoever has waited longest comes first.
    const age = (item: Submission) => new Date(item.updatedAt).getTime();
    const waiting = assigned.filter((item) => item.status === 'submitted').sort((a, b) => age(a) - age(b));
    const graded = assigned.filter((item) => item.status === 'reviewed').sort((a, b) => age(b) - age(a));

    async function review(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!opened || busy) return;
        const read = reader(event.currentTarget);
        setBusy(true);
        setFormError('');
        try {
            await send('put', `/karya/${opened.id}/nilai`, {
                score: Number(read('score')),
                feedback: read('feedback'),
                expectedUpdatedAt: opened.updatedAt,
            });
            setOpened(null);
            toast('Ulasanmu terkirim.');
        } catch (cause) {
            setFormError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }
    const open = (submission: Submission) => {
        setFormError('');
        setGrading(false);
        setOpened(submission);
    };

    const done = opened?.status === 'reviewed';
    return (
        <div className="page-stack">
            <PageCover
                page="studio-karya"
                text={waiting.length ? `${waiting.length} folder nunggu nilaimu.` : 'Semuanya sudah kamu nilai.'}
            />
            {waiting.length ? (
                <section aria-label="Nunggu kamu nilai">
                    <Works items={waiting} onOpen={open} />
                </section>
            ) : (
                <div className="nothing">
                    <Art name="paw" />
                    <h2>{graded.length ? 'Mejamu sudah bersih' : 'Belum ada karya yang masuk'}</h2>
                    <p>Karya mahasiswa nanti mendarat di sini.</p>
                </div>
            )}
            {graded.length > 0 && (
                <Under label="Yang sudah kamu nilai">
                    <Works items={graded} onOpen={open} />
                </Under>
            )}
            {opened && (
                <Modal
                    open
                    onClose={() => {
                        if (!busy) setOpened(null);
                    }}
                    title={grading ? 'Beri nilai' : opened.title}
                    folder={{
                        state: done ? 'graded' : 'sent',
                        label: done ? `Nilai ${opened.score}` : 'Nunggu dinilai',
                    }}
                >
                    {!grading ? (
                        <div className="stack project-step" key="look">
                            <Says mentor={opened.student} note={`buat ${opened.project.title}`}>
                                <p className="preserve-lines">{opened.description}</p>
                            </Says>
                            <WorkLinks submission={opened} />
                            <More label="Baca tugasnya">
                                <p className="preserve-lines">{opened.project.description}</p>
                            </More>
                            <div className="form-actions">
                                <button className="btn btn-primary" onClick={() => setGrading(true)}>
                                    {done ? 'Ubah nilai' : 'Beri nilai'}
                                    <ArrowRight size={17} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <Form onSubmit={review} className="stack project-step" key="grade">
                            <Field label="Nilai">
                                <NumberField
                                    name="score"
                                    required
                                    min={0}
                                    max={100}
                                    unit="dari 100"
                                    defaultValue={opened.score ?? ''}
                                    placeholder="85"
                                />
                            </Field>
                            <Field label="Pesan buat dia">
                                <textarea
                                    className="textarea"
                                    name="feedback"
                                    required
                                    minLength={10}
                                    maxLength={5000}
                                    rows={5}
                                    defaultValue={opened.feedback || ''}
                                    placeholder="Yang sudah bagus… Yang bisa dicoba lagi…"
                                />
                            </Field>
                            {formError && (
                                <p className="form-error" role="alert">
                                    {formError}
                                </p>
                            )}
                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={busy}
                                    onClick={() => setGrading(false)}
                                >
                                    Kembali
                                </button>
                                <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                                    {busy ? (
                                        'Mengirim…'
                                    ) : (
                                        <>
                                            Kirim
                                            <ArrowRight size={17} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </Form>
                    )}
                </Modal>
            )}
        </div>
    );
}

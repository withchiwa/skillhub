import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { InfoFields, infoOf } from '@/components/admin/course-info';
import { DeckPage, FrontNote, Step } from '@/components/deck';
import { LessonFields, written } from '@/components/features/lesson-desk';
import { useChange } from '@/components/features/use-change';
import { ArrowRight } from '@/components/icons';
import { Form } from '@/components/ui';
import { send } from '@/lib/server';
import type { PublicUser } from '@/lib/types';

// A new class takes two answers on one card: what it is, and its first lesson. After that it opens as a draft.
export default function NewCourse({ mentors }: { mentors: PublicUser[] }) {
    const [info, setInfo] = useState<ReturnType<typeof infoOf> | null>(null);
    const [writing, setWriting] = useState(false);
    const { busy, change, clear, problem } = useChange();
    if (!mentors.length)
        return (
            <DeckPage page="admin-kelas" title="Kelas baru">
                <div className="deck">
                    <FrontNote art="mentor" title="Belum ada mentor" text="Setiap kelas butuh satu mentor.">
                        <Link href="/admin" className="btn btn-primary">
                            Lihat calon mentor
                            <ArrowRight size={18} />
                        </Link>
                    </FrontNote>
                </div>
            </DeckPage>
        );
    return (
        <DeckPage page="admin-kelas" title="Kelas baru" text="Tersimpan sebagai draf dulu.">
            <div className="deck">
                <section className="deck-front meet">
                    <Step open={!writing}>
                        <Form
                            className="stack"
                            onSubmit={(event) => {
                                setInfo(infoOf(event));
                                setWriting(true);
                            }}
                        >
                            <h2>Kelasnya tentang apa?</h2>
                            <InfoFields mentors={mentors} />
                            <div className="deck-act">
                                <button className="btn btn-primary">
                                    Lanjut
                                    <ArrowRight size={18} />
                                </button>
                                <Link className="btn btn-secondary" href="/admin/kelas">
                                    Batal
                                </Link>
                            </div>
                        </Form>
                    </Step>
                    <Step open={writing}>
                        <Form
                            className="stack"
                            onSubmit={(event) => {
                                const lesson = written(event);
                                void change(
                                    () =>
                                        send(
                                            'post',
                                            '/admin/kelas',
                                            { course: info, lesson },
                                            { preserveScroll: false, replace: true },
                                        ),
                                    'Kelas barunya jadi.',
                                );
                            }}
                        >
                            <h2>Tulis materi pertamanya</h2>
                            <LessonFields />
                            {problem}
                            <div className="deck-act">
                                <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                                    {busy ? (
                                        'Menyimpan…'
                                    ) : (
                                        <>
                                            Buat kelas
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={busy}
                                    onClick={() => {
                                        clear();
                                        setWriting(false);
                                    }}
                                >
                                    Kembali
                                </button>
                            </div>
                        </Form>
                    </Step>
                </section>
            </div>
        </DeckPage>
    );
}

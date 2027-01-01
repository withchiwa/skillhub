import { useState } from 'react';
import { ArrowRight } from '@/components/icons';
import { Form, Modal } from '@/components/ui';
import { InfoFields, infoOf } from '@/components/admin/course-info';
import { Publish } from '@/components/admin/parts';
import { Brief } from '@/components/brief';
import { Cards, DeckPage, Step } from '@/components/deck';
import { LessonDesk, pageOf } from '@/components/features/lesson-desk';
import { useChange } from '@/components/features/use-change';
import { FigmaArt } from '@/components/figma-assets';
import { amount, durationLabel } from '@/lib/format';
import { send } from '@/lib/server';
import type { CourseDetail, Lesson, PublicUser } from '@/lib/types';

// The deck students learn from, seen from behind: the front card tells what the class is, every lesson is a card under it.
export default function CourseDesk({ course, mentors }: { course: CourseDetail; mentors: PublicUser[] }) {
    const [editing, setEditing] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [removing, setRemoving] = useState<Lesson | null>(null);
    const info = useChange(),
        state = useChange(),
        removal = useChange();
    const path = '/admin/kelas/' + course.id;
    const all = course.lessons.map(pageOf);

    return (
        <DeckPage
            className={'cover-' + course.cover}
            title={course.title}
            text={`${course.mentor.name}, ${amount(course.enrollmentsCount)} peserta`}
            picture={
                <div className="course-picture" aria-hidden>
                    <FigmaArt kind={course.cover} />
                </div>
            }
        >
            <div className="deck">
                <section className="deck-front meet">
                    <Step open={!editing}>
                        <div className="me">
                            <div className="deck-copy">
                                <h2>{course.published ? 'Kelas ini sudah terbit' : 'Masih draf'}</h2>
                                <p>
                                    {course.category}, {course.level.toLowerCase()},{' '}
                                    {durationLabel(course.durationMinutes)}
                                </p>
                                <Brief text={course.description} title="Tentang kelas ini">
                                    <p className="preserve-lines">{course.description}</p>
                                </Brief>
                            </div>
                            <div className="deck-act">
                                {!course.published && (
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => {
                                            state.clear();
                                            setPublishing(true);
                                        }}
                                    >
                                        Terbitkan
                                        <ArrowRight size={18} />
                                    </button>
                                )}
                                <button className="btn btn-secondary" onClick={() => setEditing(true)}>
                                    Ubah info
                                </button>
                            </div>
                        </div>
                        {course.published && (
                            <div className="deck-quiet">
                                <button
                                    type="button"
                                    className="text-link"
                                    onClick={() => {
                                        state.clear();
                                        setPublishing(true);
                                    }}
                                >
                                    Jadikan draf
                                </button>
                            </div>
                        )}
                    </Step>
                    <Step open={editing}>
                        <Form
                            className="stack"
                            key={String(editing)}
                            onSubmit={(event) => {
                                const body = infoOf(event);
                                void info.change(
                                    () => send('put', path, body),
                                    'Info kelasnya tersimpan.',
                                    () => setEditing(false),
                                );
                            }}
                        >
                            <InfoFields course={course} mentors={mentors} />
                            {info.problem}
                            <div className="deck-act">
                                <button className="btn btn-primary" disabled={info.busy} aria-busy={info.busy}>
                                    {info.busy ? 'Menyimpan…' : 'Simpan'}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={info.busy}
                                    onClick={() => {
                                        info.clear();
                                        setEditing(false);
                                    }}
                                >
                                    Batal
                                </button>
                            </div>
                        </Form>
                    </Step>
                </section>
                <Cards label="Materi">
                    <LessonDesk
                        course={course}
                        save={(lessons) => send('put', path + '/materi', { lessons })}
                        onRemove={(lesson) => {
                            removal.clear();
                            setRemoving(lesson);
                        }}
                    />
                </Cards>
            </div>
            <Modal
                open={publishing}
                onClose={() => {
                    if (!state.busy) setPublishing(false);
                }}
                title={course.published ? 'Jadikan draf?' : 'Terbitkan sekarang?'}
            >
                <div className="stack">
                    <Publish
                        item={course}
                        busy={state.busy}
                        problem={state.problem}
                        onNo={() => setPublishing(false)}
                        onYes={() =>
                            state.change(
                                () => send('put', path + '/terbit', { published: !course.published }),
                                course.published ? 'Kelasnya jadi draf.' : 'Kelasnya sudah terbit.',
                                () => setPublishing(false),
                            )
                        }
                    />
                </div>
            </Modal>
            <Modal
                open={!!removing}
                onClose={() => {
                    if (!removal.busy) setRemoving(null);
                }}
                title="Hapus materi ini?"
            >
                <div className="stack">
                    <p>“{removing?.title}” hilang dari kelas, bersama catatan siapa yang sudah menyelesaikannya.</p>
                    {removal.problem}
                    <div className="form-actions">
                        <button className="btn btn-secondary" disabled={removal.busy} onClick={() => setRemoving(null)}>
                            Kembali
                        </button>
                        <button
                            className="btn btn-danger"
                            disabled={removal.busy}
                            aria-busy={removal.busy}
                            onClick={() =>
                                removal.change(
                                    () =>
                                        send('put', path + '/materi', {
                                            lessons: all.filter((item) => item.id !== removing?.id),
                                        }),
                                    'Materinya sudah dihapus.',
                                    () => setRemoving(null),
                                )
                            }
                        >
                            {removal.busy ? 'Menghapus…' : 'Ya, hapus'}
                        </button>
                    </div>
                </div>
            </Modal>
        </DeckPage>
    );
}

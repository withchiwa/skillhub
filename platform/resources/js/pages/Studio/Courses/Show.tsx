import { Link } from '@inertiajs/react';
import { ArrowRight } from '@/components/icons';
import { Cards, DeckPage, FrontNote } from '@/components/deck';
import { FigmaArt } from '@/components/figma-assets';
import { LessonDesk } from '@/components/features/lesson-desk';
import { amount } from '@/lib/format';
import { send } from '@/lib/server';
import type { CourseDetail } from '@/lib/types';
import { useUser } from '@/lib/user';

// One class of the mentor: its lessons, each in a card that opens to be changed, and room for the next one.
export default function MentorClassPage({ course }: { course: CourseDetail }) {
    const user = useUser();
    if (course.mentor.id !== user.id && user.role !== 'admin')
        return (
            <DeckPage page="studio-kelas" text="">
                <div className="deck">
                    <FrontNote art="kelas" title="Kelas ini diajar mentor lain">
                        <Link href="/studio/kelas" className="btn btn-primary">
                            Lihat kelasmu
                            <ArrowRight size={18} />
                        </Link>
                    </FrontNote>
                </div>
            </DeckPage>
        );
    return (
        <DeckPage
            className={'cover-' + course.cover}
            title={course.title}
            text={`${course.lessons.length} materi, ${amount(course.enrollmentsCount)} peserta`}
            picture={
                <div className="course-picture" aria-hidden>
                    <FigmaArt kind={course.cover} />
                </div>
            }
        >
            <div className="deck">
                <section className="deck-front meet">
                    <div className="me">
                        <div className="deck-copy">
                            <h2>{course.published ? 'Kelas ini sudah terbit' : 'Masih draf'}</h2>
                            <p>
                                {course.published
                                    ? 'Yang kamu simpan langsung dilihat peserta.'
                                    : 'Admin yang nanti menerbitkannya.'}
                            </p>
                        </div>
                        <div className="deck-act">
                            <Link className="btn btn-secondary" href={'/belajar/' + course.id}>
                                Lihat sebagai peserta
                            </Link>
                        </div>
                    </div>
                </section>
                <Cards label="Materi">
                    <LessonDesk
                        course={course}
                        save={(lessons) => send('put', `/studio/kelas/${course.id}`, { lessons })}
                    />
                </Cards>
            </div>
        </DeckPage>
    );
}

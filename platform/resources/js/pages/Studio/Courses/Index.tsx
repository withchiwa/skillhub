import { Link } from '@inertiajs/react';
import { CoverArt } from '@/components/ui';
import { Art, PageCover } from '@/components/page-cover';
import { amount } from '@/lib/format';
import type { Course } from '@/lib/types';

// The classes a mentor teaches. The lessons are theirs to write.
export default function MentorClassesPage({ courses }: { courses: Course[] }) {
    return (
        <div className="page-stack">
            <PageCover page="studio-kelas" />
            {courses.length ? (
                <section aria-label="Kelas yang kamu ajar">
                    <div className="tile-grid">
                        {courses.map((course) => (
                            <article className={'tile cover-' + course.cover} key={course.id}>
                                <CoverArt kind={course.cover} />
                                {!course.published && <b className="tile-draft">Draf</b>}
                                <h2>
                                    <Link href={'/studio/kelas/' + course.id}>{course.title}</Link>
                                </h2>
                                <p className="tile-facts">
                                    <span>{course.lessonsCount} materi</span>
                                    <span>{amount(course.enrollmentsCount)} peserta</span>
                                </p>
                            </article>
                        ))}
                    </div>
                </section>
            ) : (
                <div className="nothing">
                    <Art name="kelas" />
                    <h2>Belum ada kelas atas namamu</h2>
                    <p>Begitu admin memberimu kelas, materinya bisa kamu susun di sini.</p>
                </div>
            )}
        </div>
    );
}

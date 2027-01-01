import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { Plus } from '@/components/icons';
import { CoverArt } from '@/components/ui';
import { Art, CoverSearch, PageCover } from '@/components/page-cover';
import { useFirst } from '@/components/more';
import { amount, matches } from '@/lib/format';
import type { Course } from '@/lib/types';
import { drafts, inState, StatePills } from '@/components/admin/parts';

// The shelf students see, with room for one more. Drafts come first, because they still need someone.
function Shelf({ courses, open }: { courses: Course[]; open: boolean }) {
    const { shown, more } = useFirst(courses, 11);
    return (
        <>
            <div className="tile-grid">
                {open && (
                    <Link className="tile tile-add" href="/admin/kelas/baru">
                        <Plus size={34} aria-hidden />
                        <strong>Kelas baru</strong>
                    </Link>
                )}
                {shown.map((course) => (
                    <article className={'tile cover-' + course.cover} key={course.id}>
                        <CoverArt kind={course.cover} />
                        {!course.published && <b className="tile-draft">Draf</b>}
                        <h2>
                            <Link href={'/admin/kelas/' + course.id}>{course.title}</Link>
                        </h2>
                        <p className="tile-facts">
                            <span>{course.lessonsCount} materi</span>
                            <span>{amount(course.enrollmentsCount)} peserta</span>
                        </p>
                    </article>
                ))}
            </div>
            {more}
        </>
    );
}

export default function Courses({ courses }: { courses: Course[] }) {
    const [query, setQuery] = useState('');
    const [state, setState] = useState('');
    const found = drafts(courses)
        .filter(inState(state))
        .filter((course) => matches(query, course.title, course.category, course.mentor.name));
    return (
        <div className="page-stack">
            <PageCover
                page="admin-kelas"
                action={<CoverSearch label="Cari judul atau mentor" value={query} onChange={setQuery} />}
            />
            <StatePills items={courses} value={state} onChange={setState} />
            {found.length || !query ? (
                <section aria-label="Daftar kelas">
                    <Shelf key={query + state} courses={found} open={!query && !state} />
                </section>
            ) : (
                <div className="nothing">
                    <Art name="kelas" />
                    <h2>Belum ada kelas “{query.trim()}”</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setQuery('');
                            setState('');
                        }}
                    >
                        Lihat semua kelas
                    </button>
                </div>
            )}
        </div>
    );
}

import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Check } from '@/components/icons';
import type { Course } from '@/lib/types';
import { useQuery, useUser } from '@/lib/user';
import { matches, shortDuration } from '@/lib/format';
import { CoverArt, ProgressBar } from '@/components/ui';
import { Art, CoverSearch, PageCover } from '@/components/page-cover';
import { WallShelf } from '@/components/empty-scenes';
import { useFirst } from '@/components/more';

export default function ExplorePage({ courses }: { courses: Course[] }) {
    const params = useQuery();
    if (params.get('saved') === '1') return <SavedClasses all={courses} />;
    return <Explore key={params.toString()} all={courses} initialQuery={params.get('q') || ''} />;
}

// One card is one link. Everything else about a class waits on its own page.
function ClassCard({ course }: { course: Course }) {
    return (
        <article className={'tile cover-' + course.cover}>
            <CoverArt kind={course.cover} />
            {course.saved && !course.enrolled && (
                <svg className="tile-saved" viewBox="0 0 26 40" role="img" aria-label="Kamu simpan">
                    <path d="M0 0H26V40L13 30L0 40Z" />
                </svg>
            )}
            <h3>
                <Link href={`/belajar/${course.id}`}>{course.title}</Link>
            </h3>
            {!course.enrolled ? (
                <p className="tile-facts">
                    <span>{course.level}</span>
                    <span>{shortDuration(course.durationMinutes)}</span>
                </p>
            ) : course.progress === 100 ? (
                <p className="course-done">
                    <Check size={15} strokeWidth={3} aria-hidden />
                    Selesai
                </p>
            ) : (
                <div className="course-progress">
                    <ProgressBar value={course.progress} />
                    <strong>{course.progress}%</strong>
                </div>
            )}
        </article>
    );
}

function ClassGrid({ courses }: { courses: Course[] }) {
    const { shown, more } = useFirst(courses, 12);
    return (
        <>
            <div className="tile-grid">
                {shown.map((course) => (
                    <ClassCard key={course.id} course={course} />
                ))}
            </div>
            {more}
        </>
    );
}

function Explore({ all, initialQuery }: { all: Course[]; initialQuery: string }) {
    const user = useUser();
    const [query, setQuery] = useState(initialQuery);
    const [category, setCategory] = useState('');

    if (!all.length)
        return (
            <div className="page-stack">
                <PageCover
                    page="jelajah"
                    action={
                        <>
                            <p className="cover-wait">Kelas pertamanya lagi disiapkan.</p>
                            {user.role === 'admin' && (
                                <Link href="/admin/kelas/baru" className="btn btn-primary">
                                    Buat kelas
                                    <ArrowRight size={18} />
                                </Link>
                            )}
                        </>
                    }
                />
                <WallShelf />
            </div>
        );

    const found = all.filter(
        (course) =>
            (!category || course.category === category) &&
            matches(query, course.title, course.description, course.category, course.level, course.mentor.name),
    );
    // Saved classes come first. Classes already taken stay out of the way below.
    const open = found.filter((course) => !course.enrolled).sort((a, b) => Number(b.saved) - Number(a.saved));
    const taken = found
        .filter((course) => course.enrolled)
        .sort((a, b) => Number(a.progress === 100) - Number(b.progress === 100));
    // Topics only help once the list is longer than a screen.
    const topics = all.length > 8 ? [...new Set(all.map((course) => course.category))] : [];

    return (
        <div className="page-stack">
            <PageCover page="jelajah" action={<CoverSearch label="Cari kelas" value={query} onChange={setQuery} />} />
            {topics.length > 1 && (
                <div className="category-pills" role="group" aria-label="Topik">
                    {['', ...topics].map((topic) => (
                        <button
                            key={topic}
                            className={`pill${category === topic ? ' active' : ''}`}
                            onClick={() => setCategory(topic)}
                            aria-pressed={category === topic}
                        >
                            {topic || 'Semua'}
                        </button>
                    ))}
                </div>
            )}
            {(query || category) && (
                <p className="sr-only" role="status">
                    {found.length} kelas ketemu
                </p>
            )}
            {open.length > 0 && (
                <section aria-label="Kelas yang bisa kamu ambil">
                    <ClassGrid key={query + category} courses={open} />
                </section>
            )}
            {taken.length > 0 && (
                <section>
                    <h2 className="tile-heading">Kelasmu</h2>
                    <ClassGrid courses={taken} />
                </section>
            )}
            {!found.length && (
                <div className="nothing">
                    <Art name="tanya" />
                    <h2>{query ? `Belum ada kelas “${query.trim()}”` : 'Belum ada kelas di topik ini'}</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setQuery('');
                            setCategory('');
                        }}
                    >
                        Lihat semua kelas
                    </button>
                </div>
            )}
        </div>
    );
}

function SavedClasses({ all }: { all: Course[] }) {
    const saved = all.filter((course) => course.saved);
    return (
        <div className="page-stack">
            <PageCover
                page="jelajah"
                title="Kelas yang kamu simpan"
                action={
                    <Link href="/jelajah" className="btn btn-secondary">
                        <ArrowLeft size={18} />
                        Semua kelas
                    </Link>
                }
            />
            {saved.length ? (
                <ClassGrid courses={saved} />
            ) : (
                <div className="nothing">
                    <Art name="tanya" />
                    <h2>Belum ada yang kamu simpan</h2>
                    <p>Buka satu kelas, lalu pencet Simpan.</p>
                </div>
            )}
        </div>
    );
}

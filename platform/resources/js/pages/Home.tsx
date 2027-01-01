import { Head, Link } from '@inertiajs/react';
import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight, Play } from '@/components/icons';
import type { Course, CourseDetail, MentoringBooking, Stats, Workshop } from '@/lib/types';
import { useUser } from '@/lib/user';
import { EmptyState, SectionHeading } from '@/components/ui';
import { CourseCard } from '@/components/course-card';
import { FigmaArt } from '@/components/figma-assets';
import { Art, type ArtName, CoverPaint } from '@/components/page-cover';
import { LessonTrack } from '@/components/lesson-track';
import { DateStub } from '@/components/date-stub';
import { ClassShelf } from '@/components/empty-scenes';
import { durationLabel, formatDate, formatTime } from '@/lib/format';

// Only the places the main menu does not already show, plus the mentor question.
const doors: { href: string; art: ArtName; title: string }[] = [
    { href: '/mentor', art: 'mentor', title: 'Tanya mentor' },
    { href: '/workshop', art: 'workshop', title: 'Ikut workshop' },
    { href: '/tukar-skill', art: 'tukar', title: 'Tukar skill' },
];

// These steps rise once the card at the top has left the screen, so only one of the two asks for attention.
function FirstSteps() {
    const [waiting, setWaiting] = useState(true);
    useEffect(() => {
        const card = document.querySelector('.resume');
        if (!card) return setWaiting(false);
        const bar = document.querySelector<HTMLElement>('.topbar')?.offsetHeight ?? 0;
        const observer = new IntersectionObserver((entries) => setWaiting(entries[entries.length - 1].isIntersecting), {
            rootMargin: `-${bar}px 0px 0px`,
        });
        observer.observe(card);
        return () => observer.disconnect();
    }, []);
    return (
        <section className="path" data-waiting={waiting || undefined}>
            <h2>Empat langkah ke portofoliomu</h2>
            <ol>
                <li aria-current="step">
                    <Art name="salam" />
                    <Link href="/jelajah">
                        <i>1</i>
                        <span>Ikuti kelas pertamamu</span>
                    </Link>
                </li>
                <li>
                    <div>
                        <i>2</i>
                        <span>Selesaikan satu materi</span>
                    </div>
                </li>
                <li>
                    <div>
                        <i>3</i>
                        <span>Kirim satu karya</span>
                    </div>
                </li>
                <li>
                    <Art name="karya" />
                    <div>
                        <i>4</i>
                        <span>Pasang di portofolio</span>
                    </div>
                </li>
            </ol>
        </section>
    );
}

interface Props {
    stats: Stats;
    // The last seven days, today at the end.
    activity: { date: string; lessons: number; minutes: number }[];
    recommendations: Course[];
    enrolledCourses: Course[];
    upcomingMentoring: MentoringBooking[];
    upcomingWorkshops: Workshop[];
    // The class that somebody is in the middle of.
    current: CourseDetail | null;
}

export default function HomePage(data: Props) {
    const user = useUser();
    const activeCourse = data.current;
    const lessons = activeCourse?.lessons || [];
    const completedLessons = lessons.filter((lesson) => lesson.completed).length;
    const nextLesson = lessons.find((lesson) => !lesson.completed);
    const finished = activeCourse?.progress === 100;
    const allCourses = [...data.recommendations, ...data.enrolledCourses].filter(
        (course, index, courses) => courses.findIndex((item) => item.id === course.id) === index,
    );
    const recommendations = allCourses.filter((course) => course.id !== activeCourse?.id).slice(0, 3);
    const upcoming = [
        ...data.upcomingMentoring.map((item) => ({
            id: item.id,
            type: 'mentoring',
            title: item.topic,
            subtitle: `Mentoring sama ${item.mentor.id === user.id ? item.student.name : item.mentor.name}`,
            startAt: item.startAt,
            href: '/jadwal',
        })),
        ...data.upcomingWorkshops.map((item) => ({
            id: item.id,
            type: 'workshop',
            title: item.title,
            subtitle: 'Workshop',
            startAt: item.startAt,
            href: `/workshop/${item.id}`,
        })),
    ].sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
    const next = upcoming[0];
    const weekLessons = data.activity.reduce((total, item) => total + item.lessons, 0);
    const weekday = (date: string) =>
        formatDate(`${date.slice(0, 10)}T12:00:00+07:00`, {
            weekday: 'short',
            day: undefined,
            month: undefined,
            year: undefined,
        });

    return (
        <div className="page-stack home-page">
            <Head title="Beranda" />
            <section className="home-hero" aria-label="Jalur belajarmu">
                <CoverPaint />
                <div className="home-hello">
                    <h1>
                        Halo, <span>{user.name.split(' ')[0]}!</span>
                    </h1>
                    <p>
                        {formatDate(new Date(), {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: undefined,
                        }).replace(/(\d) /, '$1\u00a0')}
                    </p>
                </div>
                <div className="home-hero-art">
                    <FigmaArt kind="studio" />
                </div>
                <div className="resume">
                    <div className="resume-copy">
                        {activeCourse ? (
                            <>
                                <h2>
                                    <Link href={`/belajar/${activeCourse.id}`}>{activeCourse.title}</Link>
                                </h2>
                                <p>
                                    {finished ? (
                                        'Semua materi sudah selesai.'
                                    ) : nextLesson ? (
                                        <>
                                            Berikutnya <strong>{nextLesson.title}</strong>, {nextLesson.durationMinutes}
                                            {'\u00a0'}menit
                                        </>
                                    ) : (
                                        `${activeCourse.category}, ${durationLabel(activeCourse.durationMinutes)}`
                                    )}
                                </p>
                                <LessonTrack total={activeCourse.lessonsCount} done={completedLessons} />
                                <Link
                                    href={`/belajar/${activeCourse.id}${finished ? '' : '?materi=lanjut'}`}
                                    className="btn btn-primary"
                                >
                                    <Play size={16} fill="var(--coral)" />
                                    {finished ? 'Buka lagi' : 'Lanjut belajar'}
                                </Link>
                            </>
                        ) : (
                            <>
                                <h2>Rak kelasmu masih kosong</h2>
                                <p>Kelas yang kamu ikuti nanti berjejer di sini.</p>
                                {recommendations.length > 0 && (
                                    <Link href="/jelajah" className="btn btn-primary">
                                        Pilih kelas
                                        <ArrowRight size={18} />
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                    <ClassShelf
                        classes={
                            !activeCourse
                                ? undefined
                                : [
                                      activeCourse,
                                      ...data.enrolledCourses.filter((course) => course.id !== activeCourse.id),
                                  ]
                                      .slice(0, 8)
                                      .map((course) => course.cover)
                        }
                    />
                </div>
            </section>

            {(activeCourse || next) && (
                <div className="home-week">
                    <section className="home-agenda">
                        <SectionHeading
                            title="Agenda terdekat"
                            href="/jadwal"
                            linkText={upcoming.length > 1 ? `${upcoming.length - 1} jadwal lagi` : 'Jadwalku'}
                        />
                        {next ? (
                            <Link href={next.href} className="ticket" data-type={next.type}>
                                <DateStub date={next.startAt} />
                                <div className="ticket-body">
                                    <h3>{next.title}</h3>
                                    <p>
                                        {next.subtitle}, {formatTime(next.startAt)}
                                    </p>
                                </div>
                                <ArrowRight size={18} aria-hidden />
                            </Link>
                        ) : (
                            <div className="home-free">
                                <Art name="pesawat" />
                                <div>
                                    <h3>Minggu ini kosong</h3>
                                    <p>
                                        Cari <Link href="/workshop">workshop</Link> atau{' '}
                                        <Link href="/mentor">ngobrol sama mentor</Link>.
                                    </p>
                                </div>
                            </div>
                        )}
                    </section>
                    <section className="home-rhythm">
                        <SectionHeading title="7 hari terakhir" />
                        <ol className="paws" aria-label={`${weekLessons} materi selesai dalam tujuh hari terakhir`}>
                            {data.activity.map((day) => (
                                <li
                                    key={day.date}
                                    data-active={day.lessons > 0}
                                    aria-label={`${formatDate(day.date)}: ${day.lessons} materi`}
                                >
                                    <i style={{ '--count': Math.min(day.lessons, 4) } as CSSProperties}>
                                        {day.lessons > 0 && <Art name="paw" />}
                                    </i>
                                    <span>{weekday(day.date)}</span>
                                </li>
                            ))}
                        </ol>
                        <p className="home-tally">
                            {weekLessons ? (
                                <>
                                    <strong>{weekLessons} materi</strong> selesai.
                                </>
                            ) : (
                                'Belum ada materi yang selesai.'
                            )}
                        </p>
                    </section>
                </div>
            )}

            <section>
                <div className="shelf-heading">
                    <h2>{data.stats.enrolledCourses ? 'Habis ini belajar apa?' : 'Mulai dari yang ini'}</h2>
                    <Link href="/jelajah" className="text-link">
                        Semua kelas
                        <ArrowRight size={16} />
                    </Link>
                </div>
                {recommendations.length ? (
                    <div className="shelf">
                        {recommendations.map((course, index) => (
                            <CourseCard key={course.id} course={course} layout={index ? 'row' : 'feature'} />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        art="kelas"
                        title="Kelasnya lagi disiapkan"
                        description={
                            user.role === 'admin'
                                ? 'Tambahkan kelas dan materi pertama lewat halaman Administrasi.'
                                : 'Kelas baru muncul di sini setelah diterbitkan.'
                        }
                        action={
                            user.role === 'admin' ? (
                                <Link href="/admin/kelas" className="btn btn-primary">
                                    Kelola kelas
                                </Link>
                            ) : undefined
                        }
                    />
                )}
            </section>

            <nav className="doors" aria-label="Ruang lain">
                {doors.map((door) => (
                    <Link key={door.href} href={door.href} className={'door door-' + door.art}>
                        <strong>{door.title}</strong>
                        <Art name={door.art} />
                    </Link>
                ))}
            </nav>

            {!activeCourse && <FirstSteps />}
        </div>
    );
}

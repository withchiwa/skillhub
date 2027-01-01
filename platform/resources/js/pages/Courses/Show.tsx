import { Head, router } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { Avatar } from '@/components/ui';
import { FigmaArt, FigmaIcon } from '@/components/figma-assets';
import { Play } from '@/components/icons';
import { Brief } from '@/components/brief';
import { LessonTrack } from '@/components/lesson-track';
import { Art, CoverPaint } from '@/components/page-cover';
import { Says } from '@/components/says';
import { durationLabel } from '@/lib/format';
import { keptLesson } from '@/lib/answers';
import { move, within } from '@/lib/motion';
import { messageOf, send } from '@/lib/server';
import type { CourseDetail, Lesson } from '@/lib/types';
import { useQuery, useUser } from '@/lib/user';
import { Deck } from '@/components/classroom/lesson-deck';
import { NextStep, Work } from '@/components/classroom/work';

// Two screens at one address: the class itself, for getting in, and the lesson (?materi=3), for doing the work.
export default function LearningPage({ course: latest }: { course: CourseDetail }) {
    const step = useQuery().get('materi');
    const user = useUser();
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState('');
    // While a change turns to another screen, this one stays the way it was until then.
    const [held, setHeld] = useState<{ course: CourseDetail; step: string | null } | null>(null);
    const course = held?.step === step ? held.course : latest;
    if (held && held.step !== step) setHeld(null);
    const cameFromClass = useRef(false);
    const { lessons } = course;
    const canRead = course.enrolled || user.role === 'admin' || course.mentor.id === user.id;

    // Everything is here already, so only the address changes and nothing is loaded.
    function show(to: string, type: 'enter' | 'ahead' | 'back') {
        // That screen is open already, so nothing would turn and the held one would stay.
        if (to === step) return setHeld(null);
        const visit = {
            url: window.location.pathname + '?materi=' + to,
            preserveState: true,
            viewTransition: within(type),
        };
        if (step) return router.replace(visit);
        cameFromClass.current = true;
        router.push(visit);
    }
    function leave() {
        const visit = { url: window.location.pathname, preserveState: true };
        if (!cameFromClass.current) return router.replace({ ...visit, viewTransition: within('leave') });
        cameFromClass.current = false;
        // The browser remembers the class as it was before the lessons, so it gets to know what changed since.
        void move(
            () =>
                new Promise<void>((resolve) => {
                    const stop = router.on('navigate', () => {
                        stop();
                        router.replace({
                            ...visit,
                            props: (props) => ({ ...props, course }),
                            preserveScroll: true,
                            onFinish: () => resolve(),
                        });
                    });
                    window.history.back();
                }),
            'leave',
        );
    }
    /** Keeps this screen until the next one is ready to take its place. */
    async function keep(change: () => Promise<{ course: CourseDetail }>) {
        setHeld({ course, step });
        try {
            return (await change()).course;
        } catch (cause) {
            setHeld(null);
            throw cause;
        }
    }
    async function run(change: () => Promise<unknown>) {
        if (busy) return;
        setBusy(true);
        setFormError('');
        try {
            await change();
        } catch (cause) {
            setFormError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }
    const enroll = () =>
        run(async () => {
            const taken = await keep(() => send('post', `/belajar/${course.id}/ikut`));
            if (taken.lessons.length) show('1', 'enter');
            else setHeld(null);
        });
    const toggleSaved = () => run(() => send('put', `/belajar/${course.id}/simpan`, { saved: !course.saved }));
    async function mark(lesson: Lesson, completed: boolean) {
        setBusy(true);
        try {
            return await keep(() => send('put', `/materi/${lesson.id}/selesai`, { completed }));
        } finally {
            setBusy(false);
        }
    }

    if (step && canRead)
        return (
            <>
                <Head title={course.title} />
                <Work
                    course={course}
                    step={step}
                    onTurn={(to, back) => show(to, back ? 'back' : 'ahead')}
                    onMark={mark}
                    onLeave={leave}
                />
            </>
        );

    const finished = course.enrolled && course.progress === 100;
    const left = lessons.filter((lesson) => !lesson.completed);
    const now = course.enrolled ? left[0] : undefined;
    const facts = finished
        ? `Semua ${lessons.length} materi selesai`
        : left.length < lessons.length
          ? `${left.length} materi lagi, ${durationLabel(left.reduce((sum, lesson) => sum + lesson.durationMinutes, 0))}`
          : lessons.length
            ? `${course.level}, ${lessons.length} materi, ${durationLabel(course.durationMinutes)}`
            : course.level;
    // Back to the screen where someone stopped.
    const open = (lesson: Lesson) => {
        const part = lesson.completed ? 1 : keptLesson(user.id, lesson.id)?.part || 1;
        show(lessons.indexOf(lesson) + 1 + (part > 1 ? '.' + part : ''), 'enter');
    };
    const start = () => (now ? open(now) : canRead && lessons[0] ? open(lessons[0]) : enroll());
    return (
        <div className={'page-stack deck-page cover-' + course.cover}>
            <Head title={course.title} />
            <header className="page-cover deck-cover">
                <CoverPaint />
                <div className="page-cover-copy">
                    <h1>{course.title}</h1>
                    <p>
                        {!course.published && 'Draf. '}
                        {facts
                            .split(', ')
                            .map((fact) => fact.replaceAll(' ', '\u00a0'))
                            .join(', ')}
                    </p>
                </div>
                <div className="page-cover-art course-picture">
                    {finished ? <Art name="salam" /> : <FigmaArt kind={course.cover} />}
                </div>
            </header>
            <Deck lessons={lessons} now={now} locked={!canRead} onOpen={open}>
                {finished ? (
                    <div className="deck-copy">
                        <h2>Kelas ini tuntas!</h2>
                        <NextStep />
                    </div>
                ) : (
                    <>
                        {now ? (
                            <div className="deck-copy">
                                <h2>{now.title}</h2>
                                <p>
                                    Materi {lessons.indexOf(now) + 1}, {now.durationMinutes}
                                    {'\u00a0'}menit
                                </p>
                                <LessonTrack total={lessons.length} done={lessons.length - left.length} />
                            </div>
                        ) : (
                            <div className="deck-copy">
                                <h2 className="sr-only">Tentang kelas ini</h2>
                                <Brief text={course.description} title="Tentang kelas ini">
                                    <Says mentor={course.mentor} note="mentormu di kelas ini">
                                        <p className="preserve-lines">{course.description}</p>
                                    </Says>
                                </Brief>
                                <p className="deck-mentor">
                                    <Avatar name={course.mentor.name} size={38} />
                                    <span>
                                        Bareng <strong>{course.mentor.name}</strong>
                                    </span>
                                </p>
                            </div>
                        )}
                        <div className="deck-act">
                            {formError && (
                                <p className="form-error" role="alert">
                                    {formError}
                                </p>
                            )}
                            {lessons.length ? (
                                <button className="btn btn-primary" aria-busy={busy} onClick={start}>
                                    <Play size={18} fill="var(--coral)" aria-hidden />
                                    {left.length < lessons.length ? 'Lanjut belajar' : 'Mulai belajar'}
                                </button>
                            ) : (
                                <p>Materinya lagi disiapkan.</p>
                            )}
                            {!course.enrolled && (
                                <button
                                    className="save-class"
                                    aria-label="Simpan kelas"
                                    title="Simpan kelas"
                                    aria-pressed={course.saved}
                                    aria-busy={busy}
                                    onClick={toggleSaved}
                                >
                                    <FigmaIcon name="save" size={22} />
                                </button>
                            )}
                        </div>
                    </>
                )}
            </Deck>
        </div>
    );
}

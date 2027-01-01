import { Link, usePage } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Check, X } from '@/components/icons';
import { EmptyState } from '@/components/ui';
import { LessonTrack } from '@/components/lesson-track';
import { Art } from '@/components/page-cover';
import { checked, fresh, PartContent, QuestionBoard, retried, shown, Verdict } from '@/components/lesson';
import { ProjectDialog } from '@/components/features/project-dialog';
import { useClock } from '@/components/features/use-clock';
import { answered, keepLesson, keptLesson, type Answer } from '@/lib/answers';
import { parseLesson, type Question } from '@/lib/lesson';
import { messageOf } from '@/lib/server';
import type { CourseDetail, Lesson, Project, Submission } from '@/lib/types';
import { useUser } from '@/lib/user';

/** The project that belongs to a class, and what somebody handed in for it. */
interface Exercise {
    project: Project | null;
    submission: Submission | null;
    [name: string]: unknown;
}

// What to do once every lesson is done: the project of the class, or another class.
export function NextStep() {
    const { project, submission } = usePage<Exercise>().props;
    // The dialog belongs to the page, not to the card this may stand in.
    const [page, setPage] = useState<Element | null>(null);
    const now = useClock();
    const open = !!project && (!!submission || !project.dueAt || new Date(project.dueAt).getTime() > now);
    return (
        <div className="next-step">
            <p>
                {submission
                    ? 'Karyamu juga sudah terkirim.'
                    : open
                      ? 'Sekarang praktikkan di proyeknya.'
                      : 'Siap untuk yang berikutnya?'}
            </p>
            {open ? (
                <button
                    className="btn btn-primary"
                    aria-haspopup="dialog"
                    onClick={(event) => setPage(event.currentTarget.closest('.page-stack, .work'))}
                >
                    {submission ? 'Lihat karyaku' : 'Buka proyeknya'}
                    <ArrowRight size={18} />
                </button>
            ) : (
                <Link className="btn btn-primary" href="/jelajah">
                    Pilih kelas lain
                    <ArrowRight size={18} />
                </Link>
            )}
            {page &&
                project &&
                createPortal(
                    <ProjectDialog
                        inClass
                        project={project}
                        submission={submission || undefined}
                        onClose={() => setPage(null)}
                    />,
                    page,
                )}
        </div>
    );
}

// The screen for doing the work. A lesson is a row of short screens: something to read or play with, or one question.
// The menus of the site step aside until it closes. `step` is "3" or, further into that lesson, "3.2".
export function Work({
    course,
    step,
    onTurn,
    onMark,
    onLeave,
}: {
    course: CourseDetail;
    step: string;
    onTurn: (step: string, back?: boolean) => void;
    onMark: (lesson: Lesson, completed: boolean) => Promise<CourseDetail>;
    onLeave: () => void;
}) {
    const { lessons } = course;
    const user = useUser();
    const [number, place] = step.split('.');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const heading = useRef<HTMLHeadingElement>(null);
    const finished = course.enrolled && course.progress === 100;
    const lesson: Lesson | undefined =
        lessons[Number(number) - 1] || (finished ? undefined : lessons.find((item) => !item.completed) || lessons[0]);
    const index = lesson ? lessons.indexOf(lesson) : lessons.length;
    const canComplete = course.enrolled && course.published;
    const learning = canComplete && !lesson?.completed;
    const isLast = lessons.every((item) => item.completed || item === lesson);
    const parts = useMemo(() => parseLesson(lesson?.content || '').filter((part) => !part.problem), [lesson?.content]);
    const at = Math.min(Math.max(Number(place) || 1, 1), Math.max(parts.length, 1)) - 1;
    const part = parts[at];
    const question = part?.question;

    // Answers belong to one lesson. Another lesson starts with its own.
    const [desk, setDesk] = useState<{ lesson?: string; answers: Record<string, Answer> }>({ answers: {} });
    if (desk.lesson !== lesson?.id)
        setDesk({ lesson: lesson?.id, answers: (learning && lesson && keptLesson(user.id, lesson.id)?.answers) || {} });
    const answer = question && (desk.answers[question.ask] || fresh(question));
    const setAnswer = (next: Answer) =>
        question && setDesk((known) => ({ ...known, answers: { ...known.answers, [question.ask]: next } }));
    useEffect(() => {
        if (learning && lesson && desk.lesson === lesson.id)
            keepLesson(user.id, lesson.id, { part: at + 1, answers: desk.answers });
    }, [learning, lesson, desk, at, user.id]);

    const go = (target: number, back = false) => onTurn(`${index + 1}${target ? '.' + (target + 1) : ''}`, back);
    const open = (target: Lesson | undefined) => {
        const to = target ? lessons.findIndex((item) => item.id === target.id) : lessons.length;
        onTurn(target ? String(to + 1) : 'selesai', to < index);
    };

    // Every screen starts at its first line.
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        heading.current?.focus({ preventScroll: true });
        setError('');
    }, [lesson?.id, at]);

    async function mark(completed: boolean) {
        if (!lesson || busy) return;
        setBusy(true);
        setError('');
        try {
            const updated = await onMark(lesson, completed);
            keepLesson(user.id, lesson.id, null);
            const left = updated.lessons.filter((item) => !item.completed);
            open(completed ? left.find((item) => updated.lessons.indexOf(item) > index) || left[0] : lesson);
        } catch (cause) {
            setError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }
    const last = at >= parts.length - 1;
    const goOn = () =>
        !last
            ? go(at + 1)
            : lesson && learning
              ? mark(true)
              : open(lessons[index + 1] || (finished ? undefined : lessons.find((item) => !item.completed)));
    // The big button always holds the one next thing to do.
    const ready = !!question && !!answer && answered(question, answer.given);
    const check = () => {
        if (question && answer?.state === 'open' && ready) setAnswer(checked(question, answer));
    };
    const asking = question && answer?.state === 'open' && (ready || learning);
    const ends = last && !canComplete && index === lessons.length - 1;
    const act = asking
        ? { label: question.kind === 'tulis' ? 'Bandingkan' : 'Cek jawaban', run: check, off: !ready }
        : question && answer?.state === 'wrong'
          ? { label: 'Coba lagi', run: () => setAnswer(retried(question, answer)) }
          : ends
            ? { label: 'Tutup', run: onLeave }
            : {
                  label:
                      question && answer?.state === 'open'
                          ? 'Lewati'
                          : !last || !learning
                            ? 'Lanjut'
                            : isLast
                              ? 'Selesaikan kelas'
                              : 'Selesai, lanjut',
                  run: goOn,
              };
    const verdict = question && answer && answer.state !== 'open' ? answer.state : undefined;
    // The words stay while the foot closes again.
    const [said, setSaid] = useState<{ question: Question; state: Answer['state'] } | null>(null);
    if (question && verdict && (said?.question !== question || said.state !== verdict))
        setSaid({ question, state: verdict });

    return (
        <div className="work">
            <header>
                <button className="icon-button" onClick={onLeave} aria-label="Keluar ke halaman kelas">
                    <X size={24} />
                </button>
                <LessonTrack
                    label="Bagian selesai"
                    total={Math.max(parts.length, 1)}
                    done={
                        lesson
                            ? at + (question && answer && ['right', 'shown'].includes(answer.state) ? 1 : 0)
                            : Math.max(parts.length, 1)
                    }
                />
            </header>
            <h1 className="sr-only">{course.title}</h1>
            {lesson ? (
                <>
                    <article key={lesson.id + at}>
                        <h2 ref={heading} tabIndex={-1} className={at ? 'sr-only' : undefined}>
                            {lesson.title}
                        </h2>
                        {!at && (
                            <p className="work-count">
                                Materi {index + 1} dari {lessons.length}, {lesson.durationMinutes} menit
                            </p>
                        )}
                        {question && answer ? (
                            <QuestionBoard
                                question={question}
                                answer={answer}
                                onChange={(given) => setAnswer({ given, state: 'open' })}
                                onEnter={check}
                            />
                        ) : (
                            part && <PartContent part={part} />
                        )}
                        {last && lesson.completed && canComplete && (
                            <p className="work-done">
                                <Check size={17} strokeWidth={3} aria-hidden />
                                Sudah selesai.
                                <button className="text-link" aria-busy={busy} onClick={() => mark(false)}>
                                    Batalkan
                                </button>
                            </p>
                        )}
                    </article>
                    <footer data-state={verdict}>
                        <div className="step" data-open={!!verdict} inert={!verdict}>
                            <div>
                                {question && said?.question === question && (
                                    <>
                                        <Verdict key={said.state} question={question} state={said.state} />
                                        {said.state === 'wrong' && (
                                            <button className="text-link" onClick={() => setAnswer(shown(question))}>
                                                Lihat jawabannya
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                        {error && (
                            <p className="form-error" role="alert">
                                {error}
                            </p>
                        )}
                        {(at > 0 || index > 0) && (
                            <button
                                className="btn btn-secondary"
                                aria-label={at ? 'Bagian sebelumnya' : 'Materi sebelumnya'}
                                onClick={() => (at ? go(at - 1, true) : open(lessons[index - 1]))}
                            >
                                <ArrowLeft size={20} />
                            </button>
                        )}
                        <button
                            className="btn btn-primary"
                            aria-busy={busy}
                            disabled={asking && !ready}
                            onClick={act.run}
                        >
                            {act.label}
                            {act.label !== 'Tutup' && !asking && <ArrowRight size={18} />}
                        </button>
                    </footer>
                </>
            ) : lessons.length ? (
                <article className="work-end">
                    <Art name="salam" />
                    <h2 ref={heading} tabIndex={-1}>
                        Kelas ini tuntas!
                    </h2>
                    <NextStep />
                </article>
            ) : (
                <article className="work-end">
                    <EmptyState art="kelas" title="Materinya lagi disiapkan" description="Coba buka lagi nanti." />
                </article>
            )}
        </div>
    );
}

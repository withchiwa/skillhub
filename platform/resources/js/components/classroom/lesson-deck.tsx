import type { CSSProperties, ReactNode } from 'react';
import { Check, Play } from '@/components/icons';
import type { Lesson } from '@/lib/types';

// The class as a deck of cards. The front card holds the one thing to do now. Every lesson keeps its own place under it and only changes colour once it is finished.
export function Deck({
    children,
    lessons,
    now,
    locked,
    onOpen,
}: {
    children: ReactNode;
    lessons: Lesson[];
    now?: Lesson;
    locked: boolean;
    onOpen: (lesson: Lesson) => void;
}) {
    return (
        <div className="deck">
            <section className="deck-front">{children}</section>
            {lessons.length > 0 && (
                <ol className="deck-list" aria-label="Semua materi">
                    {lessons.map((lesson, index) => {
                        const current = lesson === now;
                        const inside = (
                            <>
                                <b>
                                    {current ? (
                                        <Play size={20} fill="var(--coral)" aria-hidden />
                                    ) : lesson.completed ? (
                                        <Check size={20} strokeWidth={3.4} aria-label="Selesai" />
                                    ) : (
                                        index + 1
                                    )}
                                </b>
                                <span>{lesson.title}</span>
                                <small>{lesson.durationMinutes} menit</small>
                            </>
                        );
                        return (
                            <li
                                key={lesson.id}
                                data-state={current ? 'now' : lesson.completed ? 'done' : undefined}
                                style={{ zIndex: lessons.length - index, '--at': Math.min(index, 3) } as CSSProperties}
                            >
                                <div>
                                    {locked ? (
                                        <div className="deck-row">{inside}</div>
                                    ) : (
                                        <button
                                            className="deck-row"
                                            aria-current={current ? 'step' : undefined}
                                            onClick={() => onOpen(lesson)}
                                        >
                                            {inside}
                                        </button>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}

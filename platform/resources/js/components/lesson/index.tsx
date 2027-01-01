import { useState } from 'react';
import { LessonContent } from '../features/lesson-content';
import { again, answered, blank, marks, solution, type Answer } from '../../lib/answers';
import { parseLesson, type Part, type Question } from '../../lib/lesson';
import { QuestionBoard, Verdict } from './questions';
import { LessonWidget } from './widgets';

export { QuestionBoard, Verdict };

export const PartContent = ({ part }: { part: Part }) => (
    <>
        {part.blocks.map((block, at) =>
            'text' in block ? (
                <LessonContent key={at} content={block.text} />
            ) : (
                <LessonWidget key={at} widget={block.widget} />
            ),
        )}
    </>
);

// The life of one answer: fill in, check, try again or look.
export const fresh = (question: Question): Answer => ({ given: blank(question), state: 'open' });
export const checked = (question: Question, answer: Answer): Answer => ({
    ...answer,
    state: question.kind === 'tulis' ? 'shown' : marks(question, answer.given).every(Boolean) ? 'right' : 'wrong',
});
export const retried = (question: Question, answer: Answer): Answer => ({
    given: again(question, answer.given),
    state: 'open',
});
export const shown = (question: Question): Answer => ({ given: solution(question), state: 'shown' });

function Trial({ question }: { question: Question }) {
    const [answer, setAnswer] = useState(() => fresh(question));
    const check = () => {
        if (answered(question, answer.given)) setAnswer(checked(question, answer));
    };
    return (
        <>
            <QuestionBoard
                question={question}
                answer={answer}
                onChange={(given) => setAnswer({ given, state: 'open' })}
                onEnter={check}
            />
            {answer.state !== 'open' && (
                <div className="trial-verdict" data-state={answer.state}>
                    <Verdict question={question} state={answer.state} />
                </div>
            )}
            <p className="trial-act">
                {answer.state === 'open' ? (
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={!answered(question, answer.given)}
                        onClick={check}
                    >
                        Cek jawaban
                    </button>
                ) : (
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setAnswer(fresh(question))}
                    >
                        Ulangi
                    </button>
                )}
            </p>
        </>
    );
}

// Every screen of a lesson below each other, for whoever writes it.
export function LessonPreview({ content }: { content: string }) {
    const parts = parseLesson(content);
    return (
        <ol className="lesson-preview">
            {parts.map((part, at) => (
                <li key={at + (part.question?.ask || '')}>
                    {part.problem ? (
                        <p className="form-error">{part.problem}</p>
                    ) : part.question ? (
                        <Trial question={part.question} />
                    ) : (
                        <PartContent part={part} />
                    )}
                </li>
            ))}
        </ol>
    );
}

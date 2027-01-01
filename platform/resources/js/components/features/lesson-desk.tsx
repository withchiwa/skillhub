import { useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Plus } from '../icons';
import { Field, Form, Modal } from '../ui';
import { NumberField } from '../controls';
import { FoldCard } from '../deck';
import { LessonPreview } from '../lesson';
import { questionTemplates, TemplateTiles, widgetTemplates } from '../lesson/templates';
import { durationLabel } from '../../lib/format';
import type { CourseDetail, Lesson } from '../../lib/types';
import { useChange } from './use-change';
import { valuesOf } from '@/lib/form';

// Writing the lessons of a class. Admins do it for every class, mentors for their own.
export type Page = Pick<Lesson, 'title' | 'content' | 'durationMinutes'> & { id?: string };
export const pageOf = ({ id, title, content, durationMinutes }: Lesson): Page => ({
    id,
    title,
    content,
    durationMinutes,
});
export const written = (event: FormEvent<HTMLFormElement>): Page => {
    const read = valuesOf(event);
    return { title: read('title'), content: read('content'), durationMinutes: Number(read('minutes')) };
};

// The text of a lesson, with every kind of question and picture one tap away, and a look at what students will get.
function LessonWriter({ value }: { value?: string }) {
    const text = useRef<HTMLTextAreaElement>(null);
    const [shown, setShown] = useState<{ what: 'add' | 'look'; page: Element; content: string } | null>(null);
    const show = (what: 'add' | 'look') => {
        const page = text.current?.closest('.page-stack');
        if (page) setShown({ what, page, content: text.current!.value });
    };
    function put(piece: string) {
        const area = text.current!,
            at = area.selectionEnd,
            { value: all } = area;
        // A block stands on lines of its own.
        const before = !at || all.slice(0, at).endsWith('\n\n') ? '' : all[at - 1] === '\n' ? '\n' : '\n\n',
            after = !all.slice(at) ? '' : all.slice(at).startsWith('\n\n') ? '' : all[at] === '\n' ? '\n' : '\n\n';
        setShown(null);
        requestAnimationFrame(() => {
            area.focus();
            area.setRangeText(before + piece + after, at, at, 'end');
            const start = at + before.length;
            area.setSelectionRange(start, start + piece.length);
            area.scrollTop = (area.scrollHeight * start) / Math.max(area.value.length, 1) - 60;
        });
    }
    return (
        <div className="writer">
            <Field label="Isi materi" hint="Baris kosong memisahkan paragraf. Baris --- memulai layar baru.">
                <textarea
                    ref={text}
                    className="textarea"
                    name="content"
                    defaultValue={value}
                    required
                    minLength={20}
                    maxLength={30000}
                    rows={14}
                    spellCheck={false}
                    placeholder="Penjelasan, contoh, dan latihan yang bisa langsung dicoba…"
                />
            </Field>
            <div className="writer-act">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => show('add')}>
                    <Plus size={17} aria-hidden />
                    Sisipkan
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => show('look')}>
                    Lihat hasilnya
                </button>
            </div>
            {shown &&
                createPortal(
                    <Modal
                        open
                        wide
                        onClose={() => setShown(null)}
                        title={shown.what === 'add' ? 'Mau sisipkan apa?' : 'Yang dilihat mahasiswa'}
                    >
                        {shown.what === 'add' ? (
                            <div className="tile-groups">
                                <TemplateTiles title="Pertanyaan" items={questionTemplates} onPick={put} />
                                <TemplateTiles title="Bacaan" items={widgetTemplates} onPick={put} />
                            </div>
                        ) : shown.content.trim() ? (
                            <LessonPreview content={shown.content} />
                        ) : (
                            <p>Tulis isinya dulu, nanti hasilnya muncul di sini.</p>
                        )}
                    </Modal>,
                    shown.page,
                )}
        </div>
    );
}

export const LessonFields = ({ lesson }: { lesson?: Lesson }) => (
    <>
        <div className="form-grid lesson-head">
            <Field label="Judul materi">
                <input
                    className="input"
                    name="title"
                    defaultValue={lesson?.title}
                    required
                    minLength={3}
                    maxLength={160}
                    placeholder="Apa itu desain antarmuka?"
                />
            </Field>
            <Field label="Lama belajar">
                <NumberField
                    name="minutes"
                    defaultValue={lesson?.durationMinutes ?? 15}
                    min={1}
                    max={480}
                    unit="menit"
                    required
                />
            </Field>
        </div>
        <LessonWriter value={lesson?.content} />
    </>
);

// One lesson, folded until someone wants to change it. It is saved on its own.
function LessonCard({
    course,
    at,
    save,
    onRemove,
}: {
    course: CourseDetail;
    at: number;
    save: (lessons: Page[]) => Promise<unknown>;
    onRemove?: () => void;
}) {
    const lesson = course.lessons[at];
    const { busy, change, problem } = useChange();
    const all = course.lessons.map(pageOf);
    function move(step: number) {
        const next = [...all];
        [next[at], next[at + step]] = [next[at + step], next[at]];
        void change(() => save(next), 'Urutannya berubah.');
    }
    return (
        <FoldCard
            at={at}
            state="read"
            lead={<b>{at + 1}</b>}
            title={lesson.title}
            note={durationLabel(lesson.durationMinutes)}
        >
            <Form
                className="stack"
                onSubmit={(event) => {
                    const page = written(event);
                    void change(
                        () => save(all.map((item, i) => (i === at ? { ...page, id: lesson.id } : item))),
                        'Materinya tersimpan.',
                    );
                }}
            >
                <LessonFields lesson={lesson} />
                {problem}
                <div className="deck-act">
                    <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                        {busy ? 'Menyimpan…' : 'Simpan materi'}
                    </button>
                </div>
                <div className="deck-quiet">
                    {at > 0 && (
                        <button type="button" className="text-link" disabled={busy} onClick={() => move(-1)}>
                            Pindah ke atas
                        </button>
                    )}
                    {at < all.length - 1 && (
                        <button type="button" className="text-link" disabled={busy} onClick={() => move(1)}>
                            Pindah ke bawah
                        </button>
                    )}
                    {onRemove && all.length > 1 && (
                        <button type="button" className="text-link" disabled={busy} onClick={onRemove}>
                            Hapus
                        </button>
                    )}
                </div>
            </Form>
        </FoldCard>
    );
}

// Every lesson as a card, with an empty one at the end for the next. Whoever may not remove lessons leaves onRemove out.
export function LessonDesk({
    course,
    save,
    onRemove,
}: {
    course: CourseDetail;
    save: (lessons: Page[]) => Promise<unknown>;
    onRemove?: (lesson: Lesson) => void;
}) {
    const adding = useChange();
    const all = course.lessons.map(pageOf);
    return (
        <>
            {course.lessons.map((lesson, at) => (
                <LessonCard
                    key={lesson.id}
                    course={course}
                    at={at}
                    save={save}
                    onRemove={onRemove && (() => onRemove(lesson))}
                />
            ))}
            {all.length < 50 && (
                <FoldCard
                    key={'new-' + all.length}
                    at={all.length}
                    lead={<Plus size={24} aria-hidden />}
                    title="Tambah materi"
                >
                    <Form
                        className="stack"
                        onSubmit={(event) => {
                            const page = written(event);
                            void adding.change(() => save([...all, page]), 'Materinya masuk.');
                        }}
                    >
                        <LessonFields />
                        {adding.problem}
                        <div className="deck-act">
                            <button className="btn btn-primary" disabled={adding.busy} aria-busy={adding.busy}>
                                {adding.busy ? 'Menyimpan…' : 'Tambahkan'}
                            </button>
                        </div>
                    </Form>
                </FoldCard>
            )}
        </>
    );
}

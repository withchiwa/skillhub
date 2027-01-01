import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Plus } from '@/components/icons';
import { reader } from '@/lib/form';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { Field, Form } from '@/components/ui';
import { Card, Cards, DeckPage, Step } from '@/components/deck';
import { Art } from '@/components/page-cover';
import { formatDate } from '@/lib/format';
import type { Mentor, MentorApplication } from '@/lib/types';
import { useUser } from '@/lib/user';

const most = 5;

// The topics as pills to tap, with room for one of your own.
function Topics({ value, ideas, onChange }: { value: string[]; ideas: string[]; onChange: (value: string[]) => void }) {
    const [own, setOwn] = useState('');
    const all = [...new Set([...ideas, ...value])];
    const full = value.length >= most;
    function add() {
        const topic = own.trim().slice(0, 50);
        if (!topic || full) return;
        const known = all.find((item) => item.toLowerCase() === topic.toLowerCase()) || topic;
        if (!value.includes(known)) onChange([...value, known]);
        setOwn('');
    }
    return (
        <div className="topics">
            <div className="role-pick" role="group" aria-label="Topik">
                {all.map((topic) => {
                    const on = value.includes(topic);
                    return (
                        <button
                            type="button"
                            key={topic}
                            className={`pill${on ? ' active' : ''}`}
                            aria-pressed={on}
                            disabled={full && !on}
                            onClick={() => onChange(on ? value.filter((item) => item !== topic) : [...value, topic])}
                        >
                            {topic}
                        </button>
                    );
                })}
            </div>
            <div className="topic-own">
                <input
                    className="input"
                    aria-label="Topik lain"
                    placeholder={full ? 'Sudah 5 topik' : 'Topik lain'}
                    value={own}
                    maxLength={50}
                    disabled={full}
                    onChange={(event) => setOwn(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            add();
                        }
                    }}
                />
                <button type="button" className="btn btn-secondary" disabled={full || !own.trim()} onClick={add}>
                    <Plus size={18} />
                    Tambah
                </button>
            </div>
        </div>
    );
}

// One card, two questions. After that it waits for an admin, and tells what they said.
export default function BecomeMentorPage({
    application: data,
    mentors,
}: {
    application: MentorApplication | null;
    mentors: Mentor[];
}) {
    const user = useUser();
    const toast = useToast();
    const [topics, setTopics] = useState<string[] | null>(null);
    const [telling, setTelling] = useState(false);
    const [again, setAgain] = useState(false);
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState('');
    const front = useRef<HTMLElement>(null);
    const waiting = data?.status === 'pending';
    const mentor = user.role !== 'student';
    const step = mentor
        ? 'in'
        : waiting
          ? 'sent'
          : data?.status === 'declined' && !again
            ? 'no'
            : telling
              ? 'story'
              : 'topics';

    const shown = useRef(step);
    useEffect(() => {
        if (shown.current === step) return;
        shown.current = step;
        front.current?.querySelector<HTMLElement>('[data-open=true] h2')?.focus({ preventScroll: true });
    }, [step]);

    const count = new Map<string, number>();
    for (const skill of mentors.flatMap((item) => item.skills)) count.set(skill, (count.get(skill) || 0) + 1);
    const popular = [...count].sort((a, b) => b[1] - a[1]).map(([skill]) => skill);
    const ideas = [...new Set([...user.skills, ...popular])].slice(0, 10);
    const chosen = topics ?? (data?.skills || []).slice(0, most);

    async function apply(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const read = reader(event.currentTarget);
        setBusy(true);
        setFormError('');
        try {
            await send('post', '/jadi-mentor', {
                skills: chosen,
                experience: read('experience'),
                link: read('link').trim() || null,
            });
            setTelling(false);
            setAgain(false);
        } catch (cause) {
            setFormError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }
    async function withdraw() {
        if (busy) return;
        setBusy(true);
        try {
            await send('delete', '/jadi-mentor');
            setTopics(chosen);
            toast('Pengajuanmu sudah ditarik.');
        } catch (cause) {
            toast(messageOf(cause), 'error');
        } finally {
            setBusy(false);
        }
    }

    const reached = mentor ? 2 : waiting ? 1 : 0;
    const path = ['Ceritakan kamu bisa apa', 'Admin membaca ceritamu', 'Buka jam kosongmu'];
    return (
        <DeckPage page="jadi-mentor">
            <div className="deck">
                <section className="deck-front meet" ref={front}>
                    <Step open={step === 'topics'}>
                        <div className="stack">
                            <h2 tabIndex={-1}>Kamu bisa bantu soal apa?</h2>
                            <Topics value={chosen} ideas={ideas} onChange={setTopics} />
                            <div className="deck-act">
                                <button
                                    className="btn btn-primary"
                                    disabled={!chosen.length}
                                    onClick={() => setTelling(true)}
                                >
                                    Lanjut
                                    <ArrowRight size={18} />
                                </button>
                            </div>
                        </div>
                    </Step>
                    <Step open={step === 'story'}>
                        <Form onSubmit={apply} className="stack" key={data?.id || 'new'}>
                            <h2 tabIndex={-1}>Ceritakan pengalamanmu</h2>
                            <Field label={`Soal ${chosen.join(', ')}`}>
                                <textarea
                                    className="textarea"
                                    name="experience"
                                    defaultValue={data?.experience || ''}
                                    placeholder="Aku pernah… Yang paling sering ditanyakan teman…"
                                    required
                                    minLength={20}
                                    maxLength={1500}
                                    rows={5}
                                />
                            </Field>
                            <Field label="Tautan contoh karya" hint="Boleh kosong.">
                                <input
                                    className="input"
                                    name="link"
                                    type="url"
                                    pattern="https?://.*"
                                    defaultValue={data?.link || ''}
                                    placeholder="https://"
                                    maxLength={2048}
                                />
                            </Field>
                            {formError && (
                                <p className="form-error" role="alert">
                                    {formError}
                                </p>
                            )}
                            <div className="deck-act">
                                <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                                    {busy ? (
                                        'Mengirim…'
                                    ) : (
                                        <>
                                            Kirim
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={busy}
                                    onClick={() => setTelling(false)}
                                >
                                    Kembali
                                </button>
                            </div>
                        </Form>
                    </Step>
                    <Step open={step === 'sent'}>
                        <div className="meet-note" role="status">
                            <Art name="pesawat" />
                            <h2 tabIndex={-1}>Ceritamu lagi dibaca admin</h2>
                            <p>
                                {data && (
                                    <>
                                        Kamu mengajukan diri untuk <strong>{data.skills.join(', ')}</strong> pada{' '}
                                        {formatDate(data.createdAt)}. Jawabannya masuk ke Notifikasi.
                                    </>
                                )}
                            </p>
                            <button type="button" className="text-link" disabled={busy} onClick={withdraw}>
                                Tarik pengajuan
                            </button>
                        </div>
                    </Step>
                    <Step open={step === 'no'}>
                        <div className="meet-note">
                            <Art name="tanya" />
                            <h2 tabIndex={-1}>Belum bisa diterima kali ini</h2>
                            {data?.note ? (
                                <p className="note-from">“{data.note}”</p>
                            ) : (
                                <p>Kamu boleh coba lagi kapan saja.</p>
                            )}
                            <button className="btn btn-primary" onClick={() => setAgain(true)}>
                                Coba lagi
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </Step>
                    <Step open={step === 'in'}>
                        <div className="meet-note">
                            <Art name="mentor" />
                            <h2 tabIndex={-1}>Kamu sudah jadi mentor!</h2>
                            <p>Buka jam kosongmu, biar mahasiswa bisa pilih.</p>
                            <Link href="/studio/jam" className="btn btn-primary">
                                Buka jam kosong
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    </Step>
                </section>
                <Cards label="Langkahnya">
                    {path.map((text, at) => (
                        <Card key={text} at={at} state={at < reached ? 'done' : at === reached ? 'now' : undefined}>
                            <div className="deck-row">
                                <b>{at + 1}</b>
                                <span>{text}</span>
                                {at < reached && <Check size={20} strokeWidth={3} aria-label="Selesai" />}
                            </div>
                        </Card>
                    ))}
                </Cards>
            </div>
        </DeckPage>
    );
}

import { useState } from 'react';
import { ArrowUpRight, Check } from '@/components/icons';
import { Avatar, Field, Form, Modal } from '@/components/ui';
import { Brief } from '@/components/brief';
import { Cards, DeckPage, FoldCard, FrontNote, Under } from '@/components/deck';
import { useFirst } from '@/components/more';
import { Says } from '@/components/says';
import { formatDate } from '@/lib/format';
import { send } from '@/lib/server';
import type { Applicant } from '@/lib/types';
import { useChange } from '@/components/features/use-change';
import { valuesOf } from '@/lib/form';

const from = ({ person }: Applicant) => [person.headline || 'Mahasiswa', person.university].filter(Boolean).join(', ');

// Everything that helps to decide: the story, the proof and what they did here.
function Story({ item }: { item: Applicant }) {
    return (
        <>
            <p>
                Mau bantu soal <strong>{item.skills.join(', ')}</strong>.
            </p>
            <Brief text={item.experience} title={'Cerita ' + item.person.name.split(' ')[0]}>
                <Says mentor={item.person} note={from(item)}>
                    <p className="preserve-lines">{item.experience}</p>
                </Says>
            </Brief>
            <div className="deck-quiet">
                {item.link && (
                    <a className="text-link" href={item.link} target="_blank" rel="noopener noreferrer">
                        Contoh karyanya
                        <ArrowUpRight size={17} aria-hidden />
                    </a>
                )}
                <span>
                    {item.graded
                        ? `${item.graded} karya sudah dinilai, rata-rata ${item.averageScore}`
                        : 'Belum ada karya yang dinilai'}
                </span>
            </div>
        </>
    );
}

// The first room of an admin: who wants to become a mentor. The one who waits longest lies on top.
export default function Applications({ applications }: { applications: Applicant[] }) {
    const waiting = applications.filter((item) => item.status === 'pending');
    const answered = useFirst(
        applications.filter((item) => item.status !== 'pending'),
        8,
    );
    const [next, ...later] = waiting;
    const rest = useFirst(later, 6);
    const [declining, setDeclining] = useState<Applicant | null>(null);
    const { busy, change, clear, problem } = useChange();
    const answer = (item: Applicant, body: { accepted: boolean; note?: string }, done: string) =>
        change(
            () => send('put', `/admin/calon/${item.id}`, body),
            done,
            () => setDeclining(null),
        );
    const actions = (item: Applicant) => (
        <div className="deck-act">
            <button
                className="btn btn-primary"
                disabled={busy}
                onClick={() => answer(item, { accepted: true }, `${item.person.name} sekarang mentor.`)}
            >
                <Check size={18} />
                Terima
            </button>
            <button
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => {
                    clear();
                    setDeclining(item);
                }}
            >
                Tolak
            </button>
        </div>
    );

    return (
        <DeckPage
            page="admin-calon"
            text={
                waiting.length
                    ? `${waiting.length} orang nunggu jawabanmu.`
                    : 'Mahasiswa yang mau jadi mentor muncul di sini.'
            }
            picture={
                next && (
                    <div className="call" aria-hidden>
                        <Avatar name={next.person.name} size={176} />
                    </div>
                )
            }
        >
            <div className="deck">
                {next ? (
                    <section className="deck-front applicant" key={next.id}>
                        <div className="deck-copy">
                            <h2>{next.person.name}</h2>
                            <p>{from(next)}</p>
                            <Story item={next} />
                        </div>
                        {actions(next)}
                        {!declining && problem}
                    </section>
                ) : (
                    <FrontNote
                        art="mentor"
                        title={applications.length ? 'Semua sudah kamu jawab' : 'Belum ada yang mendaftar'}
                    />
                )}
                {rest.shown.length > 0 && (
                    <Cards label="Yang juga menunggu">
                        {rest.shown.map((item, at) => (
                            <FoldCard
                                key={item.id}
                                at={at}
                                lead={<Avatar name={item.person.name} size={42} />}
                                title={item.person.name}
                                note={item.skills.join(', ')}
                            >
                                <Story item={item} />
                                {actions(item)}
                            </FoldCard>
                        ))}
                    </Cards>
                )}
                {rest.more}
            </div>
            {answered.shown.length > 0 && (
                <Under label="Yang sudah dijawab">
                    <Cards label="Yang sudah dijawab" alone>
                        {answered.shown.map((item, at) => (
                            <FoldCard
                                key={item.id}
                                at={at}
                                state={item.status === 'accepted' ? 'done' : 'read'}
                                lead={<Avatar name={item.person.name} size={42} />}
                                title={item.person.name}
                                note={`${item.status === 'accepted' ? 'Diterima' : 'Ditolak'} ${item.reviewedAt ? formatDate(item.reviewedAt) : ''}`}
                            >
                                <Story item={item} />
                                {item.note && <p>Pesanmu: {item.note}</p>}
                            </FoldCard>
                        ))}
                    </Cards>
                    {answered.more}
                </Under>
            )}
            <Modal
                open={!!declining}
                onClose={() => {
                    if (!busy) setDeclining(null);
                }}
                title={`Tolak ${declining?.person.name.split(' ')[0] || ''}?`}
            >
                <Form
                    className="stack"
                    onSubmit={(event) => {
                        const read = valuesOf(event);
                        if (declining)
                            void answer(declining, { accepted: false, note: read('note') }, 'Jawabanmu sudah dikirim.');
                    }}
                >
                    <Field label="Pesan buat dia" hint="Boleh kosong. Dia bisa mengajukan lagi.">
                        <textarea
                            className="textarea"
                            name="note"
                            rows={4}
                            maxLength={500}
                            placeholder="Coba tambahkan contoh karya…"
                        />
                    </Field>
                    {problem}
                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={busy}
                            onClick={() => setDeclining(null)}
                        >
                            Kembali
                        </button>
                        <button className="btn btn-danger" disabled={busy} aria-busy={busy}>
                            {busy ? 'Mengirim…' : 'Ya, tolak'}
                        </button>
                    </div>
                </Form>
            </Modal>
        </DeckPage>
    );
}

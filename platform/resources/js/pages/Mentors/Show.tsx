import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from '@/components/icons';
import { reader } from '@/lib/form';
import { messageOf, send } from '@/lib/server';
import { Avatar, Field, Form } from '@/components/ui';
import { Brief } from '@/components/brief';
import { DateStub } from '@/components/date-stub';
import { Card, Cards, DeckPage, Leaves, Step } from '@/components/deck';
import { Art } from '@/components/page-cover';
import { Says } from '@/components/says';
import { formatDate, hours } from '@/lib/format';
import { useClock } from '@/components/features/use-clock';
import type { MentorSlot, PublicUser } from '@/lib/types';
import { useUser } from '@/lib/user';

const dayOf = (slot: { startAt: string }) =>
    formatDate(slot.startAt, { weekday: 'long', month: 'long', year: undefined });

// One card for one question: when do you want to talk? The day, the hour and the story follow each other in that card.
export default function MentorDetailPage({ mentor, slots }: { mentor: PublicUser; slots: MentorSlot[] }) {
    const user = useUser();
    const [selected, setSelected] = useState('');
    const [asking, setAsking] = useState(false);
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState('');
    const [booked, setBooked] = useState<MentorSlot | null>(null);
    const front = useRef<HTMLElement>(null);
    const now = useClock();

    const available = slots.filter((slot) => !slot.booked && new Date(slot.startAt).getTime() > now);
    // Someone else may take the hour first. Then the card goes back to the calendar.
    const slot = available.find((item) => item.id === selected);
    const chosen = slot || booked;
    const step = booked ? 'sent' : asking && slot ? 'tell' : 'time';

    // Whoever uses a keyboard or a screen reader moves along with the card.
    const shown = useRef(step);
    useEffect(() => {
        if (shown.current === step) return;
        shown.current = step;
        front.current?.querySelector<HTMLElement>('[data-open=true] h2')?.focus({ preventScroll: true });
    }, [step]);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!slot || busy) return;
        const read = reader(event.currentTarget);
        setBusy(true);
        setFormError('');
        try {
            await send('post', '/sesi', {
                slotId: slot.id,
                topic: read('topic'),
                message: read('message'),
            });
            setBooked(slot);
        } catch (cause) {
            setFormError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }

    const first = mentor.name.split(' ')[0];
    const problem = formError && (
        <p className="form-error" role="alert">
            {formError}
        </p>
    );
    const cards = [
        mentor.bio && (
            <Brief key="bio" text={mentor.bio} title={'Tentang ' + first}>
                <Says mentor={mentor} note={mentor.headline || 'Mentor SkillHub'}>
                    <p className="preserve-lines">{mentor.bio}</p>
                </Says>
            </Brief>
        ),
        mentor.skills.length > 0 && (
            <p key="skills">
                Bisa bantu soal <strong>{mentor.skills.slice(0, 6).join(', ')}</strong>.
            </p>
        ),
    ].filter(Boolean);

    return (
        <DeckPage
            className="mentor-page"
            title={mentor.name}
            text={
                <>
                    {mentor.headline || 'Mentor SkillHub'}
                    {mentor.university && <span>{mentor.university}</span>}
                </>
            }
            picture={
                <div className="call" aria-hidden>
                    <Avatar name={mentor.name} size={176} />
                </div>
            }
        >
            <div className="deck">
                <section className="deck-front meet" ref={front}>
                    {mentor.id === user.id ? (
                        <div className="meet-note">
                            <Art name="mentor" />
                            <h2>Ini profil mentormu</h2>
                            <Link href="/studio" className="btn btn-primary">
                                Buka studio
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    ) : !available.length && !booked ? (
                        <div className="meet-note">
                            <Art name="pesawat" />
                            <h2>Jadwal {first} lagi penuh</h2>
                            <Link href="/mentor" className="btn btn-primary">
                                Cari mentor lain
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    ) : (
                        <>
                            <Step open={step === 'time'}>
                                <div className="meet-split">
                                    <h2 tabIndex={-1}>Mau ngobrol kapan?</h2>
                                    <div>
                                        {step === 'time' && problem}
                                        <Leaves slots={available}>
                                            {(item, time) => (
                                                <button
                                                    key={item.id}
                                                    className="hour"
                                                    onClick={() => {
                                                        setSelected(item.id);
                                                        setAsking(true);
                                                        setFormError('');
                                                    }}
                                                >
                                                    {time}
                                                </button>
                                            )}
                                        </Leaves>
                                    </div>
                                </div>
                            </Step>
                            <Step open={step === 'tell'}>
                                <Form onSubmit={submit} className="meet-split">
                                    <div className="meet-when">
                                        {chosen && (
                                            <>
                                                <DateStub date={chosen.startAt} weekday />
                                                <div>
                                                    <h2 tabIndex={-1}>{hours(chosen)}</h2>
                                                    <button
                                                        type="button"
                                                        className="text-link"
                                                        onClick={() => setAsking(false)}
                                                    >
                                                        Ganti waktu
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                    <div className="stack">
                                        <Field label="Mau bahas apa?">
                                            <input
                                                className="input"
                                                name="topic"
                                                placeholder={`Contoh: ${mentor.skills[0] || 'review karyaku'}`}
                                                required
                                                minLength={3}
                                                maxLength={160}
                                            />
                                        </Field>
                                        <Field label="Ceritakan sedikit">
                                            <textarea
                                                className="textarea"
                                                name="message"
                                                placeholder="Aku lagi mengerjakan…"
                                                required
                                                minLength={10}
                                                maxLength={2000}
                                                rows={3}
                                            />
                                        </Field>
                                        {step === 'tell' && problem}
                                        <button
                                            className="btn btn-primary btn-full"
                                            type="submit"
                                            disabled={busy}
                                            aria-busy={busy}
                                        >
                                            {busy ? (
                                                'Mengirim…'
                                            ) : (
                                                <>
                                                    Ajak {first} ngobrol
                                                    <ArrowRight size={18} />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </Form>
                            </Step>
                            <Step open={step === 'sent'}>
                                <div className="meet-note" role="status">
                                    <Art name="pesawat" />
                                    <h2 tabIndex={-1}>Permintaan terkirim!</h2>
                                    {booked && (
                                        <p>
                                            {dayOf(booked)}, {hours(booked)}. Tinggal tunggu {first} setuju.
                                        </p>
                                    )}
                                    <Link href="/jadwal" className="btn btn-primary">
                                        Lihat jadwalku
                                        <ArrowRight size={18} />
                                    </Link>
                                </div>
                            </Step>
                        </>
                    )}
                </section>
                {cards.length > 0 && (
                    <Cards label={'Tentang ' + first}>
                        {cards.map((card, at) => (
                            <Card key={at} at={at}>
                                <div className="deck-note">{card}</div>
                            </Card>
                        ))}
                    </Cards>
                )}
            </div>
        </DeckPage>
    );
}

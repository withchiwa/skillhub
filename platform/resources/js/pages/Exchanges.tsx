import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeftRight, ArrowRight, Plus, Search } from '@/components/icons';
import { reader } from '@/lib/form';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { Avatar, Field, Form, Modal } from '@/components/ui';
import { StartAndEnd } from '@/components/controls';
import { Cards, DeckPage, FoldCard, Step, Under } from '@/components/deck';
import { ExchangeRequestCard, type Place } from '@/components/features/session-cards';
import { useClock } from '@/components/features/use-clock';
import { useFirst } from '@/components/more';
import { Says } from '@/components/says';
import { matches, toISO } from '@/lib/format';
import type { ExchangeOffer, ExchangeRequest } from '@/lib/types';
import { useUser } from '@/lib/user';

// Two words first. The rest is only asked once those are there.
function OfferForm() {
    const toast = useToast();
    const [started, setStarted] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const story = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
        if (started) story.current?.focus({ preventScroll: true });
    }, [started]);
    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        if (!started) return setStarted(true);
        const form = event.currentTarget;
        setBusy(true);
        setError('');
        try {
            await send('post', '/tukar-skill', new FormData(form));
            form.reset();
            setStarted(false);
            toast('Tawaranmu sudah tampil.');
        } catch (cause) {
            setError(messageOf(cause, 'Tawaranmu belum terkirim. Coba lagi.'));
        } finally {
            setBusy(false);
        }
    }
    return (
        <Form onSubmit={save} className="swap-form">
            <div className="swap-fields">
                <Field label="Aku bisa">
                    <input
                        className="input"
                        name="offeredSkill"
                        placeholder="Desain UI"
                        required
                        minLength={2}
                        maxLength={70}
                    />
                </Field>
                <i aria-hidden>
                    <ArrowLeftRight size={20} />
                </i>
                <Field label="Pengin belajar">
                    <input
                        className="input"
                        name="wantedSkill"
                        placeholder="Dasar React"
                        required
                        minLength={2}
                        maxLength={70}
                    />
                </Field>
            </div>
            <Step open={started}>
                <div className="stack">
                    <Field label="Ceritakan sedikit">
                        <textarea
                            ref={story}
                            className="textarea"
                            name="description"
                            placeholder="Aku bisa bantu kamu…"
                            disabled={!started}
                            required
                            minLength={10}
                            maxLength={2000}
                            rows={3}
                        />
                    </Field>
                    <Field label="Biasanya bisa kapan?">
                        <input
                            className="input"
                            name="availability"
                            placeholder="Sabtu sore"
                            disabled={!started}
                            required
                            minLength={3}
                            maxLength={300}
                        />
                    </Field>
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                </div>
            </Step>
            <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                {busy ? (
                    'Mengirim…'
                ) : started ? (
                    'Tampilkan tawaranku'
                ) : (
                    <>
                        Lanjut
                        <ArrowRight size={18} />
                    </>
                )}
            </button>
        </Form>
    );
}

// One offer is one tile in two halves: what they can teach and what they want to learn.
function Offers({ items, onOpen }: { items: ExchangeOffer[]; onOpen: (offer: ExchangeOffer) => void }) {
    const { shown, more } = useFirst(items, 12);
    return (
        <>
            <ul className="tile-grid">
                {shown.map((offer) => (
                    <li className="tile swap-tile" key={offer.id}>
                        <div className="swap-half">
                            <small>Bisa</small>
                            <h3>
                                <button type="button" aria-haspopup="dialog" onClick={() => onOpen(offer)}>
                                    {offer.offeredSkill}
                                </button>
                            </h3>
                        </div>
                        <i aria-hidden>
                            <ArrowLeftRight size={18} />
                        </i>
                        <div className="swap-half">
                            <small>Pengin</small>
                            <strong>{offer.wantedSkill}</strong>
                        </div>
                        <p>
                            <Avatar name={offer.owner.name} size={30} />
                            <span>{offer.owner.name}</span>
                        </p>
                    </li>
                ))}
            </ul>
            {more}
        </>
    );
}

export default function ExchangePage({ offers, requests }: { offers: ExchangeOffer[]; requests: ExchangeRequest[] }) {
    const user = useUser();
    const toast = useToast();
    const [query, setQuery] = useState('');
    const [opened, setOpened] = useState<ExchangeOffer | null>(null);
    const [inviting, setInviting] = useState(false);
    const [closing, setClosing] = useState<ExchangeOffer | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const now = useClock();

    async function run(action: () => Promise<unknown>, done: string, fallback: string) {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            await action();
            setOpened(null);
            setClosing(null);
            toast(done);
        } catch (cause) {
            setError(messageOf(cause, fallback));
        } finally {
            setBusy(false);
        }
    }
    function invite(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!opened) return;
        const read = reader(event.currentTarget);
        void run(
            async () => {
                const startAt = toISO(read('startAt'));
                const endAt = toISO(read('endAt'));
                if (new Date(endAt) <= new Date(startAt)) throw new Error('Waktu selesai harus setelah waktu mulai.');
                await send('post', `/tukar-skill/${opened.id}/ajakan`, {
                    message: read('message'),
                    startAt,
                    endAt,
                });
            },
            'Ajakanmu terkirim!',
            'Ajakanmu belum terkirim. Coba lagi.',
        );
    }

    const mine = offers.filter((offer) => offer.owner.id === user.id);
    const others = offers.filter((offer) => offer.owner.id !== user.id);
    const found = others.filter((offer) =>
        matches(query, offer.offeredSkill, offer.wantedSkill, offer.description, offer.owner.name),
    );
    const isOver = (request: ExchangeRequest) =>
        !['pending', 'accepted'].includes(request.status) || new Date(request.endAt).getTime() < now;
    const live = requests
        .filter((request) => !isOver(request))
        .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
    const past = useFirst(requests.filter(isOver).reverse(), 8);
    // Whoever waits for an answer goes first. Without an offer of your own, that is the thing to do.
    const waitingForMe = live.find((request) => request.owner.id === user.id && request.status === 'pending');
    const front = waitingForMe || (mine.length ? live[0] : undefined);
    const rows = live.filter((request) => request !== front);
    const own = front || !mine.length ? mine : mine.slice(1);
    const card = (request: ExchangeRequest, place: Place) => (
        <ExchangeRequestCard key={request.id} {...place} request={request} />
    );
    const close = (offer: ExchangeOffer) => {
        setError('');
        setClosing(offer);
    };
    const first = opened?.owner.name.split(' ')[0];

    return (
        <DeckPage page="tukar-skill">
            <div className="deck">
                {front ? (
                    card(front, { front: true })
                ) : !mine.length ? (
                    <section className="deck-front meet">
                        <h2>Kamu bisa apa?</h2>
                        <OfferForm />
                    </section>
                ) : (
                    <section className="deck-front">
                        <div className="deck-copy">
                            <h2 className="swap-title">
                                {mine[0].offeredSkill}
                                <ArrowLeftRight size={24} aria-label="ditukar" />
                                {mine[0].wantedSkill}
                            </h2>
                            <p>Tawaranmu sudah tampil. Sambil nunggu, kamu juga boleh ngajak duluan.</p>
                        </div>
                        <div className="deck-act">
                            <button className="btn btn-secondary" onClick={() => close(mine[0])}>
                                Tutup tawaran
                            </button>
                        </div>
                    </section>
                )}
                {(rows.length > 0 || own.length > 0 || mine.length > 0 || front) && (
                    <Cards label="Punyamu">
                        {rows.map((request, at) => card(request, { at }))}
                        {own.map((offer, index) => (
                            <FoldCard
                                key={offer.id}
                                at={rows.length + index}
                                state="read"
                                lead={<ArrowLeftRight size={22} aria-hidden />}
                                title={`${offer.offeredSkill}, ditukar ${offer.wantedSkill}`}
                                note="Tawaranmu"
                            >
                                <p className="preserve-lines">{offer.description}</p>
                                <p>
                                    Biasanya bisa <strong>{offer.availability}</strong>.
                                </p>
                                <div className="deck-quiet">
                                    <button type="button" className="text-link" onClick={() => close(offer)}>
                                        Tutup tawaran
                                    </button>
                                </div>
                            </FoldCard>
                        ))}
                        <FoldCard
                            at={rows.length + own.length}
                            state="read"
                            lead={<Plus size={22} aria-hidden />}
                            title="Tawarkan skill lain"
                        >
                            <OfferForm />
                        </FoldCard>
                    </Cards>
                )}
            </div>
            {others.length > 0 && (
                <section>
                    <h2 className="tile-heading">Teman yang mau tukar</h2>
                    {others.length > 8 && (
                        <div className="filter-bar">
                            <label className="search-input">
                                <Search size={18} aria-hidden />
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Cari skill atau teman"
                                    aria-label="Cari skill atau teman"
                                />
                            </label>
                        </div>
                    )}
                    {found.length ? (
                        <Offers
                            key={query}
                            items={found}
                            onOpen={(offer) => {
                                setError('');
                                setInviting(false);
                                setOpened(offer);
                            }}
                        />
                    ) : (
                        <p role="status">Belum ada yang cocok sama “{query.trim()}”.</p>
                    )}
                </section>
            )}
            {past.shown.length > 0 && (
                <Under label="Yang sudah lewat">
                    <Cards label="Yang sudah lewat" alone>
                        {past.shown.map((request, at) => card(request, { at }))}
                    </Cards>
                    {past.more}
                </Under>
            )}

            <Modal
                open={!!opened}
                onClose={() => {
                    if (!busy) setOpened(null);
                }}
                title={inviting ? `Ajak ${first}` : `Tukar skill bareng ${first}`}
            >
                {opened &&
                    (!inviting ? (
                        <div className="stack swap-step" key="look">
                            <div className="swap-pair">
                                <div>
                                    <small>{first} bisa</small>
                                    <strong>{opened.offeredSkill}</strong>
                                </div>
                                <i aria-hidden>
                                    <ArrowLeftRight size={18} />
                                </i>
                                <div>
                                    <small>Pengin belajar</small>
                                    <strong>{opened.wantedSkill}</strong>
                                </div>
                            </div>
                            <Says mentor={opened.owner} note={opened.owner.university || opened.owner.headline}>
                                <p className="preserve-lines">{opened.description}</p>
                                <p>
                                    Biasanya bisa <strong>{opened.availability}</strong>.
                                </p>
                            </Says>
                            <button className="btn btn-primary btn-full" onClick={() => setInviting(true)}>
                                Ajak tukar
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    ) : (
                        <Form onSubmit={invite} className="stack swap-step" key="ask">
                            <Field label="Sapa dulu">
                                <textarea
                                    name="message"
                                    className="textarea"
                                    placeholder={`Hai ${first}! Aku bisa bantu…`}
                                    required
                                    minLength={10}
                                    maxLength={2000}
                                    rows={3}
                                />
                            </Field>
                            <div className="form-grid">
                                <StartAndEnd upcoming />
                            </div>
                            <p className="muted">
                                {first} biasanya bisa {opened.availability}.
                            </p>
                            {error && (
                                <p className="form-error" role="alert">
                                    {error}
                                </p>
                            )}
                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={busy}
                                    onClick={() => setInviting(false)}
                                >
                                    Kembali
                                </button>
                                <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                                    {busy ? (
                                        'Mengirim…'
                                    ) : (
                                        <>
                                            Kirim ajakan
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </Form>
                    ))}
            </Modal>
            <Modal
                open={!!closing}
                onClose={() => {
                    if (!busy) setClosing(null);
                }}
                title="Tutup tawaran ini?"
            >
                <div className="stack">
                    <p className="muted">
                        <strong>{closing?.offeredSkill}</strong> tidak tampil lagi, dan ajakan yang belum dijawab ikut
                        batal. Yang sudah disepakati tetap jalan.
                    </p>
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                    <div className="form-actions">
                        <button className="btn btn-secondary" disabled={busy} onClick={() => setClosing(null)}>
                            Kembali
                        </button>
                        <button
                            className="btn btn-danger"
                            disabled={busy}
                            onClick={() =>
                                run(
                                    () => send('delete', `/tukar-skill/${closing!.id}`),
                                    'Tawaranmu sudah ditutup.',
                                    'Tawaranmu belum tertutup. Coba lagi.',
                                )
                            }
                        >
                            {busy ? 'Menutup…' : 'Ya, tutup'}
                        </button>
                    </div>
                </div>
            </Modal>
        </DeckPage>
    );
}

import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowRight, Video } from '@/components/icons';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { Avatar, Modal } from '@/components/ui';
import { Brief } from '@/components/brief';
import { Card, Cards, DeckPage, FoldCard } from '@/components/deck';
import { FigmaArt } from '@/components/figma-assets';
import { DateStub } from '@/components/date-stub';
import { Says } from '@/components/says';
import { hours } from '@/lib/format';
import { useClock } from '@/components/features/use-clock';
import type { Workshop } from '@/lib/types';

function downloadCalendar(workshop: Workshop) {
    const stamp = (value: string) =>
        new Date(value)
            .toISOString()
            .replace(/[-:]/g, '')
            .replace(/\.\d{3}/, '');
    const escape = (value: string) =>
        value
            .replace(/\\/g, '\\\\')
            .replace(/\r\n|\r|\n/g, '\\n')
            .replace(/,/g, '\\,')
            .replace(/;/g, '\\;');
    const content = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//SkillHub//Workshop//ID',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:workshop-${workshop.id}@skillhub`,
        `DTSTAMP:${stamp(new Date().toISOString())}`,
        `DTSTART:${stamp(workshop.startAt)}`,
        `DTEND:${stamp(workshop.endAt)}`,
        `SUMMARY:${escape(workshop.title)}`,
        `DESCRIPTION:${escape(workshop.description + (workshop.meetingUrl ? `\n\nPertemuan: ${workshop.meetingUrl}` : ''))}`,
        `LOCATION:${escape(workshop.location)}`,
        'END:VEVENT',
        'END:VCALENDAR',
        '',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillhub-workshop-${workshop.id}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function WorkshopDetailPage({ workshop }: { workshop: Workshop }) {
    const toast = useToast();
    const [busy, setBusy] = useState(false);
    const [cancel, setCancel] = useState(false);
    const [formError, setFormError] = useState('');
    const now = useClock();
    async function register(remove = false) {
        if (busy) return;
        setBusy(true);
        setFormError('');
        try {
            await send(remove ? 'delete' : 'post', `/workshop/${workshop.id}/tiket`);
            setCancel(false);
            toast(remove ? 'Pendaftaran workshop dibatalkan.' : 'Kamu sudah terdaftar. Sampai bertemu di workshop!');
        } catch (cause) {
            setFormError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }
    const over = new Date(workshop.endAt).getTime() < now;
    const future = new Date(workshop.startAt).getTime() > now;
    const seats = Math.max(0, workshop.capacity - workshop.registrationCount);
    const online = !!workshop.meetingUrl || /online|zoom|meet|daring/i.test(workshop.location);
    const state = !workshop.published
        ? 'off'
        : workshop.registered
          ? over
              ? 'was'
              : 'mine'
          : !future
            ? 'over'
            : seats
              ? 'open'
              : 'full';
    const [title, text] = {
        off: [
            'Workshop ini ditunda',
            workshop.registered ? 'Tiketmu tetap tersimpan.' : 'Kabarnya nanti muncul di sini.',
        ],
        was: ['Kamu sudah ikut', 'Makasih sudah datang!'],
        mine: [
            'Kamu ikut!',
            workshop.meetingUrl
                ? 'Pertemuannya dibuka dari sini.'
                : online
                  ? 'Tautannya nanti muncul di sini.'
                  : `Langsung datang ke ${workshop.location}, ya.`,
        ],
        over: ['Workshop ini sudah lewat', 'Masih ada yang lain, kok.'],
        open: ['Mau ikut?', `Tinggal ${seats} tempat.`],
        full: ['Tiketnya habis', 'Coba cek lagi nanti, siapa tahu ada yang batal.'],
    }[state];
    const host = workshop.host;
    const who = (
        <>
            <Avatar name={host.name} size={40} />
            <span>
                {host.name}
                <small>{host.headline || 'Pemandu workshop'}</small>
            </span>
        </>
    );

    return (
        <DeckPage
            className={'cover-' + workshop.cover}
            title={workshop.title}
            text={
                <>
                    {hours(workshop)} WIB<span>{workshop.location}</span>
                </>
            }
            picture={
                <div className="course-picture" aria-hidden>
                    <FigmaArt kind={workshop.cover} />
                </div>
            }
        >
            <div className="deck">
                <section className="deck-front pass pass-ticket">
                    <DateStub date={workshop.startAt} weekday />
                    <div className="deck-copy" key={state} role="status">
                        <h2>{title}</h2>
                        <p>{text}</p>
                        {!cancel && formError && (
                            <p className="form-error" role="alert">
                                {formError}
                            </p>
                        )}
                    </div>
                    {state === 'open' ? (
                        <div className="deck-act">
                            <button
                                className="btn btn-primary"
                                disabled={busy}
                                aria-busy={busy}
                                onClick={() => register()}
                            >
                                {busy ? 'Mengambil…' : 'Ambil tiket'}
                            </button>
                        </div>
                    ) : state === 'mine' && workshop.meetingUrl ? (
                        <div className="deck-act">
                            <a
                                className="btn btn-primary"
                                href={workshop.meetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Video size={18} />
                                Buka pertemuan
                            </a>
                        </div>
                    ) : (
                        (state === 'over' || state === 'full') && (
                            <div className="deck-act">
                                <Link href="/workshop" className="btn btn-primary">
                                    Cari yang lain
                                    <ArrowRight size={18} />
                                </Link>
                            </div>
                        )
                    )}
                    {state === 'mine' && (
                        <div className="deck-quiet">
                            <button type="button" className="text-link" onClick={() => downloadCalendar(workshop)}>
                                Simpan ke kalender
                            </button>
                            {future && (
                                <button
                                    type="button"
                                    className="text-link"
                                    onClick={() => {
                                        setFormError('');
                                        setCancel(true);
                                    }}
                                >
                                    Batalkan tiket
                                </button>
                            )}
                        </div>
                    )}
                </section>
                <Cards label="Tentang workshop ini">
                    <Card at={0}>
                        <div className="deck-note">
                            <Brief text={workshop.description} title="Yang bakal dikerjain">
                                <Says mentor={host} note="yang memandu">
                                    <p className="preserve-lines">{workshop.description}</p>
                                </Says>
                            </Brief>
                        </div>
                    </Card>
                    {host.role === 'mentor' ? (
                        <Card at={1}>
                            <Link href={`/mentor/${host.id}`} className="deck-row">
                                {who}
                                <ArrowRight size={20} aria-hidden />
                            </Link>
                        </Card>
                    ) : host.bio ? (
                        <FoldCard
                            at={1}
                            lead={<Avatar name={host.name} size={40} />}
                            title={host.name}
                            note={host.headline || 'Pemandu workshop'}
                        >
                            <p className="preserve-lines">{host.bio}</p>
                        </FoldCard>
                    ) : (
                        <Card at={1}>
                            <div className="deck-row">{who}</div>
                        </Card>
                    )}
                </Cards>
            </div>
            <Modal
                open={cancel}
                onClose={() => {
                    if (!busy) setCancel(false);
                }}
                title="Batalkan tiketmu?"
            >
                <div className="stack">
                    <p className="muted">Tempatmu bakal dipakai teman lain. Kamu boleh ambil lagi selama masih ada.</p>
                    {formError && (
                        <p className="form-error" role="alert">
                            {formError}
                        </p>
                    )}
                    <div className="form-actions">
                        <button className="btn btn-secondary" disabled={busy} onClick={() => setCancel(false)}>
                            Tetap ikut
                        </button>
                        <button className="btn btn-danger" disabled={busy} onClick={() => register(true)}>
                            {busy ? 'Membatalkan…' : 'Ya, batalkan'}
                        </button>
                    </div>
                </div>
            </Modal>
        </DeckPage>
    );
}

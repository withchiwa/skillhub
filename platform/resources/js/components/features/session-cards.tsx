import { useState, type FormEvent, type ReactNode } from 'react';
import { Check, Pencil, Video } from '@/components/icons';
import { reader } from '@/lib/form';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { useUser } from '@/lib/user';
import { Brief } from '@/components/brief';
import { DateStub } from '@/components/date-stub';
import { FoldCard, OnPage } from '@/components/deck';
import { Says } from '@/components/says';
import { Field, Form, Modal } from '@/components/ui';
import { useClock } from '@/components/features/use-clock';
import { hours } from '@/lib/format';
import type { ExchangeRequest, MentoringBooking, PublicUser } from '@/lib/types';

const done: Record<string, string> = { completed: 'Selesai', declined: 'Ditolak', cancelled: 'Dibatalkan' };

type Action = { status: string; title: string; description?: string; meeting?: boolean; destructive?: boolean };

interface Session {
    type: string;
    title: string;
    who: string;
    startAt: string;
    endAt: string;
    status?: string;
    ask?: boolean;
    message?: string;
    from?: PublicUser;
    main?: ReactNode;
    quiet?: ReactNode;
}
export interface Place {
    at?: number;
    front?: boolean;
}

// The nearest session lies on the front card, the others are rows that open in place. Both say what, who and when.
export function SessionCard({
    type,
    title,
    who,
    startAt,
    endAt,
    status,
    ask,
    message,
    from,
    main,
    quiet,
    at = 0,
    front,
}: Session & Place) {
    const when = <span className="nowrap">{hours({ startAt, endAt })}</span>;
    const words = message && from && (
        <Brief text={message} title={'Pesan ' + from.name.split(' ')[0]}>
            <Says mentor={from} note={who}>
                <p className="preserve-lines">{message}</p>
            </Says>
        </Brief>
    );
    const rest = quiet && <div className="deck-quiet">{quiet}</div>;
    if (front)
        return (
            <section className="deck-front pass" data-type={type}>
                <DateStub date={startAt} weekday />
                <div className="deck-copy">
                    <h2>{title}</h2>
                    <p>
                        {who}, {when}
                    </p>
                    {status && <p className="deck-status">{status}</p>}
                    {words}
                </div>
                {main && <div className="deck-act">{main}</div>}
                {rest}
            </section>
        );
    return (
        <FoldCard
            at={at}
            type={type}
            state={ask ? 'ask' : undefined}
            lead={<DateStub date={startAt} />}
            title={title}
            note={
                status && ask ? (
                    status
                ) : (
                    <>
                        {who}, {when}
                    </>
                )
            }
        >
            {ask && (
                <p>
                    {who}, {when}
                </p>
            )}
            {!ask && status && <p className="deck-status">{status}</p>}
            {words}
            {main && <div className="deck-act">{main}</div>}
            {rest}
        </FoldCard>
    );
}

function ActionModal({
    action,
    onClose,
    path,
    meetingUrl,
}: {
    action: Action | null;
    onClose: () => void;
    path: string;
    meetingUrl: string | null;
}) {
    const toast = useToast();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!action || busy) return;
        const read = reader(event.currentTarget);
        setBusy(true);
        setError('');
        try {
            await send('patch', path, {
                status: action.status,
                ...(action.meeting ? { meetingUrl: read('meetingUrl').trim() || null } : {}),
            });
            toast('Beres, kabarnya sudah dikirim.');
            onClose();
        } catch (cause) {
            setError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }

    return (
        <OnPage>
            <Modal
                open={!!action}
                onClose={() => {
                    if (!busy) {
                        setError('');
                        onClose();
                    }
                }}
                title={action?.title || 'Kelola jadwal'}
            >
                <Form onSubmit={submit} className="stack">
                    {action?.description && <p className="muted">{action.description}</p>}
                    {action?.meeting && (
                        <Field label="Tautan pertemuan" hint="Boleh nyusul. Diawali https://">
                            <input
                                name="meetingUrl"
                                className="input"
                                type="url"
                                pattern="https://.*"
                                defaultValue={meetingUrl || ''}
                                maxLength={2048}
                                placeholder="https://meet.google.com/..."
                            />
                        </Field>
                    )}
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" disabled={busy} onClick={onClose}>
                            Kembali
                        </button>
                        <button
                            type="submit"
                            className={`btn ${action?.destructive ? 'btn-danger' : 'btn-primary'}`}
                            disabled={busy}
                        >
                            {busy
                                ? 'Menyimpan…'
                                : action?.status === 'declined'
                                  ? 'Ya, tolak'
                                  : action?.title.startsWith('Terima ')
                                    ? 'Terima'
                                    : action?.destructive
                                      ? 'Ya, batalkan'
                                      : action?.status === 'completed'
                                        ? 'Ya, sudah'
                                        : 'Simpan'}
                        </button>
                    </div>
                </Form>
            </Modal>
        </OnPage>
    );
}

const Text = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => (
    <button type="button" className="text-link" onClick={onClick}>
        {children}
    </button>
);
const Join = ({ url, first }: { url: string; first?: boolean }) => (
    <a
        href={url}
        className={`btn ${first ? 'btn-primary' : 'btn-secondary'}`}
        target="_blank"
        rel="noopener noreferrer"
    >
        <Video size={18} />
        Buka pertemuan
    </a>
);

export function MentoringCard({ booking, ...place }: Place & { booking: MentoringBooking }) {
    const user = useUser();
    const [action, setAction] = useState<Action | null>(null);
    const now = useClock();
    const canManage = booking.mentor.id === user.id || user.role === 'admin';
    const isStudent = booking.student.id === user.id;
    const person = isStudent ? booking.mentor : booking.student;
    const name = person.name.split(' ')[0];
    const confirmed = booking.status === 'confirmed';
    const pending = booking.status === 'pending';
    const deciding = canManage && pending;
    const meeting = confirmed && !!booking.meetingUrl;
    const needsLink = canManage && confirmed && !booking.meetingUrl;
    const finishable = canManage && confirmed && new Date(booking.startAt).getTime() <= now;
    const cancellable = (pending || confirmed) && (isStudent || (canManage && confirmed));
    const editMeeting = () =>
        setAction({
            status: 'confirmed',
            title: 'Tautan mentoring',
            description: 'Cuma peserta sesi ini yang bisa membukanya.',
            meeting: true,
        });
    return (
        <>
            <SessionCard
                {...place}
                type="mentoring"
                title={booking.topic}
                who={`Mentoring bareng ${person.name}`}
                startAt={booking.startAt}
                endAt={booking.endAt}
                message={booking.message}
                from={booking.student}
                ask={deciding}
                status={
                    deciding
                        ? `${name} nunggu jawabanmu`
                        : pending
                          ? `Tinggal tunggu ${name} setuju`
                          : confirmed
                            ? meeting
                                ? undefined
                                : canManage
                                  ? 'Tautannya belum ada'
                                  : 'Tautannya menyusul'
                            : done[booking.status]
                }
                main={
                    (deciding || meeting || finishable || needsLink) && (
                        <>
                            {deciding && (
                                <>
                                    <button
                                        className="btn btn-primary"
                                        onClick={() =>
                                            setAction({ status: 'confirmed', title: `Terima ${name}?`, meeting: true })
                                        }
                                    >
                                        <Check size={18} />
                                        Terima
                                    </button>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() =>
                                            setAction({
                                                status: 'declined',
                                                title: `Tolak ajakan ${name}?`,
                                                description: 'Dia dapat kabar, dan jam ini kosong lagi.',
                                                destructive: true,
                                            })
                                        }
                                    >
                                        Tolak
                                    </button>
                                </>
                            )}
                            {finishable && (
                                <button
                                    className="btn btn-primary"
                                    onClick={() =>
                                        setAction({
                                            status: 'completed',
                                            title: 'Sesinya sudah selesai?',
                                            description: `Sesi bareng ${name} akan masuk riwayat.`,
                                        })
                                    }
                                >
                                    <Check size={18} />
                                    Sudah selesai
                                </button>
                            )}
                            {meeting && <Join url={booking.meetingUrl!} first={!finishable} />}
                            {needsLink && (
                                <button
                                    className={`btn ${finishable ? 'btn-secondary' : 'btn-primary'}`}
                                    onClick={editMeeting}
                                >
                                    <Pencil size={16} />
                                    Tambah tautan
                                </button>
                            )}
                        </>
                    )
                }
                quiet={
                    (cancellable || (canManage && meeting)) && (
                        <>
                            {canManage && meeting && <Text onClick={editMeeting}>Ganti tautan</Text>}
                            {cancellable && (
                                <Text
                                    onClick={() =>
                                        setAction({
                                            status: 'cancelled',
                                            title: 'Batalkan sesi ini?',
                                            description: `${name} akan dapat kabar.`,
                                            destructive: true,
                                        })
                                    }
                                >
                                    Batalkan sesi
                                </Text>
                            )}
                        </>
                    )
                }
            />
            <ActionModal
                key={action?.title || 'closed'}
                action={action}
                onClose={() => setAction(null)}
                path={`/sesi/${booking.id}`}
                meetingUrl={booking.meetingUrl}
            />
        </>
    );
}

export function ExchangeRequestCard({ request, ...place }: Place & { request: ExchangeRequest }) {
    const user = useUser();
    const [action, setAction] = useState<Action | null>(null);
    const now = useClock();
    const isOwner = request.owner.id === user.id || user.role === 'admin';
    const isRequester = request.requester.id === user.id;
    const person = isRequester ? request.owner : request.requester;
    const name = person.name.split(' ')[0];
    const accepted = request.status === 'accepted';
    const pending = request.status === 'pending';
    const deciding = pending && isOwner;
    const meeting = accepted && !!request.meetingUrl;
    const needsLink = accepted && isOwner && !request.meetingUrl;
    const finishable = accepted && (isOwner || isRequester) && new Date(request.startAt).getTime() <= now;
    const editMeeting = () =>
        setAction({
            status: 'accepted',
            title: 'Tautan pertemuan',
            description: 'Cuma kalian berdua yang bisa membukanya.',
            meeting: true,
        });
    return (
        <>
            <SessionCard
                {...place}
                type="exchange"
                title={`${request.offer.offeredSkill} dan ${request.offer.wantedSkill}`}
                who={`Tukar skill bareng ${person.name}`}
                startAt={request.startAt}
                endAt={request.endAt}
                message={request.message}
                from={request.requester}
                ask={deciding}
                status={
                    deciding
                        ? `${name} nunggu jawabanmu`
                        : pending
                          ? `Tinggal tunggu ${name} setuju`
                          : accepted
                            ? meeting
                                ? undefined
                                : isOwner
                                  ? 'Tautannya belum ada'
                                  : 'Tautannya menyusul'
                            : done[request.status]
                }
                main={
                    (deciding || meeting || finishable || needsLink) && (
                        <>
                            {deciding && (
                                <>
                                    <button
                                        className="btn btn-primary"
                                        onClick={() =>
                                            setAction({
                                                status: 'accepted',
                                                title: `Tukar skill bareng ${name}?`,
                                                meeting: true,
                                            })
                                        }
                                    >
                                        <Check size={18} />
                                        Terima
                                    </button>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() =>
                                            setAction({
                                                status: 'declined',
                                                title: `Tolak ajakan ${name}?`,
                                                description: 'Dia dapat kabar. Tawaranmu tetap tampil.',
                                                destructive: true,
                                            })
                                        }
                                    >
                                        Tolak
                                    </button>
                                </>
                            )}
                            {finishable && (
                                <button
                                    className="btn btn-primary"
                                    onClick={() =>
                                        setAction({
                                            status: 'completed',
                                            title: 'Sudah selesai bertukar?',
                                            description: `Pertemuan bareng ${name} akan masuk riwayat.`,
                                        })
                                    }
                                >
                                    <Check size={18} />
                                    Sudah selesai
                                </button>
                            )}
                            {meeting && <Join url={request.meetingUrl!} first={!finishable} />}
                            {needsLink && (
                                <button
                                    className={`btn ${finishable ? 'btn-secondary' : 'btn-primary'}`}
                                    onClick={editMeeting}
                                >
                                    <Pencil size={16} />
                                    Tambah tautan
                                </button>
                            )}
                        </>
                    )
                }
                quiet={
                    ((isOwner && meeting) || (pending && isRequester) || (accepted && (isOwner || isRequester))) && (
                        <>
                            {isOwner && meeting && <Text onClick={editMeeting}>Ganti tautan</Text>}
                            {pending && isRequester && (
                                <Text
                                    onClick={() =>
                                        setAction({
                                            status: 'cancelled',
                                            title: 'Batalkan ajakanmu?',
                                            description: `${name} tidak perlu menjawab lagi.`,
                                            destructive: true,
                                        })
                                    }
                                >
                                    Batalkan ajakan
                                </Text>
                            )}
                            {accepted && (isOwner || isRequester) && (
                                <Text
                                    onClick={() =>
                                        setAction({
                                            status: 'cancelled',
                                            title: 'Batalkan pertemuan ini?',
                                            description: `${name} akan dapat kabar.`,
                                            destructive: true,
                                        })
                                    }
                                >
                                    Batalkan pertemuan
                                </Text>
                            )}
                        </>
                    )
                }
            />
            <ActionModal
                key={action?.title || 'closed'}
                action={action}
                onClose={() => setAction(null)}
                path={`/ajakan/${request.id}`}
                meetingUrl={request.meetingUrl}
            />
        </>
    );
}

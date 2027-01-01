import { Link } from '@inertiajs/react';
import { ArrowRight, Video } from '@/components/icons';
import { DateStub } from '@/components/date-stub';
import { Cards, DeckPage, FrontNote, Under } from '@/components/deck';
import { ExchangeRequestCard, MentoringCard, SessionCard, type Place } from '@/components/features/session-cards';
import { useClock } from '@/components/features/use-clock';
import { useFirst } from '@/components/more';
import type { ExchangeRequest, MentoringBooking, Workshop } from '@/lib/types';

type Entry =
    | { type: 'mentoring'; item: MentoringBooking }
    | { type: 'workshop'; item: Workshop }
    | { type: 'exchange'; item: ExchangeRequest };
const start = (entry: Entry) => new Date(entry.item.startAt).getTime();

// The nearest meeting lies on the front card. The colour of a row says what kind it is.
export default function SchedulePage({
    bookings,
    workshops,
    requests,
}: {
    bookings: MentoringBooking[];
    workshops: Workshop[];
    requests: ExchangeRequest[];
}) {
    const now = useClock();
    const entries: Entry[] = [
        ...bookings.map((item) => ({ type: 'mentoring' as const, item })),
        ...workshops.map((item) => ({ type: 'workshop' as const, item })),
        ...requests.map((item) => ({ type: 'exchange' as const, item })),
    ].sort((a, b) => start(a) - start(b));
    const isOver = (entry: Entry) =>
        new Date(entry.item.endAt).getTime() < now ||
        (entry.type !== 'workshop' && ['completed', 'cancelled', 'declined'].includes(entry.item.status));
    const [nearest, ...later] = entries.filter((entry) => !isOver(entry));
    const next = useFirst(later, 8);
    const past = useFirst(entries.filter(isOver).reverse(), 8);

    const card = (entry: Entry, place: Place) =>
        entry.type === 'mentoring' ? (
            <MentoringCard key={'m' + entry.item.id} {...place} booking={entry.item} />
        ) : entry.type === 'exchange' ? (
            <ExchangeRequestCard key={'e' + entry.item.id} {...place} request={entry.item} />
        ) : (
            <SessionCard
                key={'w' + entry.item.id}
                {...place}
                type="workshop"
                title={entry.item.title}
                who={`Workshop di ${entry.item.location}`}
                startAt={entry.item.startAt}
                endAt={entry.item.endAt}
                status={entry.item.published ? undefined : 'Ditunda dulu'}
                main={
                    entry.item.published &&
                    entry.item.meetingUrl &&
                    !isOver(entry) && (
                        <a
                            href={entry.item.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                        >
                            <Video size={18} />
                            Buka pertemuan
                        </a>
                    )
                }
                quiet={
                    <Link href={`/workshop/${entry.item.id}`} className="text-link">
                        Lihat tiketnya
                    </Link>
                }
            />
        );

    return (
        <DeckPage
            page="jadwal"
            picture={
                <div className="course-picture day" aria-hidden>
                    <DateStub date={new Date(now).toISOString()} weekday />
                </div>
            }
        >
            <div className="deck">
                {nearest ? (
                    card(nearest, { front: true })
                ) : (
                    <FrontNote art="pesawat" title="Jadwalmu masih kosong">
                        <Link href="/mentor" className="btn btn-primary">
                            Cari mentor
                            <ArrowRight size={18} />
                        </Link>
                    </FrontNote>
                )}
                {later.length > 0 && (
                    <Cards label="Sesudah itu">{next.shown.map((entry, at) => card(entry, { at }))}</Cards>
                )}
                {next.more}
            </div>
            {past.shown.length > 0 && (
                <Under label="Yang sudah lewat">
                    <Cards label="Yang sudah lewat" alone>
                        {past.shown.map((entry, at) => card(entry, { at }))}
                    </Cards>
                    {past.more}
                </Under>
            )}
        </DeckPage>
    );
}

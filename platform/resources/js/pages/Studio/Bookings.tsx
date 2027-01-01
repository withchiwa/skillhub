import { Link } from '@inertiajs/react';
import { ArrowRight } from '@/components/icons';
import { useFirst } from '@/components/more';
import { Cards, DeckPage, FrontNote, Under } from '@/components/deck';
import { MentoringCard, type Place } from '@/components/features/session-cards';
import { useClock } from '@/components/features/use-clock';
import type { MentoringBooking, MentorSlot } from '@/lib/types';

// The first page of a mentor: who wants to talk now, and who comes after.
export default function MentorSessionsPage({ bookings, slots }: { bookings: MentoringBooking[]; slots: MentorSlot[] }) {
    const now = useClock();
    // A confirmed session stays on top until the mentor marks it as done, also when its time has passed.
    const isPast = (item: MentoringBooking) =>
        item.status !== 'confirmed' && (item.status !== 'pending' || new Date(item.startAt).getTime() < now);
    const byTime = [...bookings].sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
    const sessions = byTime.filter((item) => !isPast(item));
    const asking = sessions.filter((item) => item.status === 'pending').length;
    const past = useFirst(byTime.filter(isPast).reverse(), 6);
    // A student who waits for an answer goes before the next meeting.
    const next = sessions.find((item) => item.status === 'pending') || sessions[0];
    const rest = useFirst(
        sessions.filter((item) => item !== next),
        6,
    );
    const open = slots.some((item) => !item.booked && new Date(item.startAt).getTime() > now);

    const card = (booking: MentoringBooking, place: Place) => (
        <MentoringCard key={booking.id} {...place} booking={booking} />
    );

    return (
        <DeckPage page="studio" text={asking ? `${asking} orang nunggu jawabanmu.` : undefined}>
            <div className="deck">
                {next ? (
                    card(next, { front: true })
                ) : (
                    <FrontNote
                        art="salam"
                        title="Belum ada yang mau ngobrol"
                        text={open ? 'Jam kosongmu sudah terbuka. Tinggal tunggu yang datang.' : undefined}
                    >
                        {!open && (
                            <Link href="/studio/jam" className="btn btn-primary">
                                Buka jam kosong
                                <ArrowRight size={18} />
                            </Link>
                        )}
                    </FrontNote>
                )}
                {rest.shown.length > 0 && (
                    <Cards label="Sesi lainnya">{rest.shown.map((booking, at) => card(booking, { at }))}</Cards>
                )}
                {rest.more}
            </div>
            {past.shown.length > 0 && (
                <Under label="Sesi yang sudah lewat">
                    <Cards label="Sesi yang sudah lewat" alone>
                        {past.shown.map((booking, at) => card(booking, { at }))}
                    </Cards>
                    {past.more}
                </Under>
            )}
        </DeckPage>
    );
}

import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Check, CheckCheck } from '@/components/icons';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { EmptyState } from '@/components/ui';
import { Art, type ArtName, PageCover } from '@/components/page-cover';
import { formatDate, formatTime } from '@/lib/format';
import { useFirst } from '@/components/more';
import type { Notification } from '@/lib/types';

// Old messages may point to a page that is gone.
const knownRoutes =
    /^\/(?:beranda|jelajah|belajar|mentor|workshop|tukar-skill|jadwal|karya|studio|profil|admin|notifikasi|jadi-mentor)(?:\/[a-zA-Z0-9_-]+)*\/?$/;

// Each message carries the drawing of the area it is about.
const drawings: [string, ArtName][] = [
    ['/jelajah', 'kelas'],
    ['/belajar', 'kelas'],
    ['/mentor', 'mentor'],
    ['/studio/karya', 'karya'],
    ['/studio', 'mentor'],
    ['/jadi-mentor', 'mentor'],
    ['/admin', 'salam'],
    ['/workshop', 'workshop'],
    ['/tukar-skill', 'tukar'],
    ['/karya', 'karya'],
];
const drawing = (link: string) => drawings.find(([path]) => link.startsWith(path))?.[1] || 'pesawat';

const open = ({ link }: Notification) => router.visit(knownRoutes.test(link) ? link : '/beranda');

export default function NotificationsPage({ notifications }: { notifications: Notification[] }) {
    const toast = useToast();
    const [tab, setTab] = useState('all');
    const [busy, setBusy] = useState<string | null>(null);
    const unread = notifications.filter((notification) => !notification.read).length;
    const visible = notifications.filter((notification) => tab === 'all' || !notification.read);
    const { shown, more } = useFirst(visible, 10);
    async function markRead(notification?: Notification) {
        if (busy) return;
        setBusy(notification?.id || 'all');
        try {
            await send('put', '/notifikasi', notification ? { ids: [notification.id] } : {});
            if (!notification) toast('Semua notifikasi sudah ditandai dibaca.');
        } catch (cause) {
            toast(messageOf(cause), 'error');
        } finally {
            setBusy(null);
        }
    }
    async function follow(notification: Notification) {
        if (!notification.read) await markRead(notification);
        open(notification);
    }
    return (
        <div className="page-stack">
            <PageCover
                page="notifikasi"
                action={
                    <button className="btn btn-secondary" disabled={!!busy || unread === 0} onClick={() => markRead()}>
                        <CheckCheck size={18} />
                        {busy === 'all' ? 'Menandai…' : 'Tandai semua dibaca'}
                    </button>
                }
            />
            <div className="tabs">
                <button
                    className={`tab ${tab === 'all' ? 'active' : ''}`}
                    aria-pressed={tab === 'all'}
                    onClick={() => setTab('all')}
                >
                    Semua notifikasi
                </button>
                <button
                    className={`tab ${tab === 'unread' ? 'active' : ''}`}
                    aria-pressed={tab === 'unread'}
                    onClick={() => setTab('unread')}
                >
                    Belum dibaca{unread > 0 && <span className="tab-count">{unread}</span>}
                </button>
            </div>
            {visible.length ? (
                <>
                    <ul className="letters">
                        {shown.map((notification) => (
                            <li key={notification.id} className="letter" data-unread={!notification.read}>
                                <Art name={drawing(notification.link)} />
                                <div>
                                    <h2>
                                        <button disabled={!!busy} onClick={() => follow(notification)}>
                                            {notification.title}
                                        </button>
                                    </h2>
                                    <p className="clamp-2">{notification.message}</p>
                                    <time dateTime={notification.createdAt}>
                                        {formatDate(notification.createdAt, {
                                            day: 'numeric',
                                            month: 'short',
                                            year: undefined,
                                        })}
                                        , {formatTime(notification.createdAt)}
                                    </time>
                                </div>
                                {!notification.read && (
                                    <button
                                        className="icon-button"
                                        disabled={!!busy}
                                        aria-label={`Tandai dibaca: ${notification.title}`}
                                        title="Tandai dibaca"
                                        onClick={() => markRead(notification)}
                                    >
                                        <Check size={18} />
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                    {more}
                </>
            ) : (
                <EmptyState
                    art={tab === 'unread' ? 'salam' : 'pesawat'}
                    title={tab === 'unread' ? 'Semua sudah kamu baca' : 'Belum ada kabar'}
                    description={
                        tab === 'unread'
                            ? 'Tidak ada notifikasi baru.'
                            : 'Notifikasi muncul saat ada perubahan jadwal, pendaftaran kegiatan, dan ulasan karya.'
                    }
                    action={
                        tab === 'unread' ? (
                            <button className="btn btn-secondary" onClick={() => setTab('all')}>
                                Lihat semua notifikasi
                            </button>
                        ) : undefined
                    }
                />
            )}
        </div>
    );
}

import { Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { ArrowRight, Search } from '@/components/icons';
import { Badge, CoverArt, EmptyState } from '@/components/ui';
import { Select } from '@/components/controls';
import { DateStub } from '@/components/date-stub';
import { PageCover } from '@/components/page-cover';
import { formatTime } from '@/lib/format';
import { useClock } from '@/components/features/use-clock';
import { useFirst } from '@/components/more';
import type { Workshop } from '@/lib/types';

export default function WorkshopsPage({ workshops: data }: { workshops: Workshop[] }) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('Semua kategori');
    const [tab, setTab] = useState('upcoming');
    const now = useClock();
    const categories = useMemo(() => [...new Set(data.map((item) => item.category))].sort(), [data]);
    const workshops = useMemo(
        () =>
            data
                .filter(
                    (item) =>
                        (tab === 'registered'
                            ? item.registered
                            : tab === 'past'
                              ? new Date(item.startAt).getTime() <= now
                              : new Date(item.startAt).getTime() > now) &&
                        (category === 'Semua kategori' || item.category === category) &&
                        `${item.title} ${item.description} ${item.host.name}`
                            .toLowerCase()
                            .includes(query.trim().toLowerCase()),
                )
                .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()),
        [data, query, category, tab, now],
    );
    const { shown, more } = useFirst(workshops, 6);
    return (
        <div className="page-stack">
            <PageCover page="workshop" />
            <div className="tabs" aria-label="Filter kegiatan">
                {[
                    { id: 'upcoming', label: 'Akan datang' },
                    { id: 'registered', label: 'Tiketku' },
                    { id: 'past', label: 'Sudah lewat' },
                ].map((item) => (
                    <button
                        key={item.id}
                        className={`tab ${tab === item.id ? 'active' : ''}`}
                        aria-pressed={tab === item.id}
                        onClick={() => setTab(item.id)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
            <div className="filter-bar">
                <label className="search-input">
                    <Search size={18} />
                    <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Cari workshop…"
                        aria-label="Cari workshop"
                    />
                </label>
                <Select
                    label="Kategori workshop"
                    value={category}
                    onChange={setCategory}
                    options={['Semua kategori', ...categories].map((item) => ({ value: item, label: item }))}
                />
            </div>
            {workshops.length ? (
                <>
                    <ul className="tickets workshop-list">
                        {shown.map((item) => {
                            const seats = Math.max(0, item.capacity - item.registrationCount);
                            return (
                                <li key={item.id} className={'ticket workshop-ticket cover-' + item.cover}>
                                    <DateStub date={item.startAt} weekday />
                                    <div className="ticket-body">
                                        <h2>
                                            <Link href={`/workshop/${item.id}`}>{item.title}</Link>
                                        </h2>
                                        <p>
                                            {formatTime(item.startAt)}, {item.location}
                                        </p>
                                        {(!item.published || item.registered || seats <= 10) && (
                                            <p className="ticket-foot">
                                                {!item.published ? (
                                                    <Badge tone="orange">Ditunda</Badge>
                                                ) : item.registered ? (
                                                    <Badge tone="green">Kamu terdaftar</Badge>
                                                ) : (
                                                    <Badge tone={seats ? 'orange' : 'neutral'}>
                                                        {seats ? `Sisa ${seats} tempat` : 'Sudah penuh'}
                                                    </Badge>
                                                )}
                                            </p>
                                        )}
                                    </div>
                                    <CoverArt kind={item.cover} />
                                </li>
                            );
                        })}
                    </ul>
                    {more}
                </>
            ) : (
                <EmptyState
                    art="workshop"
                    title={
                        tab === 'registered' ? 'Belum ada workshop yang kamu ikuti' : 'Belum ada workshop yang sesuai'
                    }
                    description={
                        tab === 'registered'
                            ? 'Tiket workshop yang kamu ambil akan tersimpan di sini.'
                            : 'Coba kata kunci atau kategori lain. Kegiatan baru akan muncul di sini setelah dipublikasikan.'
                    }
                    action={
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setTab('upcoming');
                                setCategory('Semua kategori');
                                setQuery('');
                            }}
                        >
                            Jelajahi workshop
                            <ArrowRight size={16} />
                        </button>
                    }
                />
            )}
        </div>
    );
}

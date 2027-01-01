import { useState } from 'react';
import { ArrowRight, Plus } from '@/components/icons';
import { Avatar, Badge, CoverArt, Field, Form, Modal } from '@/components/ui';
import { NumberField, StartAndEnd } from '@/components/controls';
import { DateStub } from '@/components/date-stub';
import { Step, Under } from '@/components/deck';
import { Art, CoverSearch, PageCover } from '@/components/page-cover';
import { useFirst } from '@/components/more';
import { useClock } from '@/components/features/use-clock';
import { formatDate, hours, matches, toISO, toLocalInput } from '@/lib/format';
import { send } from '@/lib/server';
import type { PublicUser, Workshop } from '@/lib/types';
import { CoverSelect, Doors, inState, MentorSelect, Publish, StatePills } from '@/components/admin/parts';
import { useChange } from '@/components/features/use-change';
import { valuesOf } from '@/lib/form';

function Tickets({ items, onOpen }: { items: Workshop[]; onOpen: (workshop: Workshop) => void }) {
    const { shown, more } = useFirst(items, 6);
    return (
        <>
            <ul className="tickets workshop-list">
                {shown.map((item) => (
                    <li key={item.id} className={'ticket workshop-ticket cover-' + item.cover}>
                        <DateStub date={item.startAt} weekday />
                        <div className="ticket-body">
                            <h2>
                                <button type="button" aria-haspopup="dialog" onClick={() => onOpen(item)}>
                                    {item.title}
                                </button>
                            </h2>
                            <p>
                                {hours(item)}, {item.location}
                            </p>
                            <p className="ticket-foot">
                                {!item.published && <Badge tone="orange">Draf</Badge>}
                                <Badge tone={item.registrationCount >= item.capacity ? 'green' : 'neutral'}>
                                    {item.registrationCount} dari {item.capacity} tempat
                                </Badge>
                            </p>
                        </div>
                        <CoverArt kind={item.cover} />
                    </li>
                ))}
            </ul>
            {more}
        </>
    );
}

// First a look at the ticket. Changing it takes two short steps: what it is, then when and where.
function Desk({ workshop, mentors, onClose }: { workshop?: Workshop; mentors: PublicUser[]; onClose: () => void }) {
    const [step, setStep] = useState(workshop ? 'look' : 'what');
    const [what, setWhat] = useState<Record<string, string>>({});
    const { busy, change, clear, problem } = useChange();
    const go = (next: string) => {
        clear();
        setStep(next);
    };
    const editing = step === 'what' || step === 'when';
    const title =
        step === 'publish'
            ? workshop!.published
                ? 'Jadikan draf?'
                : 'Terbitkan sekarang?'
            : step === 'look'
              ? workshop!.title
              : workshop
                ? 'Ubah workshop'
                : 'Workshop baru';
    const path = workshop ? `/admin/workshop/${workshop.id}` : '/admin/workshop';
    // An unchanged time keeps its seconds, so nobody is told about a move that did not happen.
    const time = (value: string, old?: string) => (old && value === toLocalInput(old) ? old : toISO(value));

    return (
        <Modal
            open
            onClose={() => {
                if (!busy) onClose();
            }}
            title={title}
        >
            <div className="stack" key={editing ? 'edit' : step}>
                {step === 'look' && workshop && (
                    <>
                        <div className="pass-look">
                            <DateStub date={workshop.startAt} weekday />
                            <div>
                                <strong>{formatDate(workshop.startAt, { weekday: 'long', month: 'long' })}</strong>
                                <span>
                                    {hours(workshop)} WIB, {workshop.location}
                                </span>
                            </div>
                        </div>
                        <p className="preserve-lines">{workshop.description}</p>
                        <p className="project-mentor">
                            <Avatar name={workshop.host.name} size={42} />
                            <span>
                                <strong>{workshop.host.name}</strong>
                                {workshop.registrationCount} dari {workshop.capacity} tempat terisi
                                {!workshop.meetingUrl && ', belum ada tautan pertemuan'}
                            </span>
                        </p>
                        <Doors item={workshop} onEdit={() => go('what')} onPublish={() => go('publish')} />
                    </>
                )}
                {step === 'publish' && workshop && (
                    <Publish
                        item={workshop}
                        busy={busy}
                        problem={problem}
                        onNo={() => go('look')}
                        onYes={() =>
                            change(
                                () => send('put', path + '/terbit', { published: !workshop.published }),
                                workshop.published ? 'Workshopnya jadi draf.' : 'Workshopnya sudah terbit.',
                                onClose,
                            )
                        }
                    />
                )}
                {editing && (
                    <div className="two-steps">
                        <Step open={step === 'what'}>
                            <Form
                                className="stack"
                                onSubmit={(event) => {
                                    const read = valuesOf(event);
                                    setWhat({
                                        title: read('title'),
                                        description: read('description'),
                                        category: read('category'),
                                        cover: read('cover'),
                                    });
                                    go('when');
                                }}
                            >
                                <Field label="Judul">
                                    <input
                                        className="input"
                                        name="title"
                                        defaultValue={workshop?.title}
                                        placeholder="Rancang portofolio pertamamu"
                                        required
                                        minLength={3}
                                        maxLength={160}
                                    />
                                </Field>
                                <Field label="Acaranya ngapain?">
                                    <textarea
                                        className="textarea"
                                        name="description"
                                        defaultValue={workshop?.description}
                                        required
                                        minLength={20}
                                        maxLength={5000}
                                        rows={4}
                                        placeholder="Yang dikerjakan, hasilnya apa, dan perlu bawa apa…"
                                    />
                                </Field>
                                <div className="form-grid">
                                    <Field label="Kategori">
                                        <input
                                            className="input"
                                            name="category"
                                            defaultValue={workshop?.category}
                                            required
                                            minLength={2}
                                            maxLength={70}
                                            placeholder="Desain, Teknologi…"
                                        />
                                    </Field>
                                    <CoverSelect value={workshop?.cover} />
                                </div>
                                <div className="form-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => (workshop ? go('look') : onClose())}
                                    >
                                        Batal
                                    </button>
                                    <button className="btn btn-primary">
                                        Lanjut
                                        <ArrowRight size={17} />
                                    </button>
                                </div>
                            </Form>
                        </Step>
                        <Step open={step === 'when'}>
                            <Form
                                className="stack"
                                onSubmit={(event) => {
                                    const read = valuesOf(event);
                                    const startAt = time(read('startAt'), workshop?.startAt),
                                        endAt = time(read('endAt'), workshop?.endAt);
                                    const body = {
                                        ...what,
                                        startAt,
                                        endAt,
                                        location: read('location'),
                                        meetingUrl: read('meetingUrl') || null,
                                        capacity: Number(read('capacity')),
                                        hostId: read('hostId'),
                                    };
                                    void change(
                                        () => send(workshop ? 'put' : 'post', path, body),
                                        workshop ? 'Perubahannya tersimpan.' : 'Workshopnya tersimpan sebagai draf.',
                                        onClose,
                                    );
                                }}
                            >
                                <div className="form-grid">
                                    <StartAndEnd
                                        start={workshop && toLocalInput(workshop.startAt)}
                                        end={workshop && toLocalInput(workshop.endAt)}
                                        upcoming={!workshop}
                                    />
                                    <MentorSelect
                                        mentors={mentors}
                                        name="hostId"
                                        value={workshop?.host.id}
                                        label="Yang mengisi"
                                    />
                                    <Field label="Tempat duduk">
                                        <NumberField
                                            name="capacity"
                                            defaultValue={workshop?.capacity || 30}
                                            min={Math.max(1, workshop?.registrationCount || 0)}
                                            max={10000}
                                            unit="orang"
                                            required
                                        />
                                    </Field>
                                </div>
                                <Field label="Di mana?">
                                    <input
                                        className="input"
                                        name="location"
                                        defaultValue={workshop?.location}
                                        placeholder="Google Meet, atau alamatnya"
                                        required
                                        minLength={3}
                                        maxLength={200}
                                    />
                                </Field>
                                <Field label="Tautan pertemuan" hint="Boleh nyusul. Cuma yang ikut bisa melihatnya.">
                                    <input
                                        className="input"
                                        name="meetingUrl"
                                        type="url"
                                        pattern="https://.*"
                                        defaultValue={workshop?.meetingUrl || ''}
                                        placeholder="https://meet.google.com/..."
                                        maxLength={2048}
                                    />
                                </Field>
                                {!!workshop?.registrationCount && (
                                    <p className="small muted">
                                        Yang sudah ikut otomatis dikabari kalau waktu atau tempatnya berubah.
                                    </p>
                                )}
                                {problem}
                                <div className="form-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        disabled={busy}
                                        onClick={() => go('what')}
                                    >
                                        Kembali
                                    </button>
                                    <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                                        {busy ? 'Menyimpan…' : workshop ? 'Simpan' : 'Simpan draf'}
                                    </button>
                                </div>
                            </Form>
                        </Step>
                    </div>
                )}
            </div>
        </Modal>
    );
}

export default function Workshops({ workshops, mentors }: { workshops: Workshop[]; mentors: PublicUser[] }) {
    const [query, setQuery] = useState('');
    const [state, setState] = useState('');
    const [opened, setOpened] = useState<Workshop | 'new' | null>(null);
    const now = useClock();
    const at = (item: Workshop) => new Date(item.startAt).getTime();
    const found = workshops
        .filter(inState(state))
        .filter((item) => matches(query, item.title, item.host.name, item.location));
    const coming = found.filter((item) => new Date(item.endAt).getTime() > now).sort((a, b) => at(a) - at(b));
    const past = found.filter((item) => new Date(item.endAt).getTime() <= now).sort((a, b) => at(b) - at(a));
    return (
        <div className="page-stack">
            <PageCover
                page="admin-workshop"
                action={<CoverSearch label="Cari judul atau pengisi" value={query} onChange={setQuery} />}
            />
            <StatePills items={workshops} value={state} onChange={setState} />
            {found.length || !query ? (
                <section aria-label="Yang akan datang">
                    {!query && !state && (
                        <button type="button" className="ticket ticket-add" onClick={() => setOpened('new')}>
                            <Plus size={26} aria-hidden />
                            <strong>Workshop baru</strong>
                        </button>
                    )}
                    <Tickets key={query + state} items={coming} onOpen={setOpened} />
                </section>
            ) : (
                <div className="nothing">
                    <Art name="workshop" />
                    <h2>Belum ada workshop “{query.trim()}”</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setQuery('');
                            setState('');
                        }}
                    >
                        Lihat semua workshop
                    </button>
                </div>
            )}
            {past.length > 0 && (
                <Under label="Yang sudah lewat">
                    <Tickets items={past} onOpen={setOpened} />
                </Under>
            )}
            {opened && (
                <Desk
                    workshop={opened === 'new' ? undefined : opened}
                    mentors={mentors}
                    onClose={() => setOpened(null)}
                />
            )}
        </div>
    );
}

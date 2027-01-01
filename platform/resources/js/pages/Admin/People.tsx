import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Avatar, Modal } from '@/components/ui';
import { Cards, FoldCard } from '@/components/deck';
import { Art, CoverSearch, PageCover } from '@/components/page-cover';
import { useFirst } from '@/components/more';
import { formatDate } from '@/lib/format';
import { roles } from '@/lib/roles';
import { send } from '@/lib/server';
import type { Role, Account } from '@/lib/types';
import { useUser } from '@/lib/user';
import { useChange } from '@/components/features/use-change';

const names = Object.entries(roles).map(([id, role]) => [id, role.label] as [Role, string]);
interface Question {
    title: string;
    text: string;
    yes: string;
    person: Account;
    body: { role?: Role; active?: boolean };
    dangerous: boolean;
}

function List({ people, onAsk }: { people: Account[]; onAsk: (question: Question) => void }) {
    const user = useUser();
    const { shown, more } = useFirst(people, 10);
    const setRole = (person: Account, role: Role) =>
        onAsk({
            title: `Jadikan ${roles[role].label.toLowerCase()}?`,
            yes: 'Ya, ubah peran',
            person,
            body: { role },
            dangerous: role === 'admin',
            text: `Akses ${person.name} ikut berubah, dan perlu masuk lagi.${person.id === user.id ? ' Kamu akan keluar dari akun ini.' : ''}`,
        });
    const setActive = (person: Account) =>
        onAsk({
            title: person.active ? 'Nonaktifkan akun ini?' : 'Aktifkan lagi?',
            yes: person.active ? 'Ya, nonaktifkan' : 'Ya, aktifkan',
            person,
            body: { active: !person.active },
            dangerous: person.active,
            text: person.active
                ? `${person.name} langsung keluar dan tidak bisa masuk. Jadwal mentoring dan tukar skill yang aktif ikut batal. Datanya tetap tersimpan.`
                : `${person.name} bisa masuk lagi. Jadwal yang sudah batal tidak kembali sendiri.`,
        });
    return (
        <>
            <Cards label="Pengguna" alone>
                {shown.map((person, at) => (
                    <FoldCard
                        key={person.id}
                        at={at}
                        state={person.active ? 'read' : 'ask'}
                        lead={<Avatar name={person.name} size={42} />}
                        title={person.id === user.id ? `${person.name} (kamu)` : person.name}
                        note={`${person.active ? roles[person.role].label : 'Dinonaktifkan'}, ${person.email}`}
                    >
                        <p>
                            {person.university && `${person.university}, `}bergabung {formatDate(person.createdAt)}.
                        </p>
                        <div className="role-pick" role="group" aria-label={`Peran ${person.name}`}>
                            {names.map(([role, label]) => (
                                <button
                                    type="button"
                                    key={role}
                                    className={`pill${person.role === role ? ' active' : ''}`}
                                    aria-pressed={person.role === role}
                                    onClick={() => {
                                        if (role !== person.role) setRole(person, role);
                                    }}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div className="deck-quiet">
                            <button type="button" className="text-link" onClick={() => setActive(person)}>
                                {person.active ? 'Nonaktifkan akun' : 'Aktifkan lagi'}
                            </button>
                        </div>
                    </FoldCard>
                ))}
            </Cards>
            {more}
        </>
    );
}

// The search runs on the server, so it reaches every account and not only the newest.
interface Props {
    people: Account[];
    query: string;
    role: string;
    totals: { users: number; mentors: number };
}

export default function People({ people, query, role, totals }: Props) {
    const [typed, setTyped] = useState(query);
    // The old answer stays until the new one is here.
    const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
    function find(q: string, group: string) {
        clearTimeout(pause.current);
        router.get(
            '/admin/pengguna',
            { ...(q.trim() && { q: q.trim() }), ...(group && { role: group }) },
            {
                only: ['people', 'query', 'role'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
                showProgress: false,
            },
        );
    }
    useEffect(() => () => clearTimeout(pause.current), []);
    function search(q: string) {
        setTyped(q);
        clearTimeout(pause.current);
        pause.current = setTimeout(() => find(q, role), 250);
    }
    function reset() {
        setTyped('');
        find('', '');
    }
    const [asking, setAsking] = useState<Question | null>(null);
    const { busy, change, clear, problem } = useChange();
    const count = (value: number) => value.toLocaleString('id-ID');
    const apply = ({ person, body }: Question) =>
        change(
            () => send('put', `/admin/pengguna/${person.id}`, { role: person.role, active: person.active, ...body }),
            'Perubahannya tersimpan.',
            () => setAsking(null),
        );

    return (
        <div className="page-stack">
            <PageCover
                page="admin-pengguna"
                text={`${count(totals.users)} akun, ${count(totals.mentors)} di antaranya mentor.`}
                action={<CoverSearch label="Cari nama, email, atau kampus" value={typed} onChange={search} />}
            />
            <div className="category-pills" role="group" aria-label="Peran">
                {[['', 'Semua'], ...names, ['inactive', 'Nonaktif']].map(([id, label]) => (
                    <button
                        key={id}
                        className={`pill${role === id ? ' active' : ''}`}
                        aria-pressed={role === id}
                        onClick={() => find(typed, id)}
                    >
                        {label}
                    </button>
                ))}
            </div>
            {people.length ? (
                <section aria-label="Daftar pengguna">
                    <List
                        key={query + role}
                        people={people}
                        onAsk={(question) => {
                            clear();
                            setAsking(question);
                        }}
                    />
                </section>
            ) : (
                <div className="nothing">
                    <Art name="tanya" />
                    <h2>{query ? `Tidak ada “${query}”` : 'Belum ada di sini'}</h2>
                    {(query || role) && (
                        <button className="btn btn-primary" onClick={reset}>
                            Lihat semua pengguna
                        </button>
                    )}
                </div>
            )}
            <Modal
                open={!!asking}
                onClose={() => {
                    if (!busy) setAsking(null);
                }}
                title={asking?.title || ''}
            >
                <div className="stack">
                    <p className="muted">{asking?.text}</p>
                    {problem}
                    <div className="form-actions">
                        <button className="btn btn-secondary" disabled={busy} onClick={() => setAsking(null)}>
                            Kembali
                        </button>
                        <button
                            className={`btn ${asking?.dangerous ? 'btn-danger' : 'btn-primary'}`}
                            disabled={busy}
                            aria-busy={busy}
                            onClick={() => asking && apply(asking)}
                        >
                            {busy ? 'Menyimpan…' : asking?.yes}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

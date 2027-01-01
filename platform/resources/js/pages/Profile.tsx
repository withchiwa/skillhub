import { Link, router } from '@inertiajs/react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Eye } from '@/components/icons';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { Avatar, Field, Form } from '@/components/ui';
import { Brief } from '@/components/brief';
import { Cards, DeckPage, FoldCard, Step } from '@/components/deck';
import { AccountPassword } from '@/components/account-password';
import { SharePortfolioButton } from '@/components/features/portfolio';
import { InstallApp } from '@/components/features/install-app';
import { formatDate } from '@/lib/format';
import type { Stats, User } from '@/lib/types';
import { useUser } from '@/lib/user';

const fields = (user: User) => ({
    name: user.name,
    headline: user.headline,
    bio: user.bio,
    university: user.university,
    skills: user.skills.join(', '),
});

// The front card is you, the way others see you. It opens into the form and closes again once it is saved.
export default function ProfilePage({ stats }: { stats?: Stats }) {
    const user = useUser();
    const toast = useToast();
    const [profile, setProfile] = useState(() => fields(user));
    const [editing, setEditing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [profileError, setProfileError] = useState('');
    async function saveProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setProfileError('');
        try {
            const skills = [
                ...new Set(
                    profile.skills
                        .split(',')
                        .map((skill) => skill.trim())
                        .filter(Boolean),
                ),
            ];
            if (skills.length > 12) throw new Error('Tambahkan maksimal 12 keterampilan.');
            if (skills.some((skill) => skill.length > 50))
                throw new Error('Nama setiap keterampilan maksimal 50 karakter.');
            const saved = await send<{ user: User }>('put', '/profil', { ...profile, skills });
            setProfile(fields(saved.user));
            setEditing(false);
            toast('Profilmu tersimpan.');
        } catch (cause) {
            setProfileError(messageOf(cause));
        } finally {
            setBusy(false);
        }
    }
    async function publish(portfolioPublic: boolean) {
        if (busy) return;
        setBusy(true);
        try {
            await send('put', '/profil/portofolio', { public: portfolioPublic });
            toast(portfolioPublic ? 'Portofoliomu sekarang publik.' : 'Portofoliomu sekarang privat.');
        } catch (cause) {
            toast(messageOf(cause), 'error');
        } finally {
            setBusy(false);
        }
    }
    const set = (field: keyof typeof profile) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setProfile({ ...profile, [field]: event.target.value });
    // Used as a mentor or admin, the cards about studying step aside.
    const studying = user.signedInAs !== 'mentor' && user.signedInAs !== 'admin';
    const role = user.role === 'admin' ? 'Admin' : user.role === 'mentor' ? 'Mentor' : 'Mahasiswa';

    return (
        <DeckPage
            page="profil"
            picture={
                <div className="course-picture photo" aria-hidden>
                    <Avatar name={user.name} size={176} />
                </div>
            }
        >
            <div className="deck">
                <section className="deck-front meet">
                    <Step open={!editing}>
                        <div className="me">
                            <div className="deck-copy">
                                <h2>{user.name}</h2>
                                <p>
                                    {user.headline || role}
                                    {user.university && <span>{user.university}</span>}
                                </p>
                                {user.bio && (
                                    <Brief text={user.bio} title="Tentangmu">
                                        <p className="preserve-lines">{user.bio}</p>
                                    </Brief>
                                )}
                            </div>
                            <button className="btn btn-primary" onClick={() => setEditing(true)}>
                                {user.bio && user.university ? 'Ubah profil' : 'Lengkapi profil'}
                            </button>
                        </div>
                    </Step>
                    <Step open={editing}>
                        <Form onSubmit={saveProfile} className="stack">
                            <div className="form-grid">
                                <Field label="Nama lengkap">
                                    <input
                                        className="input"
                                        name="name"
                                        autoComplete="name"
                                        value={profile.name}
                                        onChange={set('name')}
                                        required
                                        minLength={2}
                                        maxLength={80}
                                    />
                                </Field>
                                <Field label="Kampus">
                                    <input
                                        className="input"
                                        name="university"
                                        autoComplete="organization"
                                        value={profile.university}
                                        onChange={set('university')}
                                        maxLength={120}
                                        placeholder="Nama kampusmu"
                                    />
                                </Field>
                            </div>
                            <Field label="Kamu siapa?">
                                <input
                                    className="input"
                                    name="headline"
                                    value={profile.headline}
                                    onChange={set('headline')}
                                    maxLength={140}
                                    placeholder="Mahasiswa Informatika"
                                />
                            </Field>
                            <Field label="Ceritakan sedikit">
                                <textarea
                                    className="textarea"
                                    name="bio"
                                    value={profile.bio}
                                    onChange={set('bio')}
                                    maxLength={2000}
                                    rows={4}
                                    placeholder="Aku lagi suka…"
                                />
                            </Field>
                            <Field label="Keterampilan" hint="Pisahkan dengan koma, maksimal 12.">
                                <input
                                    className="input"
                                    name="skills"
                                    value={profile.skills}
                                    onChange={set('skills')}
                                    maxLength={620}
                                    placeholder="Desain UI, React, Fotografi"
                                />
                            </Field>
                            {profileError && (
                                <p className="form-error" role="alert">
                                    {profileError}
                                </p>
                            )}
                            <div className="deck-act">
                                <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                                    {busy ? 'Menyimpan…' : 'Simpan'}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={busy}
                                    onClick={() => {
                                        setProfile(fields(user));
                                        setProfileError('');
                                        setEditing(false);
                                    }}
                                >
                                    Batal
                                </button>
                            </div>
                        </Form>
                    </Step>
                </section>
                <Cards label="Akunmu">
                    {user.signedInAs === 'mentor' && (
                        <FoldCard at={0} title="Halaman mentormu" note="Yang dilihat mahasiswa sebelum memilih jam">
                            <p>
                                {user.skills.length ? (
                                    <>
                                        Kamu bisa bantu soal <strong>{user.skills.slice(0, 6).join(', ')}</strong>.
                                    </>
                                ) : (
                                    'Isi keterampilanmu, biar gampang ditemukan.'
                                )}
                            </p>
                            <div className="deck-act">
                                <Link className="btn btn-secondary" href={`/mentor/${user.id}`}>
                                    <Eye size={17} />
                                    Lihat
                                </Link>
                            </div>
                        </FoldCard>
                    )}
                    {studying && (
                        <FoldCard
                            at={0}
                            title="Portofolio"
                            note={user.portfolioPublic ? 'Bisa dibuka siapa pun lewat tautan' : 'Cuma kamu yang lihat'}
                        >
                            <label className="switch-label">
                                <input
                                    type="checkbox"
                                    role="switch"
                                    checked={user.portfolioPublic}
                                    disabled={busy}
                                    onChange={(event) => publish(event.target.checked)}
                                />
                                <span>
                                    <strong>Tampilkan ke semua orang</strong>
                                    <span className="small muted">Yang tampil cuma hasil proyek yang kamu pilih.</span>
                                </span>
                            </label>
                            {user.portfolioPublic ? (
                                <div className="deck-act">
                                    <a
                                        className="btn btn-secondary"
                                        href={`/portofolio/${user.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Eye size={17} />
                                        Lihat
                                    </a>
                                    <SharePortfolioButton userId={user.id} />
                                </div>
                            ) : (
                                <div className="deck-quiet">
                                    <Link className="text-link" href="/karya">
                                        Buka Proyekku
                                    </Link>
                                </div>
                            )}
                        </FoldCard>
                    )}
                    {studying && (
                        <FoldCard
                            at={1}
                            title="Catatan belajar"
                            note={`Sejak ${formatDate(user.createdAt)}`}
                            onOpen={() => router.reload({ only: ['stats'] })}
                        >
                            {stats ? (
                                <dl className="tally">
                                    {(
                                        [
                                            [stats.enrolledCourses, 'kelas'],
                                            [stats.completedLessons, 'materi'],
                                            [stats.mentoringSessions, 'mentoring'],
                                            [stats.projects, 'karya'],
                                        ] as const
                                    ).map(([value, label]) => (
                                        <div key={label}>
                                            <dd>{value}</dd>
                                            <dt>{label}</dt>
                                        </div>
                                    ))}
                                </dl>
                            ) : (
                                <p role="status">Menghitung…</p>
                            )}
                        </FoldCard>
                    )}
                    <FoldCard
                        at={2}
                        title="Kata sandi"
                        note="Ganti atau buat baru"
                        id="keamanan-akun"
                        start={window.location.hash === '#keamanan-akun'}
                    >
                        <AccountPassword />
                    </FoldCard>
                    <FoldCard at={3} title="Pasang di HP" note="Buka SkillHub dari layar utama">
                        <InstallApp />
                    </FoldCard>
                </Cards>
            </div>
        </DeckPage>
    );
}

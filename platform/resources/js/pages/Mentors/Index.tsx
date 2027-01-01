import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowRight } from '@/components/icons';
import { matches } from '@/lib/format';
import { Avatar } from '@/components/ui';
import { Art, CoverSearch, PageCover } from '@/components/page-cover';
import { EmptyChair } from '@/components/empty-scenes';
import { useFirst } from '@/components/more';
import type { Mentor, MentorApplication } from '@/lib/types';
import { useUser } from '@/lib/user';

// The skills several mentors share, most common first.
function commonSkills(mentors: Mentor[]) {
    const count = new Map<string, number>();
    for (const skill of mentors.flatMap((mentor) => mentor.skills)) count.set(skill, (count.get(skill) || 0) + 1);
    return [...count]
        .filter(([, times]) => times > 1)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([skill]) => skill);
}

// One card is one link, drawn as the video call it leads to.
function MentorGrid({ mentors }: { mentors: Mentor[] }) {
    const { shown, more } = useFirst(mentors, 12);
    return (
        <>
            <div className="tile-grid">
                {shown.map((mentor) => (
                    <article className="tile mentor-tile" key={mentor.id}>
                        <div className="mentor-face" aria-hidden>
                            <div className="call">
                                <Avatar name={mentor.name} size={96} />
                            </div>
                        </div>
                        <h2>
                            <Link href={`/mentor/${mentor.id}`}>{mentor.name}</Link>
                        </h2>
                        <p className="mentor-job">
                            {mentor.headline || mentor.skills.slice(0, 2).join(', ') || 'Mentor SkillHub'}
                        </p>
                    </article>
                ))}
            </div>
            {more}
        </>
    );
}

// The way in for a student who would rather help than ask.
function Invitation({ isWaiting }: { isWaiting: boolean }) {
    return (
        <Link href="/jadi-mentor" className="invite">
            <span>
                <strong>{isWaiting ? 'Pengajuan mentormu lagi dibaca' : 'Mau jadi mentor juga?'}</strong>
                {isWaiting ? 'Lihat pengajuanmu' : 'Bantu teman dari yang kamu bisa'}
            </span>
            <Art name="mentor" />
            <ArrowRight size={24} aria-hidden />
        </Link>
    );
}

export default function MentorsPage({
    mentors: all,
    application,
}: {
    mentors: Mentor[];
    application: MentorApplication | null;
}) {
    const user = useUser();
    const [query, setQuery] = useState('');
    const [skill, setSkill] = useState('');

    if (!all.length)
        return (
            <div className="page-stack">
                <PageCover
                    page="mentor"
                    action={
                        <>
                            <p className="cover-wait">Mentor pertamanya lagi disiapkan.</p>
                            {user.role === 'admin' && (
                                <Link href="/admin/pengguna" className="btn btn-primary">
                                    Tambah mentor
                                    <ArrowRight size={18} />
                                </Link>
                            )}
                        </>
                    }
                />
                <EmptyChair />
            </div>
        );

    const found = all.filter(
        (mentor) =>
            (!skill || mentor.skills.includes(skill)) &&
            matches(query, mentor.name, mentor.headline, mentor.bio, ...mentor.skills),
    );
    // Topics only help once the list is longer than a screen.
    const topics = all.length > 8 ? commonSkills(all) : [];

    return (
        <div className="page-stack">
            <PageCover
                page="mentor"
                action={<CoverSearch label="Cari topik atau nama" value={query} onChange={setQuery} />}
            />
            {topics.length > 1 && (
                <div className="category-pills" role="group" aria-label="Topik">
                    {['', ...topics].map((topic) => (
                        <button
                            key={topic}
                            className={`pill${skill === topic ? ' active' : ''}`}
                            onClick={() => setSkill(topic)}
                            aria-pressed={skill === topic}
                        >
                            {topic || 'Semua'}
                        </button>
                    ))}
                </div>
            )}
            {(query || skill) && (
                <p className="sr-only" role="status">
                    {found.length} mentor ketemu
                </p>
            )}
            {found.length ? (
                <section aria-label="Daftar mentor">
                    <MentorGrid key={query + skill} mentors={found} />
                </section>
            ) : (
                <div className="nothing">
                    <Art name="tanya" />
                    <h2>{query ? `Belum ada mentor “${query.trim()}”` : 'Belum ada mentor di topik ini'}</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setQuery('');
                            setSkill('');
                        }}
                    >
                        Lihat semua mentor
                    </button>
                </div>
            )}
            {user.role === 'student' && <Invitation isWaiting={application?.status === 'pending'} />}
        </div>
    );
}

import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowRight, Search } from '@/components/icons';
import { formatDate, matches } from '@/lib/format';
import { Art, PageCover } from '@/components/page-cover';
import { EmptyLine } from '@/components/empty-scenes';
import { Folder, Folders } from '@/components/folder';
import { ProjectDialog } from '@/components/features/project-dialog';
import { useClock } from '@/components/features/use-clock';
import { useFirst } from '@/components/more';
import type { Project, Submission } from '@/lib/types';
import { useUser } from '@/lib/user';

interface Item {
    project: Project;
    submission?: Submission;
}

function List({ items, onOpen }: { items: Item[]; onOpen: (project: Project) => void }) {
    const { shown, more } = useFirst(items, 12);
    return (
        <>
            <Folders>
                {shown.map(({ project, submission }) => {
                    const graded = !!submission && submission.score !== null;
                    return (
                        <Folder
                            key={project.id}
                            title={project.title}
                            state={graded ? 'graded' : submission ? 'sent' : 'open'}
                            onOpen={() => onOpen(project)}
                            note={
                                graded
                                    ? `Nilai ${submission.score}`
                                    : submission
                                      ? 'Menunggu dinilai'
                                      : project.dueAt && `Sampai ${formatDate(project.dueAt, { year: undefined })}`
                            }
                        />
                    );
                })}
            </Folders>
            {more}
        </>
    );
}

export default function ProjectsPage({ projects, submissions }: { projects: Project[]; submissions: Submission[] }) {
    const user = useUser();
    const [query, setQuery] = useState('');
    const [opened, setOpened] = useState<Project | null>(null);
    const now = useClock();

    const work = (project: Project) => submissions.find((submission) => submission.project.id === project.id);
    const sent: Item[] = submissions.map((submission) => ({ project: submission.project, submission }));
    // A project that closed before anything was sent has nothing left to do, so it stays out of the list.
    const open: Item[] = projects
        .filter((project) => !work(project) && (!project.dueAt || new Date(project.dueAt).getTime() > now))
        .map((project) => ({ project }));
    const count = open.length + sent.length;

    if (!count)
        return (
            <div className="page-stack">
                <PageCover
                    page="karya"
                    text="Proyek baru lagi disiapkan."
                    action={
                        user.role === 'admin' && (
                            <Link href="/admin/proyek" className="btn btn-primary">
                                Tambah proyek
                                <ArrowRight size={18} />
                            </Link>
                        )
                    }
                />
                <EmptyLine />
            </div>
        );

    const find = (items: Item[]) =>
        items.filter(({ project, submission }) =>
            matches(query, project.title, project.courseTitle || '', submission?.title || ''),
        );
    const [todo, done] = [find(open), find(sent)];

    return (
        <div className="page-stack">
            <PageCover page="karya" />
            {count > 8 && (
                <div className="filter-bar">
                    <label className="search-input">
                        <Search size={18} aria-hidden />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Cari proyek"
                            aria-label="Cari proyek"
                        />
                    </label>
                </div>
            )}
            {query && (
                <p className="sr-only" role="status">
                    {todo.length + done.length} proyek ketemu
                </p>
            )}
            {todo.length > 0 && (
                <section>
                    <h2 className="sr-only">Belum dikerjakan</h2>
                    <List key={query} items={todo} onOpen={setOpened} />
                </section>
            )}
            {done.length > 0 && (
                <section>
                    <h2 className="tile-heading">Sudah dikirim</h2>
                    <List key={query} items={done} onOpen={setOpened} />
                </section>
            )}
            {!todo.length && !done.length && (
                <div className="nothing">
                    <Art name="tanya" />
                    <h2>Belum ada proyek “{query.trim()}”</h2>
                    <button className="btn btn-primary" onClick={() => setQuery('')}>
                        Lihat semua proyek
                    </button>
                </div>
            )}
            {opened && (
                <ProjectDialog
                    key={opened.id}
                    project={opened}
                    submission={work(opened)}
                    onClose={() => setOpened(null)}
                />
            )}
        </div>
    );
}

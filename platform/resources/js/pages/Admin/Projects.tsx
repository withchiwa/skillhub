import { useState } from 'react';
import { ArrowRight, Plus } from '@/components/icons';
import { Avatar, Field, Form, Modal } from '@/components/ui';
import { DateTimeField, Select } from '@/components/controls';
import { Folder, Folders } from '@/components/folder';
import { Art, CoverSearch, PageCover } from '@/components/page-cover';
import { useFirst } from '@/components/more';
import { formatDate, matches, toISO, toLocalInput } from '@/lib/format';
import { send } from '@/lib/server';
import type { Course, Project, PublicUser } from '@/lib/types';
import { Doors, drafts, inState, MentorSelect, Publish, StatePills } from '@/components/admin/parts';
import { useChange } from '@/components/features/use-change';
import { valuesOf } from '@/lib/form';

const due = (project: Project) => (project.dueAt ? 'Sampai ' + formatDate(project.dueAt) : 'Bebas kapan saja');

interface Props {
    projects: Project[];
    mentors: PublicUser[];
    courses: Course[];
}

// The folder students get, opened by the person who fills it.
function Desk({
    project,
    mentors,
    courses,
    onClose,
}: { project?: Project; onClose: () => void } & Omit<Props, 'projects'>) {
    const [step, setStep] = useState(project ? 'look' : 'edit');
    const { busy, change, clear, problem } = useChange();
    const go = (next: string) => {
        clear();
        setStep(next);
    };
    const title =
        step === 'publish'
            ? project!.published
                ? 'Jadikan draf?'
                : 'Terbitkan sekarang?'
            : step === 'look'
              ? project!.title
              : project
                ? 'Ubah proyek'
                : 'Proyek baru';
    const path = project ? `/admin/proyek/${project.id}` : '/admin/proyek';

    return (
        <Modal
            open
            onClose={() => {
                if (!busy) onClose();
            }}
            title={title}
            folder={{
                state: project?.published ? 'open' : 'draft',
                label: project ? (project.published ? due(project) : 'Draf') : 'Folder baru',
            }}
        >
            {step === 'look' && project ? (
                <div className="stack project-step" key={step}>
                    <p className="preserve-lines">{project.description}</p>
                    <p className="project-mentor">
                        <Avatar name={project.mentor.name} size={42} />
                        <span>
                            <strong>{project.mentor.name}</strong>yang menilai
                            {project.courseTitle && `, dari kelas ${project.courseTitle}`}
                        </span>
                    </p>
                    <Doors item={project} onEdit={() => go('edit')} onPublish={() => go('publish')} />
                </div>
            ) : step === 'publish' && project ? (
                <div className="stack project-step" key={step}>
                    <Publish
                        item={project}
                        busy={busy}
                        problem={problem}
                        onNo={() => go('look')}
                        onYes={() =>
                            change(
                                () => send('put', path + '/terbit', { published: !project.published }),
                                project.published ? 'Proyeknya jadi draf.' : 'Proyeknya sudah terbit.',
                                onClose,
                            )
                        }
                    />
                </div>
            ) : (
                <Form
                    className="stack project-step"
                    key={step}
                    onSubmit={(event) => {
                        const read = valuesOf(event),
                            until = read('dueAt');
                        const dueAt = !until
                            ? null
                            : project?.dueAt && until === toLocalInput(project.dueAt)
                              ? project.dueAt
                              : toISO(until);
                        const body = {
                            title: read('title'),
                            description: read('description'),
                            mentorId: read('mentorId'),
                            courseId: read('courseId') || null,
                            dueAt,
                        };
                        void change(
                            () => send(project ? 'put' : 'post', path, body),
                            project ? 'Perubahannya tersimpan.' : 'Proyeknya tersimpan sebagai draf.',
                            onClose,
                        );
                    }}
                >
                    <Field label="Judul">
                        <input
                            className="input"
                            name="title"
                            defaultValue={project?.title}
                            required
                            minLength={3}
                            maxLength={160}
                            placeholder="Rancang halaman produk lokal"
                        />
                    </Field>
                    <Field label="Tugasnya apa?">
                        <textarea
                            className="textarea"
                            name="description"
                            defaultValue={project?.description}
                            required
                            minLength={20}
                            maxLength={10000}
                            rows={6}
                            placeholder="Yang dibuat, yang dikumpulkan, dan cara menilainya…"
                        />
                    </Field>
                    <MentorSelect
                        mentors={mentors}
                        name="mentorId"
                        value={project?.mentor.id}
                        label="Siapa yang menilai?"
                    />
                    <Field label="Dari kelas">
                        <Select
                            name="courseId"
                            defaultValue={project?.courseId || ''}
                            options={[
                                { value: '', label: 'Tanpa kelas' },
                                ...courses.map((course) => ({
                                    value: course.id,
                                    label: course.title + (course.published ? '' : ' (draf)'),
                                })),
                            ]}
                        />
                    </Field>
                    <Field label="Paling lambat (WIB)" hint="Boleh kosong kalau bebas kapan saja.">
                        <DateTimeField
                            name="dueAt"
                            defaultValue={project?.dueAt ? toLocalInput(project.dueAt) : ''}
                            clearable
                        />
                    </Field>
                    {problem}
                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={busy}
                            onClick={() => (project ? go('look') : onClose())}
                        >
                            Batal
                        </button>
                        <button className="btn btn-primary" disabled={busy} aria-busy={busy}>
                            {busy ? (
                                'Menyimpan…'
                            ) : project ? (
                                'Simpan'
                            ) : (
                                <>
                                    Simpan draf
                                    <ArrowRight size={17} />
                                </>
                            )}
                        </button>
                    </div>
                </Form>
            )}
        </Modal>
    );
}

export default function Projects({ projects, ...choices }: Props) {
    const [query, setQuery] = useState('');
    const [state, setState] = useState('');
    const [opened, setOpened] = useState<Project | 'new' | null>(null);
    const found = drafts(projects)
        .filter(inState(state))
        .filter((item) => matches(query, item.title, item.mentor.name, item.courseTitle || ''));
    const list = useFirst(found, 11);
    return (
        <div className="page-stack">
            <PageCover
                page="admin-proyek"
                action={<CoverSearch label="Cari judul atau mentor" value={query} onChange={setQuery} />}
            />
            <StatePills items={projects} value={state} onChange={setState} />
            {found.length || !query ? (
                <section aria-label="Daftar proyek">
                    <Folders>
                        {!query && !state && (
                            <li className="folder folder-add">
                                <button type="button" onClick={() => setOpened('new')}>
                                    <Plus size={30} aria-hidden />
                                    <strong>Proyek baru</strong>
                                </button>
                            </li>
                        )}
                        {list.shown.map((item) => (
                            <Folder
                                key={item.id}
                                title={item.title}
                                state={item.published ? 'open' : 'draft'}
                                note={item.published ? due(item) : 'Draf'}
                                onOpen={() => setOpened(item)}
                            />
                        ))}
                    </Folders>
                    {list.more}
                </section>
            ) : (
                <div className="nothing">
                    <Art name="karya" />
                    <h2>Belum ada proyek “{query.trim()}”</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setQuery('');
                            setState('');
                        }}
                    >
                        Lihat semua proyek
                    </button>
                </div>
            )}
            {opened && (
                <Desk project={opened === 'new' ? undefined : opened} {...choices} onClose={() => setOpened(null)} />
            )}
        </div>
    );
}

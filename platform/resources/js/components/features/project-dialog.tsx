import { Link } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from '@/components/icons';
import { reader } from '@/lib/form';
import { messageOf, send as submit } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { useUser } from '@/lib/user';
import { Avatar, Field, Form, Modal } from '@/components/ui';
import { FileField } from '@/components/controls';
import { More } from '@/components/more';
import { Says } from '@/components/says';
import { LessonContent } from '@/components/features/lesson-content';
import { WorkLinks } from '@/components/features/portfolio';
import { formatDate, formatTime } from '@/lib/format';
import type { Project, Submission } from '@/lib/types';

// The first sentence says what to make, so it stands apart from the details after it.
const brief = (text: string) =>
    /^\s*([-*+>#`]|\d+[.)]\s)/.test(text)
        ? text
        : text.trim().replace(/^([^\n]{10,170}?[a-z0-9)]{3}[.!?])[ \t]+(?=[A-Z])/, '$1\n\n');

// One dialog follows a project from its task to its grade. Each step shows only what that step needs.
export function ProjectDialog({
    project,
    submission,
    inClass = false,
    onClose,
}: {
    project: Project;
    submission?: Submission;
    inClass?: boolean;
    onClose: () => void;
}) {
    const user = useUser();
    const toast = useToast();
    const [step, setStep] = useState<'look' | 'send' | 'share'>('look');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const content = useRef<HTMLDivElement>(null);
    const height = useRef(0);
    const graded = !!submission && submission.score !== null;
    const visible = !!submission?.published && user.portfolioPublic;

    // The next step is taller or shorter, so the sheet slides further out of the folder or back in.
    useLayoutEffect(() => {
        const dialog = content.current?.closest<HTMLElement>('[role=dialog]');
        if (!dialog) return;
        const to = dialog.offsetHeight;
        const from = height.current;
        height.current = to;
        if (!from || from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const motion = dialog.animate([{ height: from + 'px' }, { height: to + 'px' }], {
            duration: 340,
            easing: 'cubic-bezier(.2,.8,.2,1)',
        });
        return () => motion.cancel();
    }, [step]);
    // The button that was pressed is gone in the next step, so the dialog takes the focus back.
    useEffect(() => {
        content.current?.closest<HTMLElement>('[role=dialog]')?.focus();
    }, [step]);
    function go(next: typeof step) {
        setError('');
        setStep(next);
    }
    async function run(action: () => Promise<void>, problem: string) {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            await action();
        } catch (cause) {
            setError(messageOf(cause, problem));
        } finally {
            setBusy(false);
        }
    }

    function send(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const file = form.get('file');
        if (
            !reader(event.currentTarget)('link').trim() &&
            !(file instanceof File && file.size) &&
            !submission?.fileUrl
        ) {
            setError('Isi tautannya atau lampirkan berkasnya dulu.');
            return;
        }
        if (file instanceof File && !file.size) form.delete('file');
        void run(async () => {
            await submit('post', submission ? `/karya/${submission.id}` : `/proyek/${project.id}/karya`, form);
            toast(submission ? 'Perubahannya tersimpan.' : 'Terkirim! Kamu dikabari begitu sudah dinilai.');
            onClose();
        }, 'Hasilmu belum terkirim. Coba lagi.');
    }
    const publish = (published: boolean) =>
        run(async () => {
            // Showing a work opens the portfolio too, if it was still closed.
            await submit('put', `/karya/${submission!.id}/terbit`, { published });
            toast(published ? 'Sudah tampil di portofoliomu.' : 'Sudah disembunyikan dari portofoliomu.');
            setStep('look');
        }, 'Portofoliomu belum berhasil diperbarui.');

    const problem = error && (
        <p className="form-error" role="alert">
            {error}
        </p>
    );
    const title =
        step === 'share'
            ? 'Tampilkan di portofolio?'
            : step === 'look'
              ? project.title
              : submission
                ? 'Ubah kiriman'
                : 'Kirim hasilmu';

    const label = graded
        ? 'Sudah dinilai'
        : submission
          ? 'Terkirim'
          : project.dueAt
            ? `Sampai ${formatDate(project.dueAt, { year: undefined })}, ${formatTime(project.dueAt)}`
            : 'Proyek';

    return (
        <Modal
            open
            onClose={() => {
                if (!busy) onClose();
            }}
            title={title}
            folder={{ state: graded ? 'graded' : submission ? 'sent' : 'open', label }}
        >
            <div className="stack project-step" key={step} ref={content}>
                {step === 'share' ? (
                    <>
                        <p>
                            Portofolio itu halaman profilmu yang bisa dibuka siapa pun lewat tautan. Hasil proyek ini
                            bakal ikut tampil di sana.
                        </p>
                        {problem}
                        <div className="form-actions">
                            <button className="btn btn-secondary" disabled={busy} onClick={() => go('look')}>
                                Batal
                            </button>
                            <button className="btn btn-primary" disabled={busy} onClick={() => publish(true)}>
                                {busy ? 'Menyimpan…' : 'Tampilkan'}
                            </button>
                        </div>
                    </>
                ) : step === 'send' ? (
                    <Form className="stack" onSubmit={send}>
                        <Field label="Tautan hasilnya">
                            <input
                                className="input"
                                type="url"
                                name="link"
                                defaultValue={submission?.link || ''}
                                placeholder="https://… yang bisa dibuka mentor"
                                maxLength={2048}
                            />
                        </Field>
                        <More label={submission?.fileName ? 'Ganti berkas' : 'Atau lampirkan berkas'}>
                            <Field label={submission?.fileName || 'Berkas'} hint="PDF atau gambar, maksimal 10 MB.">
                                <FileField
                                    name="file"
                                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                                    limit={10 * 1024 * 1024}
                                    text="Pilih berkas atau tarik ke sini"
                                    onProblem={setError}
                                />
                            </Field>
                        </More>
                        <Field label="Judul">
                            <input
                                className="input"
                                name="title"
                                defaultValue={submission?.title || project.title}
                                required
                                minLength={3}
                                maxLength={160}
                            />
                        </Field>
                        <Field label="Ceritakan sedikit">
                            <textarea
                                className="textarea"
                                name="description"
                                defaultValue={submission?.description || ''}
                                required
                                minLength={10}
                                maxLength={5000}
                                rows={4}
                                placeholder="Aku bikin…"
                            />
                        </Field>
                        {graded && (
                            <p className="form-warning">
                                Kalau diubah, nilai {submission.score} dihapus dan mentor menilai ulang.
                                {visible && ' Sementara itu, hasilnya hilang dari portofoliomu.'}
                            </p>
                        )}
                        {problem}
                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                disabled={busy}
                                onClick={() => go('look')}
                            >
                                Kembali
                            </button>
                            <button className="btn btn-primary" disabled={busy}>
                                {busy ? 'Mengirim…' : submission ? 'Simpan' : 'Kirim'}
                                <ArrowRight size={17} />
                            </button>
                        </div>
                    </Form>
                ) : !submission ? (
                    <>
                        <Says mentor={project.mentor} note="yang menilai hasilmu">
                            <LessonContent content={brief(project.description)} />
                        </Says>
                        <div className="form-actions">
                            {project.courseId && !inClass && (
                                <Link className="btn btn-secondary" href={`/belajar/${project.courseId}`}>
                                    Buka kelasnya
                                </Link>
                            )}
                            <button className="btn btn-primary" onClick={() => go('send')}>
                                Kirim hasilku
                                <ArrowRight size={17} />
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        {graded && (
                            <Says mentor={project.mentor} note="yang menilai hasilmu">
                                <p className="says-score">
                                    Nilai <strong>{submission.score}</strong>
                                </p>
                                {submission.feedback && <LessonContent content={submission.feedback} />}
                            </Says>
                        )}
                        <WorkLinks submission={submission} />
                        {!graded && (
                            <p className="project-mentor">
                                <Avatar name={project.mentor.name} size={42} />
                                <span>
                                    <strong>{project.mentor.name}</strong>belum menilai. Nanti kamu dikabari.
                                </span>
                            </p>
                        )}
                        <More label="Baca lagi tugasnya">
                            <LessonContent content={project.description} />
                        </More>
                        {visible && (
                            <button className="more-text project-hide" disabled={busy} onClick={() => publish(false)}>
                                Sembunyikan dari portofolio
                            </button>
                        )}
                        {problem}
                        <div className="form-actions">
                            <button className="btn btn-secondary" disabled={busy} onClick={() => go('send')}>
                                Ubah kiriman
                            </button>
                            {visible ? (
                                <Link
                                    className="btn btn-primary"
                                    href={`/portofolio/${user.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Lihat portofolio
                                    <ArrowRight size={17} />
                                </Link>
                            ) : (
                                graded && (
                                    <button className="btn btn-primary" onClick={() => go('share')}>
                                        Tampilkan di portofolio
                                    </button>
                                )
                            )}
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}

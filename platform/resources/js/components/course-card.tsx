import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { Check } from '@/components/icons';
import { CoverArt, ProgressBar } from './ui';
import type { Course } from '@/lib/types';
import { durationLabel } from '@/lib/format';
import { messageOf, send } from '@/lib/server';
import { useToast } from '@/lib/toast';
import { FigmaIcon } from './figma-assets';

// A feature is the large first pick on the home page. Rows sit next to it.
export function CourseCard({ course, layout }: { course: Course; layout: 'feature' | 'row' }) {
    const toast = useToast();
    const { saved } = course;
    const [saving, setSaving] = useState(false);
    async function toggleSaved() {
        if (saving) return;
        setSaving(true);
        try {
            await send('put', `/belajar/${course.id}/simpan`, { saved: !saved }, { async: true });
            toast(saved ? 'Kelas dihapus dari daftar tersimpan.' : 'Kelas ditambahkan ke daftar tersimpan.');
        } catch (error) {
            toast(messageOf(error), 'error');
        } finally {
            setSaving(false);
        }
    }
    return (
        <article className={'course-card course-' + layout + ' cover-' + course.cover}>
            <Link href={`/belajar/${course.id}`} className="course-cover-link" tabIndex={-1} aria-hidden>
                <CoverArt kind={course.cover} />
            </Link>
            <div className="course-card-body">
                <span className="course-category">{course.category}</span>
                <h3>
                    <Link href={`/belajar/${course.id}`}>{course.title}</Link>
                </h3>
                {course.enrolled ? (
                    course.progress === 100 ? (
                        <p className="course-done">
                            <Check size={15} strokeWidth={3} aria-hidden />
                            Selesai
                        </p>
                    ) : (
                        <div className="course-progress">
                            <ProgressBar value={course.progress} />
                            <strong>{course.progress}%</strong>
                        </div>
                    )
                ) : (
                    <p className="course-meta">
                        {course.level}, {durationLabel(course.durationMinutes)}
                    </p>
                )}
            </div>
            <button
                className={`course-save${saved ? ' saved' : ''}`}
                aria-label={`${saved ? 'Hapus dari tersimpan' : 'Simpan kelas'}: ${course.title}`}
                aria-pressed={saved}
                disabled={saving}
                onClick={toggleSaved}
            >
                <FigmaIcon name="save" size={18} />
            </button>
        </article>
    );
}

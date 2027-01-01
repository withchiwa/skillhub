import type { FormEvent } from 'react';
import { CoverSelect, MentorSelect } from '@/components/admin/parts';
import { Select } from '@/components/controls';
import { valuesOf } from '@/lib/form';
import { Field } from '@/components/ui';
import type { Course, PublicUser } from '@/lib/types';

const levels = ['Pemula', 'Menengah', 'Lanjutan'].map((level) => ({ value: level, label: level }));
/** What an admin writes about a class. */
export const infoOf = (event: FormEvent<HTMLFormElement>) => {
    const read = valuesOf(event);
    return {
        title: read('title'),
        description: read('description'),
        category: read('category'),
        mentorId: read('mentorId'),
        level: read('level'),
        cover: read('cover'),
    };
};
export const InfoFields = ({ course, mentors }: { course?: Course; mentors: PublicUser[] }) => (
    <>
        <Field label="Judul">
            <input
                className="input"
                name="title"
                defaultValue={course?.title}
                placeholder="Dasar desain antarmuka"
                required
                minLength={3}
                maxLength={160}
            />
        </Field>
        <Field label="Tentang kelas ini">
            <textarea
                className="textarea"
                name="description"
                defaultValue={course?.description}
                placeholder="Yang dipelajari, hasil akhirnya, dan cocok buat siapa…"
                required
                minLength={20}
                maxLength={5000}
                rows={4}
            />
        </Field>
        <div className="form-grid">
            <Field label="Kategori">
                <input
                    className="input"
                    name="category"
                    defaultValue={course?.category}
                    placeholder="Desain, Teknologi…"
                    required
                    minLength={2}
                    maxLength={70}
                />
            </Field>
            <MentorSelect mentors={mentors} name="mentorId" value={course?.mentor.id} />
        </div>
        <div className="form-pair">
            <Field label="Tingkat">
                <Select name="level" defaultValue={course?.level || 'Pemula'} options={levels} />
            </Field>
            <CoverSelect value={course?.cover} />
        </div>
    </>
);

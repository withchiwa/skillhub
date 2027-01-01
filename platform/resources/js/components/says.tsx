import type { ReactNode } from 'react';
import type { PublicUser } from '@/lib/types';
import { Avatar } from './ui';

// The words of a mentor, with the person who says them underneath.
export function Says({ mentor, note, children }: { mentor: PublicUser; note: string; children: ReactNode }) {
    return (
        <figure className="says">
            <blockquote>{children}</blockquote>
            <figcaption>
                <Avatar name={mentor.name} size={42} />
                <span>
                    <strong>{mentor.name}</strong>
                    {note}
                </span>
            </figcaption>
        </figure>
    );
}

import type { ReactNode } from 'react';
import { Star } from './icons';

export const Folders = ({ children }: { children: ReactNode }) => <ul className="folders">{children}</ul>;

// One project is one folder. The work sticks out of it once it is sent, and a star marks a grade.
export function Folder({
    title,
    note,
    state,
    onOpen,
}: {
    title: string;
    note?: ReactNode;
    state: 'open' | 'sent' | 'graded' | 'draft';
    onOpen: () => void;
}) {
    return (
        <li className="folder" data-state={state}>
            {(state === 'sent' || state === 'graded') && <i className="folder-sheet" aria-hidden />}
            <div className="folder-front">
                {state === 'graded' && (
                    <i className="folder-star" aria-hidden>
                        <Star size={19} />
                    </i>
                )}
                <h3>
                    <button type="button" aria-haspopup="dialog" onClick={onOpen}>
                        {title}
                    </button>
                </h3>
                {note && <p>{note}</p>}
            </div>
        </li>
    );
}

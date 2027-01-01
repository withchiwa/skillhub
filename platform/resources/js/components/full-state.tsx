import type { ReactNode } from 'react';
import { Art, type ArtName } from './page-cover';
import { Logo } from './ui';

// A page that stands on its own: nothing here, something broke, or no connection.
export function FullState({
    art,
    title,
    text,
    children,
}: {
    art: ArtName;
    title: string;
    text: string;
    children: ReactNode;
}) {
    return (
        <main className="full-state">
            <Logo />
            <div className="full-card">
                <Art name={art} />
                <h1>{title}</h1>
                <p>{text}</p>
                <div>{children}</div>
            </div>
        </main>
    );
}

import { Link } from '@inertiajs/react';
import { DeckPage, FrontNote } from '@/components/deck';
import { ArrowRight } from '@/components/icons';

// A student who opens a page of the studio learns how to get in.
export default function Closed() {
    return (
        <DeckPage page="studio" text="">
            <div className="deck">
                <FrontNote art="salam" title="Halaman ini khusus mentor">
                    <Link href="/jadi-mentor" className="btn btn-primary">
                        Jadi mentor
                        <ArrowRight size={18} />
                    </Link>
                </FrontNote>
            </div>
        </DeckPage>
    );
}

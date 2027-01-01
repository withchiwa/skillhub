import { router } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowRight, Download, ExternalLink } from '@/components/icons';
import { Avatar, Logo, Modal } from '@/components/ui';
import { Brief } from '@/components/brief';
import { Card, Cards, DeckPage, FrontNote } from '@/components/deck';
import { Folder, Folders } from '@/components/folder';
import { useFirst } from '@/components/more';
import { SharePortfolioButton, WorkLinks } from '@/components/features/portfolio';
import { Says } from '@/components/says';
import type { PublicUser, Submission } from '@/lib/types';

// What someone made, seen from outside. The newest work lies in front, the others stand below as folders.
export default function PublicPortfolioPage({
    person: user,
    works,
}: {
    person: PublicUser | null;
    works: Submission[];
}) {
    const [opened, setOpened] = useState<Submission | null>(null);
    const [newest, ...others] = works;
    const { shown, more } = useFirst(others, 12);
    const first = user?.name.split(' ')[0];
    const cards = user
        ? [
              user.bio && (
                  <Brief key="bio" text={user.bio} title={'Tentang ' + first}>
                      <Says mentor={user} note={user.headline || user.university}>
                          <p className="preserve-lines">{user.bio}</p>
                      </Says>
                  </Brief>
              ),
              user.skills.length > 0 && (
                  <p key="skills">
                      Bisa <strong>{user.skills.slice(0, 8).join(', ')}</strong>.
                  </p>
              ),
          ].filter(Boolean)
        : [];

    return (
        <div className="public-portfolio app-layout" data-area="karya">
            <header className="topbar">
                <div className="topbar-inner">
                    <Logo />
                    {user && <SharePortfolioButton userId={user.id} />}
                </div>
            </header>
            <main className="page-content">
                {!user ? (
                    <DeckPage page="karya" title="Portofolio" text="">
                        <div className="deck">
                            <FrontNote
                                art="tanya"
                                title="Portofolio ini belum bisa dibuka"
                                text="Mungkin masih disimpan sendiri, atau tautannya salah."
                            >
                                <button className="btn btn-primary" onClick={() => router.reload()}>
                                    Coba lagi
                                </button>
                            </FrontNote>
                        </div>
                    </DeckPage>
                ) : (
                    <DeckPage
                        title={user.name}
                        text={
                            <>
                                {user.headline || 'Mahasiswa'}
                                {user.university && <span>{user.university}</span>}
                            </>
                        }
                        picture={
                            <div className="course-picture photo" aria-hidden>
                                <Avatar name={user.name} size={176} />
                            </div>
                        }
                    >
                        <div className="deck">
                            {newest ? (
                                <section className="deck-front">
                                    <div className="deck-copy">
                                        <h2>{newest.title}</h2>
                                        <Brief text={newest.description} title={newest.title}>
                                            <Says mentor={user} note={'buat ' + newest.project.title}>
                                                <p className="preserve-lines">{newest.description}</p>
                                            </Says>
                                        </Brief>
                                    </div>
                                    <div className="deck-act">
                                        {newest.link && (
                                            <a
                                                className="btn btn-primary"
                                                href={newest.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Lihat karyanya
                                                <ExternalLink size={17} />
                                            </a>
                                        )}
                                        {newest.fileUrl && (
                                            <a
                                                className={`btn ${newest.link ? 'btn-secondary' : 'btn-primary'}`}
                                                href={newest.fileUrl}
                                                download
                                            >
                                                <Download size={17} />
                                                Unduh
                                            </a>
                                        )}
                                    </div>
                                </section>
                            ) : (
                                <FrontNote art="karya" title={`Karya ${first} lagi disiapkan`} />
                            )}
                            {cards.length > 0 && (
                                <Cards label={'Tentang ' + first}>
                                    {cards.map((card, at) => (
                                        <Card key={at} at={at}>
                                            <div className="deck-note">{card}</div>
                                        </Card>
                                    ))}
                                </Cards>
                            )}
                        </div>
                        {others.length > 0 && (
                            <section>
                                <h2 className="tile-heading">Karya lainnya</h2>
                                <Folders>
                                    {shown.map((work) => (
                                        <Folder
                                            key={work.id}
                                            title={work.title}
                                            state="graded"
                                            note={work.project.title}
                                            onOpen={() => setOpened(work)}
                                        />
                                    ))}
                                </Folders>
                                {more}
                            </section>
                        )}
                        <p className="portfolio-join">
                            <a href="/daftar" className="text-link">
                                Bikin portofoliomu sendiri
                                <ArrowRight size={16} />
                            </a>
                        </p>
                        {opened && (
                            <Modal
                                open
                                onClose={() => setOpened(null)}
                                title={opened.title}
                                folder={{ state: 'graded', label: opened.project.title }}
                            >
                                <div className="stack project-step">
                                    <Says mentor={user} note="yang bikin">
                                        <p className="preserve-lines">{opened.description}</p>
                                    </Says>
                                    <WorkLinks submission={opened} />
                                    <div />
                                </div>
                            </Modal>
                        )}
                    </DeckPage>
                )}
            </main>
        </div>
    );
}

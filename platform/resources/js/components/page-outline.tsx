import { useLayoutEffect, useRef } from 'react';
import { ClassShelf } from './empty-scenes';
import { FigmaArt } from './figma-assets';
import { DeckOutline, DeckPage } from './deck';
import { CoverPaint, covers, Outline, PageCover } from './page-cover';

const Line = ({ size = '' }: { size?: string }) => <i className={'boot-line ' + size} />;

// Pages that open as a deck and take their title from what is in them.
const decks: Record<string, 'calendar' | 'pass' | undefined> = {
    belajar: undefined,
    'mentor-detail': 'calendar',
    'workshop-detail': 'pass',
    portofolio: undefined,
    'studio-kelas-detail': undefined,
    'admin-kelas-detail': undefined,
};

// Uses the layout classes and artwork of the page that is opening, so real content replaces the lines in place.
export function PageOutline({ area, isLesson }: { area: string; isLesson: boolean }) {
    const label = 'Membuka halaman…';
    const outline = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        // Every outline on the page breathes at the same pace...
        for (const animation of outline.current?.getAnimations?.({ subtree: true }) || []) animation.startTime = 0;
    }, []);
    const cover = covers[area];
    // A lesson opens without the menus, so its outline does too.
    if (isLesson)
        return (
            <div ref={outline} data-waits className="work boot-outline" role="status">
                <span className="sr-only">{label}</span>
                <header aria-hidden>
                    <Line />
                </header>
                <article aria-hidden>
                    <Line size="boot-heading" />
                    <Line />
                    <Line />
                    <Line size="boot-half" />
                </article>
            </div>
        );
    const deck = area in decks;
    if (deck || cover?.deck)
        return (
            <div ref={outline} data-waits>
                <DeckPage
                    page={area}
                    className={
                        'boot-outline' +
                        (area === 'mentor-detail' ? ' mentor-page' : area === 'portofolio' ? ' one-line' : '')
                    }
                    title={deck ? <Line size="boot-title" /> : undefined}
                    text={deck ? <Line size="boot-date" /> : undefined}
                    picture={
                        deck ? (
                            <></>
                        ) : cover.deck === 'day' || cover.deck === 'calendar' ? (
                            <div className="course-picture day" aria-hidden />
                        ) : undefined
                    }
                >
                    <DeckOutline
                        kind={
                            deck
                                ? decks[area]
                                : cover.deck === 'lines'
                                  ? undefined
                                  : cover.deck === 'calendar'
                                    ? 'calendar'
                                    : 'pass'
                        }
                        label={label}
                    />
                </DeckPage>
            </div>
        );
    return (
        <div ref={outline} data-waits className="page-stack boot-outline">
            {area === 'beranda' ? (
                <>
                    <div className="home-hero" aria-hidden>
                        <CoverPaint />
                        <div className="home-hello">
                            <Line size="boot-title" />
                            <Line size="boot-date" />
                        </div>
                        <div className="home-hero-art">
                            <FigmaArt kind="studio" />
                        </div>
                        <div className="resume">
                            <div className="resume-copy">
                                <Line size="boot-heading" />
                                <Line size="boot-half" />
                                <Line />
                                <i className="boot-button" />
                            </div>
                            <ClassShelf />
                        </div>
                    </div>
                    <Outline kind="rows" label={label} />
                </>
            ) : cover ? (
                <>
                    <PageCover
                        page={area}
                        action={
                            cover.action && (
                                <i className={cover.action === 'search' ? 'boot-search' : 'boot-button'} aria-hidden />
                            )
                        }
                    />
                    <Outline kind={cover.outline!} label={label} />
                </>
            ) : (
                <>
                    <header className="page-cover" aria-hidden>
                        <CoverPaint />
                        <div className="page-cover-copy">
                            <Line size="boot-title" />
                            <Line size="boot-date" />
                        </div>
                    </header>
                    <Outline kind="cards" label={label} />
                </>
            )}
        </div>
    );
}

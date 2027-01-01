import type { CSSProperties } from 'react';
import type { Cover } from '@/lib/types';

/** Original assets exported from the user-provided Figma design. */
export const figmaArtwork: Record<Cover | 'studio', { src: string; width: number; height: number }> = {
    design: { src: '/figma/design.svg', width: 290, height: 156 },
    data: { src: '/figma/data.png', width: 290, height: 156 },
    business: { src: '/figma/business.svg', width: 290, height: 156 },
    writing: { src: '/figma/writing.svg', width: 290, height: 156 },
    code: { src: '/figma/code.png', width: 290, height: 156 },
    photo: { src: '/figma/photo.png', width: 290, height: 156 },
    studio: { src: '/figma/studio.svg', width: 580, height: 300 },
};

export function FigmaArt({
    kind,
    className,
    alt = '',
    style,
}: {
    kind: Cover | 'studio';
    className?: string;
    alt?: string;
    style?: CSSProperties;
}) {
    const asset = figmaArtwork[kind];
    return (
        <img
            src={asset.src}
            width={asset.width}
            height={asset.height}
            alt={alt}
            className={className}
            style={{ maxWidth: '100%', height: 'auto', ...style }}
        />
    );
}

export type FigmaIconName =
    | 'mark'
    | 'wave'
    | 'home'
    | 'explore'
    | 'mentor'
    | 'project'
    | 'search'
    | 'bell'
    | 'down'
    | 'prev'
    | 'next'
    | 'book'
    | 'path'
    | 'clock'
    | 'calendar'
    | 'play'
    | 'save'
    | 'cross'
    | 'check'
    | 'edit'
    | 'video'
    | 'user'
    | 'filter'
    | 'plus'
    | 'dot'
    | 'booked';

export function FigmaIcon({ name, size = 24, className }: { name: FigmaIconName; size?: number; className?: string }) {
    const width = name === 'mark' ? 48 : name === 'wave' ? 44 : 24;
    const height = name === 'mark' || name === 'wave' ? 44 : 24;
    return (
        <span
            aria-hidden="true"
            className={className}
            style={{ width: size, height: (size * height) / width, display: 'inline-flex', flexShrink: 0 }}
        >
            <img
                src={`/figma/${name}.svg`}
                width={width}
                height={height}
                alt=""
                style={{ width: '100%', height: 'auto' }}
            />
        </span>
    );
}

// SVG paths from the original SkillHub UI (Lucide 0.468.0, see LICENSE.lucide).
import type { ReactNode, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type LucideIcon = (props: IconProps) => React.JSX.Element;

function icon(name: string, paths: ReactNode): LucideIcon {
    return function Icon({ size = 24, color = 'currentColor', className = '', children, ...props }) {
        return (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={['lucide', name, className].filter(Boolean).join(' ')}
                {...props}
            >
                {paths}
                {children}
            </svg>
        );
    };
}

export const ArrowDown = icon(
    'lucide-arrow-down',
    <>
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
    </>,
);
export const ArrowLeft = icon(
    'lucide-arrow-left',
    <>
        <path d="m12 19-7-7 7-7" />
        <path d="M19 12H5" />
    </>,
);
export const ArrowLeftRight = icon(
    'lucide-arrow-left-right',
    <>
        <path d="M8 3 4 7l4 4" />
        <path d="M4 7h16" />
        <path d="m16 21 4-4-4-4" />
        <path d="M20 17H4" />
    </>,
);
export const ArrowRight = icon(
    'lucide-arrow-right',
    <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
    </>,
);
export const ArrowUp = icon(
    'lucide-arrow-up',
    <>
        <path d="m5 12 7-7 7 7" />
        <path d="M12 19V5" />
    </>,
);
export const ArrowUpRight = icon(
    'lucide-arrow-up-right',
    <>
        <path d="M7 7h10v10" />
        <path d="M7 17 17 7" />
    </>,
);
export const BookOpen = icon(
    'lucide-book-open',
    <>
        <path d="M12 7v14" />
        <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
    </>,
);
export const CalendarDays = icon(
    'lucide-calendar-days',
    <>
        <path d="M8 2v4" />
        <path d="M16 2v4" />
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M3 10h18" />
        <path d="M8 14h.01" />
        <path d="M12 14h.01" />
        <path d="M16 14h.01" />
        <path d="M8 18h.01" />
        <path d="M12 18h.01" />
        <path d="M16 18h.01" />
    </>,
);
export const Check = icon(
    'lucide-check',
    <>
        <path d="M20 6 9 17l-5-5" />
    </>,
);
export const CheckCheck = icon(
    'lucide-check-check',
    <>
        <path d="M18 6 7 17l-5-5" />
        <path d="m22 10-7.5 7.5L13 16" />
    </>,
);
export const CheckCircle2 = icon(
    'lucide-circle-check',
    <>
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
    </>,
);
export const ChevronDown = icon(
    'lucide-chevron-down',
    <>
        <path d="m6 9 6 6 6-6" />
    </>,
);
export const ChevronLeft = icon(
    'lucide-chevron-left',
    <>
        <path d="m15 18-6-6 6-6" />
    </>,
);
export const ChevronRight = icon(
    'lucide-chevron-right',
    <>
        <path d="m9 18 6-6-6-6" />
    </>,
);
export const CircleAlert = icon(
    'lucide-circle-alert',
    <>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" x2="12" y1="8" y2="12" />
        <line x1="12" x2="12.01" y1="16" y2="16" />
    </>,
);
export const Copy = icon(
    'lucide-copy',
    <>
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </>,
);
export const Download = icon(
    'lucide-download',
    <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" x2="12" y1="15" y2="3" />
    </>,
);
export const ExternalLink = icon(
    'lucide-external-link',
    <>
        <path d="M15 3h6v6" />
        <path d="M10 14 21 3" />
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </>,
);
export const Eye = icon(
    'lucide-eye',
    <>
        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
        <circle cx="12" cy="12" r="3" />
    </>,
);
export const EyeOff = icon(
    'lucide-eye-off',
    <>
        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
        <path d="m2 2 20 20" />
    </>,
);
export const FileUp = icon(
    'lucide-file-up',
    <>
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
        <path d="M12 12v6" />
        <path d="m15 15-3-3-3 3" />
    </>,
);
export const LogOut = icon(
    'lucide-log-out',
    <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" x2="9" y1="12" y2="12" />
    </>,
);
export const Pencil = icon(
    'lucide-pencil',
    <>
        <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
        <path d="m15 5 4 4" />
    </>,
);
export const Play = icon(
    'lucide-play',
    <>
        <polygon points="6 3 20 12 6 21 6 3" />
    </>,
);
export const Plus = icon(
    'lucide-plus',
    <>
        <path d="M5 12h14" />
        <path d="M12 5v14" />
    </>,
);
export const RotateCcw = icon(
    'lucide-rotate-ccw',
    <>
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
    </>,
);
export const Search = icon(
    'lucide-search',
    <>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
    </>,
);
export const Share2 = icon(
    'lucide-share2',
    <>
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
        <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
    </>,
);
export const Star = icon(
    'lucide-star',
    <>
        <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </>,
);
export const Trash2 = icon(
    'lucide-trash2',
    <>
        <path d="M3 6h18" />
        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
        <line x1="10" x2="10" y1="11" y2="17" />
        <line x1="14" x2="14" y1="11" y2="17" />
    </>,
);
export const Video = icon(
    'lucide-video',
    <>
        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
        <rect x="2" y="6" width="14" height="12" rx="2" />
    </>,
);
export const X = icon(
    'lucide-x',
    <>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
    </>,
);

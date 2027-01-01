import type { Cover } from '@/lib/types';

// Drawings for pages that have nothing to show yet. Dashed outlines stand where something will be.
// A shelf where every place is still open: dashed outlines stand where classes will be.
const places = [
    [8, 26, 36, '#fff0bd'],
    [50, 42, 34, '#ebe5ff'],
    [90, 30, 34, '#ffe1d9'],
    [130, 20, 38, '#dcf5ea'],
    [174, 14, 40, '#fff0bd'],
    [220, 40, 32, '#e1eeff'],
    [258, 24, 38, '#ebe5ff'],
    [302, 32, 36, '#ffe1d9'],
] as const;
const pen = { stroke: '#1b1a19', strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const spines: Record<Cover, string> = {
    design: '#cfc3ff',
    code: '#f7bfd3',
    photo: '#ffdf92',
    data: '#aee8cf',
    business: '#ffb59a',
    writing: '#b9dcff',
};

// Every class takes a place on the shelf. The first one is being read, so it stands out and keeps a ribbon.
function Things({ classes = [] }: { classes?: Cover[] }) {
    return (
        <>
            <g strokeDasharray="7 8">
                {places.slice(classes.length).map(([x, y, width, fill]) => (
                    <rect key={x} x={x} y={y} width={width} height={140 - y} rx="5" fill={fill} />
                ))}
            </g>
            {places.slice(0, classes.length).map(([x, place, width], index) => {
                const y = index ? place : 10;
                return (
                    <g key={x}>
                        <rect x={x} y={y} width={width} height={140 - y} rx="5" fill={spines[classes[index]]} />
                        <path d={`M${x} ${y + 13}h${width}M${x} ${y + 21}h${width}M${x} 112h${width}`} />
                        {!index && <path d={`M${x + width / 2 - 7} ${y}h14v50l-7-7-7 7Z`} fill="#ff7a4f" />}
                    </g>
                );
            })}
            <path d="M394 86C392 66 394 50 398 34" fill="none" />
            <path
                d="M395 66C376 66 366 54 366 40C382 40 394 50 395 66ZM396 54C398 38 410 28 426 28C426 44 414 56 396 54ZM398 36C388 28 386 16 392 6C402 12 405 26 398 36Z"
                fill="#aee8cf"
            />
            <path d="M370 84H420L414 140H376Z" fill="#ff917a" />
            <path d="M366 84H424V97H366Z" fill="#ffb59a" />
        </>
    );
}

// Stands on the bottom edge of a card.
export function ClassShelf({ classes }: { classes?: Cover[] }) {
    return (
        <svg className="class-shelf" viewBox="6 0 432 126" aria-hidden="true" {...pen}>
            <Things classes={classes} />
        </svg>
    );
}

// Hangs on its own on an empty page.
export function WallShelf() {
    return (
        <svg className="empty-scene" viewBox="-24 0 482 176" aria-hidden="true" {...pen}>
            <Things />
            <path d="M52 140H90C90 158 74 171 52 171Z" fill="#cfc3ff" />
            <path d="M382 140H344C344 158 360 171 382 171Z" fill="#cfc3ff" />
            <rect x="-20" y="126" width="474" height="17" rx="6" fill="#ffdb5f" />
        </svg>
    );
}

function Chair({ x, waiting }: { x: number; waiting?: boolean }) {
    const [back, seat] = waiting ? ['#dcf5ea', '#fffdf5'] : ['#cfc3ff', '#ebe5ff'];
    return (
        <g transform={`translate(${x} 0)`} strokeDasharray={waiting ? '7 8' : undefined}>
            <path d="M30 150L24 170M116 150L122 170" />
            <rect x="22" y="38" width="102" height="100" rx="26" fill={back} />
            <rect x="30" y="98" width="86" height="54" rx="12" fill={seat} />
            <rect x="6" y="86" width="32" height="68" rx="15" fill={back} />
            <rect x="108" y="86" width="32" height="68" rx="15" fill={back} />
        </g>
    );
}

// Two chairs at a table. The dashed one still waits for its mentor.
export function EmptyChair() {
    return (
        <svg className="empty-scene" viewBox="-24 0 482 176" aria-hidden="true" {...pen}>
            <Chair x={12} />
            <Chair x={276} waiting />
            <path d="M217 118V170M196 170H238" />
            <rect x="170" y="106" width="94" height="13" rx="6" fill="#ffdb5f" />
            <path d="M233 82H243C252 82 252 97 241 97H234" fill="none" />
            <path d="M200 76H235L231 106H204Z" fill="#fffdf5" />
            <path
                d="M217.500 97C211 92 209 89 211 86.500C213 84.500 216 85 217.500 87.500C219 85 222 84.500 224 86.500C226 89 224 92 217.500 97Z"
                fill="#ff917a"
                stroke="none"
            />
            <path d="M211 66C207 60 215 57 211 50M224 66C220 60 228 57 224 50" fill="none" />
            <path d="M-20 171H454" strokeWidth="5" />
        </svg>
    );
}

// A line with a peg for every work still to come.
export function EmptyLine() {
    const papers = [
        [56, 42, 70, 88, -5, '#e1eeff'],
        [150, 50, 84, 72, 3, '#fff0bd'],
        [252, 51, 66, 92, -3, '#dcf5ea'],
        [352, 44, 86, 74, 4, '#ffe1d9'],
    ] as const;
    return (
        <svg className="empty-scene" viewBox="-24 0 482 176" aria-hidden="true" {...pen}>
            <path d="M-14 24Q217 78 448 24" fill="none" />
            {papers.map(([x, y, width, height, turn, fill], index) => (
                <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
                    <rect x={-width / 2} y="4" width={width} height={height} rx="7" fill={fill} strokeDasharray="7 8" />
                    <rect
                        x="-5.500"
                        y="-10"
                        width="11"
                        height="25"
                        rx="3.500"
                        fill={index % 2 ? '#ff917a' : '#ffdb5f'}
                    />
                </g>
            ))}
            <circle cx="-14" cy="24" r="6" fill="#cfc3ff" />
            <circle cx="448" cy="24" r="6" fill="#cfc3ff" />
        </svg>
    );
}

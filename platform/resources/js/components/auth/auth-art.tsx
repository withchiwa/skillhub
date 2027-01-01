export type Desk = 'login' | 'register' | 'keyring' | 'mail' | 'done' | 'notice';

function Paw() {
    return (
        <g strokeLinecap="round">
            <path
                d="M-19 0C-19-12-10-18 1-18C13-18 21-9 20 2L18 10C15 18-14 18-17 10Z"
                fill="#1b1a19"
                stroke="#1b1a19"
                strokeWidth="3"
            />
            <path d="M-6 7Q-7 12-5 15M6 7Q5 12 7 15" fill="none" stroke="#fffdf5" strokeWidth="2.3" />
        </g>
    );
}

function CoveringPaw() {
    return (
        <g className="auth-covering">
            <path
                d="M139 162Q137 116 161 80C179 56 217 74 205 103Q183 139 186 162"
                fill="#1b1a19"
                stroke="#fffdf5"
                strokeWidth="2.4"
            />
            <g fill="#ff9981" transform="translate(182 97) rotate(22)">
                <ellipse cx="-14" cy="-4" rx="4" ry="5.8" transform="rotate(-22 -14 -4)" />
                <ellipse cx="-5" cy="-12" rx="4" ry="5.8" />
                <ellipse cx="6" cy="-12" rx="4" ry="5.8" />
                <ellipse cx="15" cy="-4" rx="4" ry="5.8" transform="rotate(23 15 -4)" />
                <path d="M-13 9C-12 3-6 3-5-1Q0-8 6-1C8 3 14 3 14 10C14 18 6 14 0 14S-14 19-13 9Z" />
            </g>
        </g>
    );
}

// A shared baseline lets the paws rest on the edge of the form, even on small screens.
export function AuthArt({ desk }: { desk: Desk }) {
    const wink = desk === 'done' || desk === 'register';
    return (
        <svg aria-hidden="true" focusable="false" className="auth-art" viewBox="0 0 420 156" fill="none">
            <svg width="420" height="156" overflow="hidden">
                <path d="M146 156Q148 101 209 102Q267 104 271 156Z" fill="#1b1a19" />
                <g transform="translate(98 2) scale(1.14)">
                    <use href="/images/tur/kampus.svg#cat" />
                    <g className="auth-eyes">
                        <use href="/images/tur/kampus.svg#eye" x="75" y="84" />
                        {wink ? (
                            <path d="M107 88Q119 69 132 88" stroke="#fffdf5" strokeLinecap="round" strokeWidth="5.5" />
                        ) : (
                            <use href="/images/tur/kampus.svg#eye" x="119" y="84" />
                        )}
                    </g>
                </g>
                <use href={'/images/akun.svg#' + desk} />
                <CoveringPaw />
                <g transform="translate(418 0) scale(-1 1)">
                    <CoveringPaw />
                </g>
            </svg>
            <g transform="translate(163 154)">
                <g className="auth-paw paw-left">
                    <Paw />
                </g>
            </g>
            <g transform="translate(256 154)">
                <g className="auth-paw paw-right">
                    <Paw />
                </g>
            </g>
        </svg>
    );
}

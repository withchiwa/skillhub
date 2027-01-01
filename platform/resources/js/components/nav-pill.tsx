import { useLayoutEffect, useRef } from 'react';

// Marks the open page in a menu and glides to the next one. It takes its size from the active link.
export function NavPill({ at }: { at: string }) {
    const ref = useRef<HTMLElement>(null);
    useLayoutEffect(() => {
        const pill = ref.current;
        const nav = pill?.parentElement;
        if (!pill || !nav) return;
        const place = () => {
            const link = nav.querySelector<HTMLElement>('.active');
            pill.style.opacity = link ? '1' : '0';
            if (link)
                Object.assign(pill.style, {
                    left: link.offsetLeft + 'px',
                    top: link.offsetTop + 'px',
                    width: link.offsetWidth + 'px',
                    height: link.offsetHeight + 'px',
                });
        };
        place();
        // The first place is where it starts, not a move.
        const frame = requestAnimationFrame(() => {
            nav.dataset.pill = '';
        });
        const watch = new ResizeObserver(place);
        watch.observe(nav);
        return () => {
            cancelAnimationFrame(frame);
            watch.disconnect();
        };
    }, [at]);
    return <i ref={ref} className="nav-pill" aria-hidden />;
}

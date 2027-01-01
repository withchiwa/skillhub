import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Modal } from './ui';

// Three lines of a longer text. When there is more, it ends in three dots and the whole of it is told in a popup.
export function Brief({ text, title, children }: { text: string; title: string; children: ReactNode }) {
    const box = useRef<HTMLDivElement>(null);
    const [cut, setCut] = useState(false);
    // The popup belongs to the page, not to the card. Inside the card it would stay under the menus.
    const [page, setPage] = useState<Element | null>(null);
    useLayoutEffect(() => {
        const node = box.current;
        if (!node) return;
        const measure = () => {
            // Without the dots, or text that just fits would be called too long because of them.
            const dots = node.querySelector('button');
            if (dots) dots.style.display = 'none';
            setCut(node.scrollHeight > node.clientHeight + 1);
            if (dots) dots.style.display = '';
        };
        measure();
        void document.fonts?.ready.then(measure);
        const watch = new ResizeObserver(measure);
        watch.observe(node);
        return () => watch.disconnect();
    }, [text]);
    return (
        <>
            <div
                ref={box}
                className="brief"
                data-cut={cut || undefined}
                onClick={cut ? (event) => setPage(event.currentTarget.closest('.page-stack')) : undefined}
            >
                {cut && (
                    <button type="button" aria-label={'Baca lengkap: ' + title} aria-haspopup="dialog">
                        <i />
                        <i />
                        <i />
                    </button>
                )}
                {text}
            </div>
            {page &&
                createPortal(
                    <Modal open onClose={() => setPage(null)} title={title}>
                        {children}
                    </Modal>,
                    page,
                )}
        </>
    );
}

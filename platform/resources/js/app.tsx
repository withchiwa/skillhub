import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { PageBoundary, PageFailure } from '@/components/page-failure';
import { AppLayout } from '@/layouts/app';
import { betweenPages } from '@/lib/motion';
import { ToastProvider } from '@/lib/toast';

/** These pages fill the whole screen. */
const standalone = ['Auth', 'Error', 'Portfolio'];

void createInertiaApp({
    pages: './pages',
    title: (title) => (title ? `${title} · SkillHub` : 'SkillHub — Ruang untuk bertumbuh'),
    withApp: (app) => (
        <PageBoundary>
            <ToastProvider>{app}</ToastProvider>
        </PageBoundary>
    ),
    layout: (name: string) => (standalone.includes(name) ? undefined : AppLayout),
    // The menu answers a tap at once, and a slow page shows its outline.
    progress: false,
    defaults: {
        visitOptions: (_, { async, only, method }) => ({
            viewTransition:
                !async && !only?.length && (method ?? 'get') === 'get' && betweenPages(window.location.pathname),
        }),
    },
}).catch(() => {
    const root = document.getElementById('app');
    if (root) createRoot(root).render(<PageFailure />);
});

if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
    // Without it the site works the same, only not without a connection. The next visit tries again...
    navigator.serviceWorker.register('/sw.js').catch(() => {});
}

if (import.meta.env.DEV) {
    // The server can restart before the first page is there, and then there is nothing to reload yet...
    const stop = router.on('navigate', () => {
        stop();
        document.addEventListener('laravel:restarted', (event) => {
            event.preventDefault();
            router.reload();
        });
    });
}

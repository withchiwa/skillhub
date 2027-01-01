// Keeps one page for when there is no connection, together with everything it draws.
const CACHE = 'skillhub-offline-v3';
const OFFLINE = '/offline.html';
const PARTS = [
    OFFLINE,
    '/icon.svg',
    '/icons/icon-192.png',
    '/fonts/manrope-latin-wght-normal.woff2',
    '/fonts/dm-sans-latin-wght-normal.woff2',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE)
            .then((cache) => cache.addAll(PARTS))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    const isOld = (key) => key.startsWith('skillhub-') && key !== CACHE;

    event.waitUntil(
        caches
            .keys()
            .then((keys) => Promise.all(keys.filter(isOld).map((key) => caches.delete(key))))
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin || request.method !== 'GET') return;

    const kept = request.mode === 'navigate' ? OFFLINE : PARTS.includes(url.pathname) ? url.pathname : null;
    if (!kept) return;

    event.respondWith(fetch(request).catch(async () => (await caches.match(kept)) || Response.error()));
});

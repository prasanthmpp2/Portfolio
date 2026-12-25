const CACHE_NAME = 'prasanth-portfolio-v4';
const APP_BASE = new URL('./', self.registration.scope);
const APP_FILES = [
    APP_BASE,
    new URL('index.html', APP_BASE),
    new URL('script.js', APP_BASE),
    new URL('404.html', APP_BASE),
    new URL('assets/image/logo.png', APP_BASE),
    new URL('assets/image/icon-192.png', APP_BASE),
    new URL('assets/image/icon-512.png', APP_BASE),
    new URL('assets/image/profile.jpg', APP_BASE),
    new URL('resume.pdf', APP_BASE),
    new URL('prasanth-contact.vcf', APP_BASE)
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => Promise.all(
                cacheNames
                    .filter((cacheName) => cacheName.startsWith('prasanth-portfolio-') && cacheName !== CACHE_NAME)
                    .map((cacheName) => caches.delete(cacheName))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(new URL('index.html', APP_BASE), copy));
                    return response;
                })
                .catch(() => caches.match(new URL('index.html', APP_BASE)))
        );
        return;
    }

    event.respondWith(
        caches.match(request).then((cachedResponse) => cachedResponse || fetch(request))
    );
});

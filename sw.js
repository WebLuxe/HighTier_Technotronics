/* Technotronics service worker: makes repeat visits instant and keeps the site usable offline.
   Built by tools/build.mjs (the version changes on every build, which clears old caches). */
const V = 'tt-375d409c';
const CORE = ["offline.html","assets/css/site.css?v=375d409c","assets/js/app.js?v=375d409c","assets/js/catalog.js?v=375d409c","assets/fonts/archivo-latin.woff2","assets/fonts/jetbrains-mono-latin.woff2","assets/favicon.svg"];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('tt-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== location.origin) return;
    // pages: network first (fresh stock and prices), cached copy when offline
    if (req.mode === 'navigate') {
        e.respondWith(fetch(req).then(res => {
            if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
            return res;
        }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('offline.html'))));
        return;
    }
    // styles, scripts, fonts and photos: cache first, keep a copy of what we fetch
    if (url.pathname.includes('/assets/')) {
        e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
            if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
            return res;
        })));
    }
});

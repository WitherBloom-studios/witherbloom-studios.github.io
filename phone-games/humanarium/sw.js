/* Play offline after the first visit. Always tries the newest version first. */
const C = 'humanarium-14', F = ['./', 'index.html', 'style.css', 'icon.png', 'manifest.webmanifest', ...['three.min', 'data', 'audio', 'models', 'human', 'world', 'wall', 'life', 'fun', 'vet', 'out', 'beds', 'game'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('humanarium-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });

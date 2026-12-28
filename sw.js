const C = 'vyhidni-v13';
const SHELL = ['./', './index.html', './styles.css', './data.js', './osm.js', './app.js', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const same = u.origin === location.origin;
  const lib = /cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  const tile = /tile\.openstreetmap\.org|tile-cyclosm\.openstreetmap\.fr|tile\.opentopomap\.org/.test(u.host);
  if (same) {
    // мережа першою, щоб оновлення приходили одразу; кеш, коли немає інтернету
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else if (lib || tile) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); if (res.ok || res.type === 'opaque') caches.open(C).then(c => c.put(e.request, cp)); return res; })));
  }
});

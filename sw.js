const C = 'vyhidni-v18';
const T = 'vyhidni-tiles';
const TMAX = 4000;
let puts = 0;
const SHELL = ['./', './index.html', './styles.css?v=18', './data.js?v=18', './osm.js?v=18', './app.js?v=18', './routes.js?v=18', './extra.js?v=18', './ask.js?v=18', './logo.svg', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== T).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const same = u.origin === location.origin;
  const lib = /cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  const tile = /tile\.openstreetmap\.org|tile-cyclosm\.openstreetmap\.fr|tile\.opentopomap\.org/.test(u.host);
  if (same) {
    // мережа першою, щоб оновлення приходили одразу; кеш, коли немає інтернету
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else if (tile) {
    // мапа: беремо з кешу, а нові фрагменти, які людина переглянула, докладаємо в кеш
    e.respondWith(caches.open(T).then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') { c.put(e.request, res.clone()); if (++puts % 60 === 0) trim(c); }
      return res;
    }))));
  } else if (lib) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); if (res.ok || res.type === 'opaque') caches.open(C).then(c => c.put(e.request, cp)); return res; })));
  }
});

function trim(c) { c.keys().then(ks => { if (ks.length > TMAX) ks.slice(0, ks.length - TMAX).forEach(k => c.delete(k)); }); }

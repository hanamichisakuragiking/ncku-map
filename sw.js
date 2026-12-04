// Offline support: app shell + data cache-first (refreshed in background); map tiles cached as you browse.
const SHELL = 'nckumap-shell-v6', TILES = 'nckumap-tiles-v1', MAX_TILES = 1500;
const ASSETS = ['./', 'index.html', 'css/app.css', 'js/app.js', 'data/places.json', 'data/footprints.json', 'data/descriptions.json', 'data/ground.json', 'data/paths.json', 'manifest.webmanifest', 'icons/icon.svg',
  'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.css', 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.js'];

self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => ![SHELL, TILES].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const isTile = /tiles\.openfreemap\.org|arcgisonline\.com/.test(url.host);
  if (isTile) {
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(e.request); if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') { c.put(e.request, res.clone()); c.keys().then(k => k.length > MAX_TILES && c.delete(k[0])); }
      return res;
    }));
    return;
  }
  // network-first for app shell & data (fresh after every deploy); cache only as offline fallback
  // the page itself must revalidate (GitHub Pages sends max-age=600); assets carry ?v=<commit> so they can cache
  const isPage = e.request.mode === 'navigate' || /\/$|\.html$/.test(url.pathname);
  e.respondWith(fetch(isPage ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(res => {
    if (res.ok && (url.origin === location.origin || /cdnjs/.test(url.host))) { const copy = res.clone(); caches.open(SHELL).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

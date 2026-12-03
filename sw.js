// Offline support: app shell + data cache-first (refreshed in background); map tiles cached as you browse.
const SHELL = 'nckumap-shell-v3', TILES = 'nckumap-tiles-v1', MAX_TILES = 1500;
const ASSETS = ['./', 'index.html', 'css/app.css', 'js/app.js', 'data/places.json', 'data/footprints.json', 'data/descriptions.json', 'data/ground.json', 'manifest.webmanifest', 'icons/icon.svg',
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
  // stale-while-revalidate for shell & data
  e.respondWith(caches.open(SHELL).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});

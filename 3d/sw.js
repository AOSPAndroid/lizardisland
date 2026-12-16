// The Rabbit Hole 3D: service worker (installs the game as an app and lets it run offline).
// Network first, so a reload always picks up the newest build; the cache is the offline fallback.
// On install it saves every file the game needs: the page, three.js, the icons and every local
// script index.html lists, so the game plays offline from the first visit with no list kept by hand.
const CACHE = 'rabbithole3d-v2';
const SHELL = ['./', 'index.html', 'three.min.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL);
    const html = await (await c.match('index.html')).text();
    const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m => m[1]).filter(s => !/^[a-z]+:|^\/\//i.test(s));
    await c.addAll(scripts);
    await self.skipWaiting();
  })());
});
// Only this game's old caches are cleared: other games on the same github.io address share the storage.
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('rabbithole3d') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

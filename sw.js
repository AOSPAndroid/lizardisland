// Lets the game install as an app and play offline. On install it saves the page and every local file
// index.html names, so there is no list to keep by hand. Network first after that, so a reload gets the newest build.
const CACHE = 'rabbithole207-v21';
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE); await c.addAll(['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png']);
  const html = await (await c.match('index.html')).text(), files = ['style.css']; for (const f of html.match(/const FILES = '([^']+)'/)[1].split(' ')) { const n = f.replace('*', '') + '.js'; files.push('js/' + n); if (f[0] === '*') files.push('fr/' + n); }
  await c.addAll(files); await self.skipWaiting();
})()));
// other games on the same address share this storage: only this game's old caches are cleared
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('rabbithole207') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request).then(r => { if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => { }); } return r; }), kept = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(Promise.race([net.catch(kept), new Promise(r => setTimeout(async () => { const c = await kept(); if (c) r(c); }, 2500))]));
});

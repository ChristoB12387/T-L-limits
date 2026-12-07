// Keeps the RTOW app working offline.
// Opens straight from the copy saved on the phone (instant, with or without signal) and fetches any
// update quietly in the background, so a new version shows the next time the app is opened.
const PREFIX = 'rtow-';
const CACHE = PREFIX + 'v5';
const FILES = ['./', './index.html', './lock.js', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
// All the apps share one web address, so only this app's own old copies are removed.
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    let hit = await c.match(e.request, { ignoreSearch: true });
    if (!hit && e.request.mode === 'navigate') hit = await c.match('./index.html');
    const net = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  }));
});

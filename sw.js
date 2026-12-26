/* מאפשר התקנה והפעלה בלי אינטרנט. יש רשת: תמיד הגרסה החדשה. אין רשת: העותק השמור. */
const CACHE = 'ember-maze';
const ART = ['ashlar', 'rock', 'flags', 'dirt', 'wood', 'metal'].flatMap(n => ['c', 'n', 'r'].map(s => `art/${n}_${s}.webp`))
  .concat(['skin', 'scale', 'bone', 'cloth', 'fur'].map(n => `art/d_${n}.webp`));
const FILES = ['./', 'three.min.js', 'models.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', ...ART];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES);
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = u.origin === location.origin, lib = /(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if (!own && !lib) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(r, { ignoreSearch: own });
    if (lib && old) return old;
    try {
      const n = await fetch(r);
      if (n.ok || n.type === 'opaque') e.waitUntil(c.put(r, n.clone()));
      return n;
    } catch (err) {
      return old || (r.mode === 'navigate' && await c.match('./')) || Response.error();
    }
  })());
});

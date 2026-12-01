/* Ҳамроҳ service worker (PLAN 9.2). Versiya va fayllar ro'yxatini tools/build.mjs to'ldiradi.
   - O'rnatishda barcha fayllar saqlanadi; bittasi saqlanmasa — o'rnatish muvaffaqiyatsiz, «✓ Тайёр» chiqmaydi.
   - skipWaiting yo'q: yangi versiya ilova to'liq yopilib qayta ochilganda faollashadi — SOS paytida hech qachon.
   - Faqat o'z fayllarimiz keshdan beriladi; boshqa so'rovlarga tegilmaydi. */
const CACHE = 'hamroh-__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('hamroh-') && key !== CACHE).map((key) => caches.delete(key)),
  )));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    if (request.mode === 'navigate') {
      const shell = await cache.match('./');
      if (shell) return shell;
    }
    return fetch(request);
  }));
});

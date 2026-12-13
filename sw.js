// Enables multi-threaded recognition (cross-origin isolation) and keeps the app usable offline.
const CACHE = 'schooltilaawah-v49';   // the web app keeps everything it has opened, so it works offline
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('schooltilaawah-')) await caches.delete(k);   // the voice model's own cache stays: no new 100 MB download after each update await self.clients.claim(); })()));
function isolate(res) {
  if (!res || res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set('Cross-Origin-Embedder-Policy', 'credentialless');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(r);
      if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => {});
      return isolate(res);
    } catch (err) {
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return isolate(hit);
      throw err;
    }
  })());
});

// Keeps the app opening when the phone has no signal.
// Pages come from the network first (so updates show up straight away) and
// fall back to the last copy. Built files have a unique name per version, so
// they are safe to keep.
const CACHE = 'everything-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // live data and tracking go straight to the network
  if (url.pathname.endsWith('/try.html')) return; // the test page for AI-written apps is not part of the app: never keep it as the offline copy

  if (req.mode === 'navigate') {
    // Asked for afresh every time, past the browser's own copy: GitHub lets a browser keep the page for ten minutes,
    // which made a version published a minute ago look as if nothing had changed.
    event.respondWith(
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin', redirect: 'follow' })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('app-shell', copy));
          }
          return res;
        })
        .catch(() => caches.open(CACHE).then((c) => c.match('app-shell')).then((hit) => hit || Response.error())),
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && (url.pathname.includes('/assets/') || /\.(png|svg|webmanifest|woff2)$/.test(url.pathname))) cache.put(req, res.clone());
      return res;
    }),
  );
});

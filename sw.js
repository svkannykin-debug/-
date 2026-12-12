const CACHE_NAME = 'templan-pwa-47630f2b8f';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('templan-pwa-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/');

  event.respondWith(
    caches.match(req)
      .then((cached) => cached || (isNav ? caches.match('./index.html') : undefined))
      .then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy1 = res.clone();
              const copy2 = isNav ? res.clone() : null;
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(req, copy1);
                if (copy2) cache.put('./index.html', copy2);
              });
              return res;
            }
            return cached || res;
          })
          .catch(() => cached || (isNav ? caches.match('./index.html') : undefined));

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }
        return networkFetch;
      })
  );
});

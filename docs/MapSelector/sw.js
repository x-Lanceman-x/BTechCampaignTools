const CACHE_PREFIX = 'bt-mapselector-'; // keep this the same
const CACHE_NAME = CACHE_PREFIX + 'v3'; // bump this

self.addEventListener('install', event => {
  self.skipWaiting(); // no pre-caching, let fetch handler build cache naturally
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      // All the tools share one origin, so only clear this tool's own old caches
      Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
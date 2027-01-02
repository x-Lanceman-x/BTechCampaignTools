const PREFIX = 'bt-mapcampaign-';
const CACHE_NAME = PREFIX + 'v3'; // bump this

const OFFLINE_FILES = ['./MapCampaign.html', './manifest.json', './Campaign16.png', './Campaign192.png', './Campaign512.png'];

self.addEventListener('install', event => {
  self.skipWaiting();
  // Store the page now so it works offline after the first visit
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    Promise.allSettled(OFFLINE_FILES.map(url => cache.add(new Request(url, { cache: 'reload' }))))));
});

// All the tools share one origin, so only clear this tool's own old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first, then the cached copy when offline
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok) {
          const clone = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)));
        }
        return response;
      })
      .catch(async () => (await caches.match(event.request)) || Response.error())
  );
});

const CACHE_PREFIX = 'bt-ccmercsv-'; // keep this the same
const CACHE_NAME = CACHE_PREFIX + '50'; // bump this
const START_PAGE = './CCMercsContractSheet.html';
const OFFLINE_FILES = [START_PAGE, './manifest.json', './Mercs16.png', './Mercs192.png', './Mercs512.png'];

self.addEventListener('install', event => {
  // Waits until the page asks for SKIP_WAITING, so the user can choose when to update
  // Store the page now: otherwise the tool has no offline copy until its second online
  // visit, and loses the one it had each time the version is bumped
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(OFFLINE_FILES.map(url => cache.add(new Request(url, { cache: 'reload' }))))
    )
  );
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
          if (response.ok) { // never replace the offline copy with an error page
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
          return response;
        })
        .catch(async () => (await caches.match(event.request, { ignoreSearch: true })) || caches.match(START_PAGE))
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
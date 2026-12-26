/* Read Together offline service worker (works on HTTPS / localhost, skipped on file://) */
const CACHE = 'read-together-v11';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './board.js',
  './sight.js',
  './world.js',
  './manifest.json',
  './icon.svg',
  './data/phonics.js',
  './data/vocab.js',
  './data/stories.js',
  './data/daytime.js',
  './data/math.js',
  './data/coins.js',
  './data/tracing.js',
  './data/world.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(resp => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return resp;
      }).catch(() => event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error());
    })
  );
});

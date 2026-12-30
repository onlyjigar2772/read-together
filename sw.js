/* Read Together offline service worker (works on HTTPS / localhost, skipped on file://)
   Network-first: online you get the latest files; offline or on a weak connection you get the saved copy. */
importScripts('./version.js');
const PREFIX = 'read-together-';
const CACHE = PREFIX + APP_VERSION;
const SLOW_MS = 3000;
const ASSETS = [
  './',
  './index.html',
  './version.js',
  './styles.css',
  './app.js',
  './board.js',
  './sight.js',
  './pretend.js',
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
  './data/world.js',
  './data/pretend.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      // 'reload' skips the browser's HTTP cache, so old files are never saved under a new version
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location.href).pathname)) return;
  if (url.searchParams.has('check')) return; // the version check must see the server, never a saved copy
  event.respondWith(networkFirst(event));
});

/* Every file of this app can change in a release, so none of them is cache-first. */
async function networkFirst(event) {
  const request = event.request;
  const navigate = request.mode === 'navigate';
  const cache = await caches.open(CACHE);
  const saved = async () =>
    (await cache.match(request, { ignoreSearch: navigate })) ||
    (navigate ? cache.match('./index.html') : undefined);
  // 'no-cache' makes the browser ask the server whether its own copy is still current
  const network = fetch(request, { cache: 'no-cache' }).then(async resp => {
    if (resp && resp.status === 200 && resp.type === 'basic' && !resp.redirected) {
      await cache.put(request, resp.clone()).catch(() => {});
    }
    return resp;
  });
  event.waitUntil(network.then(() => {}, () => {})); // a late answer still refreshes the saved copy
  let timer;
  const slow = new Promise(resolve => { timer = setTimeout(resolve, SLOW_MS, 'slow'); });
  try {
    const first = await Promise.race([network, slow]);
    if (first === 'slow') return (await saved()) || await network;
    if (first.status >= 400) return (await saved()) || first;
    return first;
  } catch (err) {
    return (await saved()) || Response.error();
  } finally {
    clearTimeout(timer);
  }
}

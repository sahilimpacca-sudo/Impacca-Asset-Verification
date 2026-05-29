/**********************************************************************
 *  AssetTag Pro — Service Worker
 *  Caches the app shell so the PWA launches fully offline.
 *  Bump CACHE_VERSION whenever you change index.html or icons to
 *  force clients to pull the new files.
 **********************************************************************/

const CACHE_VERSION = 'assettag-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable.png',
  './apple-touch-icon.png'
];

// ---- Install: pre-cache the app shell ----
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// ---- Activate: clear old caches ----
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// ---- Fetch strategy ----
self.addEventListener('fetch', event => {
  const req = event.request;

  // Never cache anything except same-origin GET requests.
  // This lets the Google Apps Script sync POSTs always hit the network.
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  if (!sameOrigin) {
    // Cross-origin (e.g. Drive image previews) — go straight to network.
    return;
  }

  // App shell: cache-first, fall back to network, then update cache.
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        // Cache successful navigations/assets for next time
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => {
        // Offline and not cached — for navigation, serve the app shell
        if (req.mode === 'navigate') return caches.match('./index.html');
      });
    })
  );
});

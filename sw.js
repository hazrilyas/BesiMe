const CACHE_NAME = 'iron-calc-v11.1'; // Bumped version to trigger update
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './app-icon-192.png', // Added 192px icon
  './app-icon-512.png'  // Added 512px icon
];
self.addEventListener('install', event => {
  // Force the waiting service worker to become the active service worker.
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache v8');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('activate', event => {
  // Tell the active service worker to take control of the page immediately.
  event.waitUntil(self.clients.claim());
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Clearing Old Cache', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  
  event.respondWith(
    // Try the network first (to get the freshest data if online)
    fetch(event.request)
      .catch(() => {
        // If network fails (offline), fall back to the cache
        return caches.match(event.request).then(response => {
          if (response) return response;
          // Fallback logic for clean URLs on hosts like Vercel
          if (event.request.mode === 'navigate') {
             return caches.match('./index.html');
          }
        });
      })
  );
});

/* T-tall Haircuts service worker
   Keeps the app opening when the phone is offline.
   If you change pages and want everyone to get the update, change the number in CACHE_NAME. */
const CACHE_NAME = 'ttall-v1';

const CORE_FILES = [
  './',
  'index.html',
  'contact-us.html',
  'booking.html',
  'style_original.css',
  'heading-animations.js',
  'scroll-reveal.js',
  'pwa.js',
  'manifest.json',
  'Assets/img/wttall.png',
  'Assets/img/Fttall.png',
  'Assets/img/icons/icon-192.png',
  'Assets/img/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      /* add each file on its own so one missing file does not stop the rest */
      Promise.allSettled(CORE_FILES.map((file) => cache.add(file)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;            /* map tiles, fonts, icons from other sites */
  if (request.headers.has('range') || url.pathname.endsWith('.mp4')) return;   /* big video: let the browser handle it */

  /* online: always get the newest version and keep a copy. offline: use the saved copy. */
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request, { ignoreSearch: true }).then((saved) => {
          if (saved) return saved;
          if (request.mode === 'navigate') return caches.match('index.html');
          return Response.error();
        })
      )
  );
});

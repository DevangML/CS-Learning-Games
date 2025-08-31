const CACHE_NAME = 'smq-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/src/css/styles.css',
  '/src/css/blog.css',
  '/src/css/results.css',
  '/src/js/app.js',
  '/src/js/auth.js',
  '/src/js/router.js',
  '/src/js/gameRouter.js',
  '/src/js/sql-editor.js',
  '/src/js/sql-formatter.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Do not intercept API requests; let them hit the network directly
  if (req.url.includes('/api/')) return;
  event.respondWith(caches.match(req).then((cached) => cached || fetch(req)));
});

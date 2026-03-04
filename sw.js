const CACHE_NAME = 'BMI Calculator';
const ASSETS_TO_CACHE = [
  '/',
  './index.html',
  './styles/styles.css',
  './scripts/script.js',
  './images'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  );
});
const CACHE_NAME = 'clayscore-v57';
// the menu card and voice readers are filled by the page and kept across releases
const OCR_CACHE = 'clayscore-ocr-v1';
// v2 has no CSS/icon/JS framework dependencies - the only external asset is
// html2canvas for the share card, and the app degrades gracefully without it.
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './lib/qrcode.js',
  './lib/jsQR.js',
  'https://html2canvas.hertzen.com/dist/html2canvas.min.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // 'reload' skips the browser's own 10-minute copy, which could otherwise
      // store the OLD page under the new version and leave it stuck there.
      // cache each asset independently: addAll is all-or-nothing, so one
      // briefly unreachable CDN would silently sink offline support entirely.
      Promise.all(ASSETS.map((url) => cache.add(url.startsWith('http') ? url : new Request(url, { cache: 'reload' })).catch((e) => console.log('SW: skip', url, e))))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== OCR_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(caches.match(event.request).then((r) => r || fetch(event.request)));
});

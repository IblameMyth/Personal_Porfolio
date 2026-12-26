const CACHE = 'portfolio-v32';
const FILES = ['./', 'index.html', 'style.css', 'fx.js', 'install.js', 'extras.js', 'extras.css', 'more.js', 'more.css', 'glass.css', 'carousel.css', 'carousel.js', 'tools.js', 'plus.js', 'preview.js', 'ui.css', 'modern.css', 'ui.js', 'hub.js', 'manifest.webmanifest', 'icon-192.png', 'Me%20(2).jpeg', 'Mithilesh_Laddha.pdf'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Network first, so your updates show up; cache is used when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

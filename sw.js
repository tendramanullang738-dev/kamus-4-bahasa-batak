const CACHE_NAME = "kamus-batak-shell-v5";
const APP_SHELL = [
  "/kamus-4-bahasa-batak/",
  "/kamus-4-bahasa-batak/index.html",
  "/kamus-4-bahasa-batak/ikon-192.png",
  "/kamus-4-bahasa-batak/judul-jakarta.woff2"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.ok && (request.mode === "navigate" || APP_SHELL.includes(url.pathname))) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then(cached => cached || caches.match("/kamus-4-bahasa-batak/")))
  );
});
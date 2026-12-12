// Minimal service worker: makes the site installable and caches static
// assets (CSS/JS/images) for faster repeat loads. Never touches /api/* or
// /admin* — pricing and admin data must always come straight from the
// network, never served stale from cache.

const CACHE_NAME = "nanya-cnc-v3";
const PRECACHE_URLS = [
  "/fonts.css",
  "/styles.css",
  "/experience.css",
  "/studio-next.css",
  "/theme-overrides.css",
  "/pages.css",
  "/onboarding.css",
  "/app.js",
  "/studio-experience.js",
  "/machine-explorer.js",
  "/inspection-modes.js",
  "/quotation-pdf.js",
  "/nanya-logo.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.mode === "navigate") return; // pages always come fresh from the network

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

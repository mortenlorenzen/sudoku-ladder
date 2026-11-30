// Service worker (PRD N1, 6.1 "Offline"). scripts/post-render.mjs writes the
// version and the list of files into _site/sw.js after `quarto render`; this
// copy in the repo only has the placeholders. A new build gives a new version
// and so a new cache; the old one is deleted when the new worker takes over.

const VERSION = "__SL_VERSION__";
const FILES = ["__SL_FILES__"];
const CACHE = `sudoku-ladder-${VERSION}`;
const scope = self.registration.scope;

self.addEventListener("install", (event) => {
  // "reload" skips the HTTP cache, so the cache never mixes two releases.
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(new URL(f, scope), { cache: "reload" })))),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("sudoku-ladder-") && k !== CACHE).map((k) => caches.delete(k)))),
  );
});

// The page asks for the new version when the player taps "Ny version – genindlæs".
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

// Cache first. Pages are looked up without the query string, so ?p=… works offline.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (req.mode === "navigate") {
        const url = new URL(req.url);
        const page = url.pathname.endsWith("/") ? new URL("index.html", url) : url;
        const hit = await cache.match(page.href, { ignoreSearch: true });
        if (hit) return hit;
      } else {
        const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
        if (hit) return hit;
      }
      return fetch(req);
    })(),
  );
});

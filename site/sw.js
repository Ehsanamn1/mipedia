/* PLAN offline app shell.
 * Cache only same-origin HTML/CSS/JS and small static assets.
 * API calls, query-bearing requests, media files and HTTP Range requests bypass cache.
 */
const CACHE_NAME = "plan-shell-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./studio.html",
  "./agent.html",
  "./cloud.html",
  "./upload.html",
  "./view.html",
  "./manifest.webmanifest",
  "./assets/plan-mark.svg",
  "./assets/plan-theme.css",
  "./assets/plan-theme.js",
  "./assets/plan-quiet.css",
  "./assets/plan-agent.css",
  "./assets/plan-agent-core.js",
  "./assets/plan-agent.js",
  "./assets/plan-studio-core.js",
  "./assets/plan-studio-pro.js",
  "./assets/plan-studio-workflow.js",
  "./assets/plan-studio-timeline.css",
  "./assets/plan-studio-library-preview.css",
  "./assets/plan-stock-library.js",
  "./assets/plan-library-catalog.js",
  "./assets/plan-dashboard-library.css",
  "./assets/plan-legacy-studio-migration.js"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL.map(path => new Request(path, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("plan-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

function cacheable(request, url) {
  if (request.method !== "GET" || url.origin !== self.location.origin) return false;
  if (request.headers.has("range") || url.search || url.pathname.includes("/api/")) return false;
  if (/\.(mp4|webm|mov|mkv|mp3|wav|m4a|aac|ogg|avif|jpe?g|png|gif)$/i.test(url.pathname)) return false;
  return /\.(html|css|js|mjs|svg|webmanifest|woff2?)$/i.test(url.pathname) || url.pathname.endsWith("/");
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (!cacheable(request, url)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && !url.search) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(new Request(url.origin + url.pathname), response.clone());
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE_NAME);
        const cleanUrl = new URL(url.pathname, self.registration.scope).href;
        return (await cache.match(cleanUrl)) || (await cache.match("./index.html")) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") await cache.put(request, response.clone());
      return response;
    } catch {
      return Response.error();
    }
  })());
});

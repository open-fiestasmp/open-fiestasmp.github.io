// Revalidate static assets on normal visits; page navigations stay on the browser's native network path.
const CACHE_NAME = 'fiestasmp-v20261218-1';
const CORE_PRECACHE = [
  '/server-icon.webp',
  '/assets/css/fiesta.min.css?v=20261109',
  '/assets/css/fiesta-terminal.css?v=20261218-1',
  '/assets/js/mobile-nav.min.js?v=20261218-1',
  '/assets/js/home-gallery-random.js?v=20261217-1',
  '/assets/js/home-news.js?v=20261218-1',
  '/assets/img/news/spawn-route/new-spawn-gate-shore-540.webp',
  '/assets/img/news/spawn-route/new-spawn-gate-shore-960.webp'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_PRECACHE).catch(() => {});
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key.startsWith('fiestasmp-') && key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Skip non-GET requests and external APIs (MC status, Google Calendar, Discord)
  if (req.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  const isStaticAsset = url.pathname.startsWith('/assets/') ||
    /\.(?:webp|jpe?g|png|gif|svg|ico|css|js|xml|json|txt|webmanifest)$/i.test(url.pathname);

  // Do not synthesize failed responses for HTML pages. Let the browser load
  // documents directly, so a transient worker fetch failure cannot turn a
  // valid page into Chrome's generic ERR_FAILED screen.
  if (isStaticAsset) {
    event.respondWith(fetchFreshOrCached(req));
  }
});

async function fetchFreshOrCached(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    // Bypass both the service-worker cache and fresh browser HTTP cache entries.
    const response = await fetch(request.url, {
      cache: 'no-cache',
      credentials: request.credentials,
      headers: request.headers,
      redirect: 'follow'
    });
    if (response.ok) {
      try {
        await cache.put(request, response.clone());
      } catch (_) {
        // A successful network response should still be returned if caching fails.
      }
    }
    return response;
  } catch (_) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    return new Response('', {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Cache-Control': 'no-store' }
    });
  }
}

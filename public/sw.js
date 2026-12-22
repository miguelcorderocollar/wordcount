/*
 * Offline support. Registered by components/Pwa.tsx as /sw.js?v=<build>, so
 * every deploy gets a new worker and a fresh cache. The new worker waits until
 * the old pages are closed: an open test never loses its files.
 *
 * Pages: network first, then the cached copy, then /offline (which can also
 * draw a result, because the link holds the whole test).
 * Hashed files: cache first, they never change.
 */
const CACHE = `wc-${new URL(self.location.href).searchParams.get("v")}`;
const PAGES = ["/", "/practice", "/how-it-works", "/test/quick", "/test/standard", "/test/precise", "/test/adaptive", "/offline"];
const FILES = ["/wordmark.svg", "/wordmark-on-dark.svg"];
const SLOW = 4000;

const isStatic = (path) => path.startsWith("/_next/static/") || FILES.includes(path);
const find = (request) => caches.open(CACHE).then((c) => c.match(request, { ignoreSearch: true, ignoreVary: true }));

async function store(urls) {
  const cache = await caches.open(CACHE);
  await Promise.all(
    urls.map(async (url) => {
      if (await cache.match(url, { ignoreSearch: true, ignoreVary: true })) return;
      const r = await fetch(url);
      if (r.ok) await cache.put(url, r);
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const assets = new Set(FILES);
      await Promise.all(
        PAGES.map(async (path) => {
          const r = await fetch(path, { cache: "no-cache" });
          if (!r.ok) throw new Error(`${path}: ${r.status}`);
          for (const [url] of (await r.clone().text()).matchAll(/\/_next\/static\/[^"'\\\s<>)]+/g)) assets.add(url);
          await cache.put(path, r);
        }),
      );
      await store([...assets]);
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith("wc-") && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

/** The page sends the files it has loaded, such as the word bank, which no HTML names. */
self.addEventListener("message", (event) => {
  if (Array.isArray(event.data?.store)) {
    event.waitUntil(store(event.data.store.filter((u) => typeof u === "string" && new URL(u, self.location.origin).origin === self.location.origin && isStatic(new URL(u, self.location.origin).pathname))).catch(() => {}));
  }
});

async function page(request, path) {
  const cached = PAGES.includes(path) ? await find(path) : undefined;
  const network = fetch(request);
  // On a very slow connection, don't keep people waiting for a page we have.
  const slow = cached && new Promise((resolve) => setTimeout(resolve, SLOW, cached));
  try {
    return await (slow ? Promise.race([network, slow]) : network);
  } catch {
    return cached ?? (await find("/offline")) ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(page(request, url.pathname));
  else if (isStatic(url.pathname)) {
    event.respondWith(
      find(request).then(
        (hit) =>
          hit ??
          fetch(request).then((r) => {
            if (r.ok) {
              const copy = r.clone();
              event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
            }
            return r;
          }),
      ),
    );
  }
});

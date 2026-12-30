/* service-worker.js — Release 03 · Ottobre 2026 */
const CACHE_NAME = "rel03_noleggio_v2026_12_30";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icons/icons_crm-192x192.png",
  "./icons/icons_crm-512x512.png",
  "./data/Domanda_NOLEGGIO.pdf",
  "./data/Modulo_firma_digitale.pdf",
  "./data/Privacy_-_Attestazione_avvenuta_consegna.pdf",
  "./data/Scheda_prodotto_NOLEGGIO.pdf",
  "./data/Estratto_Lettera_di_Assicurazione.pdf",
  "./data/Kit_di_benvenuto_Locazione_Operativa.pdf",
  "./data/Fascicolo_antiriciclaggio_oltre_50K.pdf"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    // cache: "reload" evita di prendere dalla cache HTTP del browser versioni vecchie dei PDF
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      const oldKeys = keys.filter((k) => k !== CACHE_NAME);
      const hasOldCache = oldKeys.length > 0;

      await Promise.all(oldKeys.map((k) => caches.delete(k)));
      await self.clients.claim();

      if (hasOldCache) {
        const allClients = await self.clients.matchAll({ includeUncontrolled: true });
        allClients.forEach((client) => {
          client.postMessage({ type: "APP_UPDATED" });
        });
      }
    })
  );
});

async function cacheFirst(req) {
  const cached = await caches.match(req);
  return cached || fetch(req);
}

async function networkFirst(req) {
  try {
    const fresh = await fetch(req);
    const cache = await caches.open(CACHE_NAME);
    cache.put(req, fresh.clone());
    return fresh;
  } catch (e) {
    const cached = await caches.match(req);
    return cached || caches.match("./index.html");
  }
}

async function staleWhileRevalidate(req) {
  const cached = await caches.match(req);
  const fetchPromise = fetch(req).then(async (fresh) => {
    const cache = await caches.open(CACHE_NAME);
    cache.put(req, fresh.clone());
    return fresh;
  }).catch(() => null);
  return cached || fetchPromise || caches.match("./index.html");
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate" || url.pathname.endsWith(".html")) {
    event.respondWith(networkFirst(req));
    return;
  }
  if (url.pathname.endsWith(".js") || url.pathname.endsWith(".css")) {
    event.respondWith(staleWhileRevalidate(req));
    return;
  }
  event.respondWith(cacheFirst(req));
});

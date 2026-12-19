const CACHE_NAME = "cnopel-auto-cache-v7";
const QR_LIB_URL = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
const APP_FILES = [
  "./",
  "./index.html",
  "./qr.html",
  "./styles.css",
  "./app.js",
  "./saas.js",
  "./icons.js",
  "./qr-system.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled([
        ...APP_FILES.map((url) =>
          fetch(url, { cache: "no-cache" }).then((res) => {
            if (res && res.ok) return cache.put(url, res);
          })
        ),
        fetch(new Request(QR_LIB_URL, { mode: "cors" })).then((res) => {
          if (res && res.ok) return cache.put(QR_LIB_URL, res);
        })
      ])
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  if (
    event.request.method !== "GET" ||
    url.includes("firebaseio.com") ||
    url.includes("firebasedatabase.app")
  ) {
    return;
  }

  const isSameOrigin = url.startsWith(self.location.origin);
  const isQrLib = url.includes("qrcodejs");
  if (!isSameOrigin && !isQrLib) {
    return;
  }

  event.respondWith(
    fetch(event.request, { cache: "reload" })
      .then((res) => {
        if (res && (res.ok || res.type === "opaque")) {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        }
        throw new Error("Offline or bad response");
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === "navigate") {
            return caches.match("./index.html").then((idx) => idx || caches.match("./"));
          }
          return new Response("", { status: 504, statusText: "Offline" });
        })
      )
  );
});
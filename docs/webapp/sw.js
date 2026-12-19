// App-shell cache for the GitHub Pages PWA. Bank calls go to the Vercel
// relay (another origin) and are never cached. HTML and JS are network-first
// so a new deploy is not stuck behind an old home-screen install.
const CACHE = "tb-pwa-1";
const SHELL = [
  "./",
  "./index.html",
  "./max.html",
  "./leumi.html",
  "./style.css",
  "./app.js",
  "./shared.js",
  "./max-login.js",
  "./leumi-login.js",
  "./lib.js",
  "./demo.js",
  "./leumi.js",
  "./icons.js",
  "./handoff.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html"))),
  );
});

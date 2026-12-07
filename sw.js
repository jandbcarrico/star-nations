// Star Nations service worker — caches everything so the app opens offline.
// When you change ANY file, bump CACHE (v1 -> v2) so phones pick up the new version.
const CACHE = "star-nations-v1";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "img/agarthans.webp",
  "img/andromedans.webp",
  "img/ant-people.webp",
  "img/anunnaki.webp",
  "img/apkallu.webp",
  "img/arcturians.webp",
  "img/blue-avians.webp",
  "img/devas-asuras.webp",
  "img/djinn.webp",
  "img/draco.webp",
  "img/elohim.webp",
  "img/essassani.webp",
  "img/greys.webp",
  "img/hathors.webp",
  "img/human.webp",
  "img/kachinas.webp",
  "img/lyrans.webp",
  "img/mantids.webp",
  "img/nagas.webp",
  "img/nommo.webp",
  "img/nunnehi.webp",
  "img/pleiadians.webp",
  "img/quetzalcoatl.webp",
  "img/ra.webp",
  "img/sirians.webp",
  "img/star-people.webp",
  "img/tall-whites.webp",
  "img/thunder-beings.webp",
  "img/tuatha-de-danann.webp",
  "img/uktena.webp",
  "img/watchers.webp",
  "img/yunwi-tsunsdi.webp",
  "fonts/geist-mono-latin-400-normal.woff2",
  "fonts/geist-mono-latin-500-normal.woff2",
  "fonts/geist-sans-latin-400-normal.woff2",
  "fonts/geist-sans-latin-500-normal.woff2",
  "fonts/geist-sans-latin-600-normal.woff2",
  "fonts/geist-sans-latin-700-normal.woff2",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Page: try the network first (gets updates), fall back to the cached copy offline.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("index.html", copy)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  // Images, fonts, icons: cache first.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  })));
});

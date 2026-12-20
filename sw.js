// Bump CACHE whenever you replace the model file, so phones fetch the new one.
const CACHE = "roadguard-v1.1";
const FILES = ["./", "index.html", "manifest.json", "pothole_v1.onnx"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(u => c.add(u).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.hostname.endsWith("openstreetmap.org")) return;            // map tiles always come from the network
  const pageFile = u.origin === location.origin && !u.pathname.endsWith(".onnx");
  if (pageFile) {                                                  // app files: network first, cache as backup
    e.respondWith(fetch(r).then(x => { const y = x.clone(); caches.open(CACHE).then(c => c.put(r, y)); return x; })
                          .catch(() => caches.match(r)));
  } else {                                                         // model and libraries: cache first
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => {
      if (x.ok) { const y = x.clone(); caches.open(CACHE).then(c => c.put(r, y)); }
      return x; })));
  }
});

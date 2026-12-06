/* Rifale Education — çevrimdışı çalışma için basit önbellek.
   Yeni sürüm yayınlarken SURUM değerini artır; eski önbellek silinir. */
const SURUM = "rifale-1.7.12";
const DOSYALAR = ["./", "./index.html", "./manifest.webmanifest", "./gizlilik.html",
  "./ikon-192.png", "./ikon-512.png", "./ikon-maskeli-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
/* Sayfa: önce ağ (güncel sürüm gelsin), ağ yoksa önbellek. Diğer dosyalar: önce önbellek. */
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(y => { const k = y.clone(); caches.open(SURUM).then(c => c.put("./index.html", k)); return y; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(o => o || fetch(r)));
});

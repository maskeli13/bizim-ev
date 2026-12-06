// Service worker: oyun dosyalarını iPad'e kaydeder, böylece hızlı açılır.
// Oyunu güncellediğinde SURUM'u değiştir (v2, v3...) ki yeni dosyalar insin.
const SURUM = "bizim-ev-v1";
const DOSYALAR = [
  "./", "./index.html", "./css/stil.css", "./manifest.webmanifest",
  "./kutuphane/phaser.min.js", "./kutuphane/firebase.js",
  "./js/oyun.js", "./js/ayarlar.js", "./js/pikselSanat.js", "./js/ev.js",
  "./js/yolBul.js", "./js/karakter.js", "./js/senkron.js", "./js/arayuz.js",
  "./ikonlar/ikon-180.png", "./ikonlar/ikon-192.png", "./ikonlar/ikon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((adlar) => Promise.all(adlar.filter((a) => a !== SURUM).map((a) => caches.delete(a))))
  );
  self.clients.claim();
});

// Önce internetten dene (güncel kalsın), olmazsa kayıtlı kopyayı kullan.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request)
      .then((yanit) => {
        const kopya = yanit.clone();
        caches.open(SURUM).then((c) => c.put(e.request, kopya));
        return yanit;
      })
      .catch(() => caches.match(e.request))
  );
});

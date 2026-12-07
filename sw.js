// Service worker: oyun dosyalarını iPad'e kaydeder, böylece hızlı açılır.
// Oyunu güncellediğinde SURUM'u değiştir (v2, v3...) ki yeni dosyalar insin.
const SURUM = "bizim-ev-v80";
const DOSYALAR = [
  "./", "./index.html", "./css/stil.css", "./manifest.webmanifest",
  "./kutuphane/phaser.min.js", "./kutuphane/firebase.js",
  "./js/oyun.js", "./js/hareket.js", "./js/magara.js", "./js/grafik/magaraCiz.js", "./js/hikaye.js", "./js/yanGorev.js", "./js/tarlalar.js", "./js/izle.js", "./js/envanter.js", "./js/baliklar.js", "./js/doga.js", "./js/ayarlar.js", "./js/durum.js", "./js/ag.js", "./js/ses.js", "./js/arayuz.js",
  "./js/grafik/sayfaKarakter.js", "./js/ortakDurum.js", "./js/evcilIslemleri.js", "./js/motor/evcil.js", "./js/dukkanlar.js", "./js/sinema.js", "./js/bebek.js", "./js/emlak.js", "./js/mobilyalar.js", "./js/dekor.js", "./js/aktiviteler.js", "./js/agaclar.js", "./js/mekanlar.js", "./js/avm.js", "./js/lunapark.js", "./js/trafik.js", "./js/haritalar/mekanlar.js", "./js/oyunlar/ekOyunlar.js", "./js/haritalar/evKucuk.js", "./js/grafik/renk.js", "./js/grafik/limezu.js",
  "./js/grafik/evCiz.js", "./js/grafik/sehirCiz.js", "./js/grafik/binaIciCiz.js",
  "./js/grafik/ikonCiz.js", "./js/grafik/yazi.js",
  "./js/motor/haritaSahnesi.js", "./js/motor/karakter.js", "./js/motor/dokunmatik.js", "./js/motor/yolBul.js",
  "./js/haritalar/ev.js", "./js/haritalar/sehir.js", "./js/haritalar/binalar.js", "./js/meslekler.js", "./js/oyunlar/disciOyunu.js", "./js/oyunlar/baristaOyunu.js", "./js/oyunlar/cicekciOyunu.js", "./js/oyunlar/kasiyerOyunu.js", "./js/oyunlar/balikOyunu.js", "./js/oyunlar/galericiOyunu.js", "./js/oyunlar/misirciOyunu.js", "./js/balik.js", "./js/komsular.js", "./js/kurye.js", "./js/mektup.js", "./js/foto.js", "./js/gunIsigi.js", "./js/hava.js", "./js/anilar.js", "./js/gorevler.js", "./js/selfie.js", "./js/yemek.js", "./js/yildiz.js", "./js/mevsim.js", "./js/sifirla.js", "./js/piyano.js", "./js/konsol/konsol.js", "./js/konsol/pong.js", "./js/konsol/satranc.js", "./js/konsol/xox.js", "./js/bahce.js", "./js/rehber.js", "./js/sevgililer.js",
  "./varliklar/karakterler/oyuncu1.png", "./varliklar/karakterler/oyuncu2.png",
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

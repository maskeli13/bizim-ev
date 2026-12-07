// ============================================================
//  BİZİM EV — iç mekan haritası (32 x 22 kare)
//
//  PLAN harfleri:
//   D = ev duvarı (üstteki 3 sıra)   d = mutfak duvarı
//   K = kenar duvar (yürünemez)      . = parke   m = mutfak karosu
//   X = kapı (şehre çıkış)
//
//  NESNELER:
//   doku    : grafik/evCiz.js'teki çizimin adı
//   x, y    : çizimin ALT-ORTA noktası (piksel)
//   alan    : yürünemez kareler [sütun, satır, genişlik, yükseklik]
//   yerler  : eylem için durulacak kareler. poz = oturma/yatma noktası
//   eylem   : ad, süre (ms), ikon, etki (ihtiyaçlara toplam katkı)
//   birlikte: ikiniz aynı anda kullanırsanız ekstra etki
// ============================================================

export default {
  ad: "ev",
  baslik: "Bizim Ev",
  muzik: "ev",
  plan: [
    "dddddddddddDDDDDDDDDDDDDDDDDDDDD",
    "dddddddddddDDDDDDDDDDDDDDDDDDDDD",
    "dddddddddddDDDDDDDDDDDDDDDDDDDDD",
    "Kmmmmmmmmmm....................K",
    "Kmmmmmmmmmm....................K",
    "Kmmmmmmmmmm....................K",
    "Kmmmmmmmmmm....................K",
    "Kmmmmmmmmmm....................K",
    "Kmmmmmmmmmm....................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "K..............................K",
    "KKKKKKKKKKKKKKKXXKKKKKKKKKKKKKKK",
  ],
  karolar: {
    ".": { doku: "parke" },
    m: { doku: "mutfakKaro" },
    D: { duvar: "duvarEv" },
    d: { duvar: "duvarMutfak" },
    K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:evKapisi" },
  },
  girisler: { kapi: { kare: [15, 20], yon: "arka" } },

  susler: [
    { doku: "pencere", x: 200, y: 6 },
    { doku: "pencere", x: 330, y: 6 },
    { doku: "cerceve", x: 140, y: 14 },
    { doku: "saat", x: 266, y: 12 },
    { doku: "hali", x: 120, y: 300, derinlik: -5, alt: true },
    { doku: "paspas", x: 256, y: 334, derinlik: -5, alt: true },
  ],

  nesneler: {
    // Gerçek fotoğrafınızı koyabileceğiniz çerçeve (foto.js)
    // 14 Şubat sürprizi (sadece o gün görünür, sevgililer.js)
    hediye: { doku: "hediyeKutusu", x: 424, y: 112, alan: [26, 6, 1, 1], ozel: "hediye", sadeceSevgililerGunu: true, hedefKare: [26, 7] },
    fotoCerceve: { doku: "fotoCerceve", x: 380, y: 34, alan: null, derinlik: 1, hedefKare: [23, 3], ozel: "foto" },
  },
};

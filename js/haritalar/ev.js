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
    buzdolabi: {
      doku: "buzdolabi", x: 28, y: 80, alan: [1, 3, 2, 2],
      yerler: [{ kare: [1, 5], yon: "arka" }],
      eylem: { ad: "Atıştır", sure: 2500, ikon: "yemek", ses: "yemek", etki: { aclik: 25 }, tuketir: "yiyecek" },
    },
    ocak: {
      doku: "ocak", x: 52, y: 80, alan: [3, 3, 1, 2],
      yerler: [{ kare: [3, 5], yon: "arka" }],
      eylem: { ad: "Yemek pişir", sure: 5000, ikon: "yemek", ses: "cizirti", etki: { aclik: 50, mutluluk: 5 }, oyun: "yemek" },
      birlikte: { sevgi: 10 },
    },
    tezgah: {
      doku: "tezgah", x: 80, y: 78, alan: [4, 3, 2, 2],
      yerler: [{ kare: [5, 5], yon: "arka" }],
      eylem: { ad: "Kahve yap", sure: 3000, ikon: "kahve", ses: "su", etki: { enerji: 20 } },
    },
    masa: {
      doku: "masa", x: 88, y: 128, alan: [4, 7, 3, 1],
      yerler: [
        { kare: [3, 7], yon: "sag", poz: [60, 124], derinlik: 131 },
        { kare: [7, 7], yon: "sol", poz: [116, 124], derinlik: 131 },
      ],
      eylem: { ad: "Yemek ye", sure: 4000, ikon: "yemek", ses: "yemek", etki: { aclik: 35, mutluluk: 5 }, tuketir: "yiyecek" },
      birlikte: { sevgi: 15 },
    },
    sandalye1: { doku: "sandalye", x: 60, y: 126, derinlik: 120 },
    sandalye2: { doku: "sandalye", x: 116, y: 126, derinlik: 120, ayna: true },

    yatak: {
      doku: "yatak", ust: "yatak_yorgan", x: 424, y: 98, alan: [25, 3, 3, 3], derinlik: 50, ustDerinlik: 96,
      yerler: [
        { kare: [28, 4], yon: "on", poz: [414, 86], derinlik: 92 },
        { kare: [28, 5], yon: "on", poz: [433, 86], derinlik: 92 },
      ],
      eylem: { ad: "Uyu", sure: 7000, ikon: "zzz", ses: "zzz", etki: { enerji: 70 } },
      birlikte: { sevgi: 15 },
    },
    komodin: { doku: "komodin", x: 392, y: 80, alan: [24, 3, 1, 2] },
    gardirop: {
      doku: "gardirop", x: 482, y: 92, alan: [29, 3, 2, 3],
      yerler: [{ kare: [29, 6], yon: "arka" }],
      eylem: { ad: "Giyin", sure: 400, panel: "gardirop" },
    },

    kanepe: {
      doku: "kanepe", x: 256, y: 208, alan: [14, 11, 4, 2],
      yerler: [
        { kare: [14, 13], yon: "on", poz: [244, 200], derinlik: 215 },
        { kare: [17, 13], yon: "on", poz: [267, 200], derinlik: 215 },
      ],
      eylem: { ad: "TV izle", sure: 6000, ikon: "yildiz", ses: "tv", etki: { mutluluk: 25, enerji: 5 }, izle: "tv" },
      birlikte: { sevgi: 12 },
    },
    tv: { doku: "tv", x: 256, y: 304, alan: [14, 18, 4, 1], yonlendir: "kanepe" },
    lamba: { doku: "lamba", x: 200, y: 206, alan: [12, 12, 1, 1] },
    radyo: {
      doku: "radyo", x: 470, y: 208, alan: [28, 12, 2, 1],
      yerler: [{ kare: [27, 12], yon: "sag" }, { kare: [28, 13], yon: "arka" }],
      eylem: { ad: "Dans et", sure: 5000, ikon: "nota", ses: "nota", etki: { mutluluk: 20, enerji: -5 }, dans: true },
      birlikte: { sevgi: 15 },
    },
    kitaplik: {
      doku: "kitaplik", x: 40, y: 192, alan: [1, 10, 2, 2],
      yerler: [{ kare: [2, 12], yon: "arka" }],
      eylem: { ad: "Kitap oku", sure: 5000, ikon: "kitap", ses: "sayfa", etki: { mutluluk: 15 }, izle: "kitaplik" },
    },
    cicek: {
      doku: "cicek", x: 216, y: 334, alan: [13, 20, 1, 1],
      yerler: [{ kare: [12, 20], yon: "sag" }],
      eylem: { ad: "Çiçek sula", sure: 2500, ikon: "cicek", ses: "su", etki: { mutluluk: 10 } },
    },
    bitki: { doku: "bitki", x: 296, y: 334, alan: [18, 20, 1, 1] },
  },
};

// ============================================================
//  SATIN ALINAN EVLER — Şehirdeki satılık evlerden birini alınca
//  içine bu harita açılır. Hangi evden girildiyse çıkınca oraya döner.
// ============================================================

export const EvKucuk = { sonEv: "satilik0" }; // en son girilen ev (çıkış kapısı için)

export const evKucuk = {
  ad: "evKucuk",
  get baslik() { return "Yeni evimiz 🏡"; },
  muzik: "ev",
  plan: [
    "DDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDD",
    "K................K",
    "K................K",
    "K................K",
    "K................K",
    "K................K",
    "K................K",
    "K................K",
    "K................K",
    "KKKKKKKKXXKKKKKKKK",
  ],
  karolar: {
    ".": { doku: "parke" },
    D: { duvar: "duvarEv" },
    K: { doku: "kenar", engel: true },
    // Çıkış: girdiğin evin kapısı
    X: { doku: "esik", get kapi() { return `sehir:${EvKucuk.sonEv}Kapisi`; } },
  },
  girisler: { kapi: { kare: [8, 10], yon: "arka" } },
  susler: [
    { doku: "pencere", x: 60, y: 6 },
    { doku: "pencere", x: 200, y: 6 },
    { doku: "cerceve", x: 130, y: 14 },
  ],
  nesneler: {
    yatak: {
      doku: "yatak", ust: "yatak_yorgan", x: 232, y: 98, alan: [13, 3, 3, 3], derinlik: 50, ustDerinlik: 96,
      yerler: [
        { kare: [12, 4], yon: "on", poz: [222, 86], derinlik: 92 },
        { kare: [12, 5], yon: "on", poz: [241, 86], derinlik: 92 },
      ],
      eylem: { ad: "Uyu", sure: 7000, ikon: "zzz", ses: "zzz", etki: { enerji: 70 } },
      birlikte: { sevgi: 15 },
    },
    kanepe: {
      doku: "kanepe", x: 80, y: 128, alan: [3, 6, 4, 2],
      yerler: [
        { kare: [3, 8], yon: "on", poz: [68, 120], derinlik: 135 },
        { kare: [6, 8], yon: "on", poz: [91, 120], derinlik: 135 },
      ],
      eylem: { ad: "Dinlen", sure: 5000, ikon: "yildiz", etki: { mutluluk: 15, enerji: 10 } },
      birlikte: { sevgi: 12 },
    },
    bitki: { doku: "bitki", x: 24, y: 80, alan: [1, 4, 1, 1] },
    cicek: {
      doku: "cicek", x: 264, y: 160, alan: [16, 9, 1, 1],
      yerler: [{ kare: [15, 9], yon: "sag" }],
      eylem: { ad: "Çiçek sula", sure: 2500, ikon: "cicek", ses: "su", etki: { mutluluk: 10 } },
    },
    lamba: { doku: "lamba", x: 136, y: 128, alan: [8, 7, 1, 1] },
  },
};

// ============================================================
//  EV — Odanın planı ve eşyalar
//  Oda 20 x 15 "kare"den oluşuyor, her kare 16 x 16 piksel.
//  (0,0) sol üst köşe. Sütun = x, satır = y.
// ============================================================

export const KARE = 16; // bir karenin piksel boyutu
export const SUTUN = 20;
export const SATIR = 15;

// Oda planı: her harf bir kare.
//  D = duvar (arka duvar, yürünemez)
//  K = kenar (yan/alt duvar, yürünemez)
//  . = zemin (yürünebilir)
export const PLAN = [
  "DDDDDDDDDDDDDDDDDDDD",
  "DDDDDDDDDDDDDDDDDDDD",
  "DDDDDDDDDDDDDDDDDDDD",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "K..................K",
  "KKKKKKKKKKKKKKKKKKKK",
];

// Duvardaki süsler (sadece görsel, etkileşim yok)
export const SUSLER = [
  { doku: "pencere", x: 144, y: 14 },
  { doku: "cerceve", x: 64, y: 20 },
  { doku: "cerceve", x: 226, y: 20 },
];

// ------------------------------------------------------------
//  EŞYALAR
//  doku:     pikselSanat.js'deki görselin adı
//  x, y:     görselin ALT-ORTA noktası (piksel)
//  engel:    yürünemez kareler [sütun, satır]
//  yerler:   karakterin eylem sırasında durduğu yerler.
//            kare: yürüyeceği kare, yon: baktığı yön (on/arka/sag/sol)
//            poz:  (isteğe bağlı) eylem sırasında oturacağı piksel
//  eylem:    ad, sure (ms), ikon, etki (ihtiyaçlara toplam etkisi)
//  birlikte: ikiniz AYNI ANDA aynı eşyayı kullanırsanız ekstra etki
// ------------------------------------------------------------
export const ESYALAR = {
  buzdolabi: {
    doku: "buzdolabi", x: 24, y: 80,
    engel: [[1, 3], [1, 4]],
    yerler: [{ kare: [1, 5], yon: "arka" }],
    eylem: { ad: "Atıştır", sure: 2500, ikon: "yemek", etki: { aclik: 25 } },
  },
  ocak: {
    doku: "ocak", x: 40, y: 80,
    engel: [[2, 3], [2, 4]],
    yerler: [{ kare: [2, 5], yon: "arka" }],
    eylem: { ad: "Yemek pişir", sure: 5000, ikon: "yemek", etki: { aclik: 50, mutluluk: 5 } },
    birlikte: { sevgi: 10 },
  },
  cicek: {
    doku: "cicek", x: 88, y: 64,
    engel: [[5, 3]],
    yerler: [{ kare: [5, 4], yon: "arka" }],
    eylem: { ad: "Çiçek sula", sure: 2500, ikon: "cicek", etki: { mutluluk: 10 } },
  },
  yatak: {
    doku: "yatak", ust: "yatak_yorgan", x: 256, y: 84,
    engel: [[15, 3], [16, 3], [15, 4], [16, 4], [15, 5], [16, 5]],
    yerler: [
      { kare: [14, 4], yon: "on", poz: [249, 76] },
      { kare: [17, 4], yon: "on", poz: [265, 76] },
    ],
    eylem: { ad: "Uyu", sure: 6000, ikon: "zzz", etki: { enerji: 60 } },
    birlikte: { sevgi: 15 },
  },
  kanepe: {
    doku: "kanepe", x: 132, y: 122,
    engel: [[7, 6], [8, 6], [9, 6], [7, 7], [8, 7], [9, 7]],
    yerler: [
      { kare: [7, 8], yon: "on", poz: [124, 116] },
      { kare: [9, 8], yon: "on", poz: [140, 116] },
    ],
    eylem: { ad: "TV izle", sure: 5000, ikon: "yildiz", etki: { mutluluk: 25, enerji: 5 } },
    birlikte: { sevgi: 12 },
  },
  tv: {
    doku: "tv", x: 132, y: 176,
    engel: [[7, 10], [8, 10]],
    yerler: [], // TV'ye dokununca kanepeye oturup izliyorsun
    eylem: null,
    yonlendir: "kanepe",
  },
  radyo: {
    doku: "radyo", x: 296, y: 144,
    engel: [[18, 8]],
    yerler: [
      { kare: [17, 8], yon: "sag" },
      { kare: [17, 9], yon: "sag" },
    ],
    eylem: { ad: "Dans et", sure: 4000, ikon: "nota", etki: { mutluluk: 20, enerji: -5 }, dans: true },
    birlikte: { sevgi: 15 },
  },
};

// Halı: yerde, üstünden yürünebilir
export const HALI = { doku: "hali", x: 232, y: 196 };

// Başlangıç noktaları (kare)
export const BASLANGIC = { oyuncu1: [9, 6], oyuncu2: [11, 6] };

// Yürünebilir mi? (plan + eşya engelleri)
const ENGELLER = new Set();
for (const esya of Object.values(ESYALAR)) {
  for (const [s, r] of esya.engel) ENGELLER.add(`${s},${r}`);
}
export function yurunebilir(s, r) {
  if (s < 0 || r < 0 || s >= SUTUN || r >= SATIR) return false;
  if (PLAN[r][s] !== ".") return false;
  return !ENGELLER.has(`${s},${r}`);
}

// Bir karede hangi eşya var? (dokunma için)
export function karedekiEsya(s, r) {
  for (const [id, esya] of Object.entries(ESYALAR)) {
    if (esya.engel.some(([es, er]) => es === s && er === r)) return id;
  }
  return null;
}

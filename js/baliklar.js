// ============================================================
//  BALIKLAR, OLTALAR, YEMLER — veriler ve balık seçimi
//  seviye: 0 yaygın · 1 sık değil · 2 nadir · 3 çok nadir · 4 efsanevi
//  hareket: sakin | atlayan | batan | yuzen | karisik (çekerken nasıl kaçtığı)
//  mevsim / saat / hava: boşsa her zaman
// ============================================================
import { mevsim } from "./mevsim.js";
import { havaDurumu } from "./hava.js";
import { simdikiSaat } from "./gunIsigi.js";

export const BALIKLAR = [
  // --- yaygın ---
  { id: "sazan", ad: "Sazan", ikon: "🐟", renk: 0x9a8a50, seviye: 0, zorluk: 0.8, hareket: "sakin", fiyat: 25 },
  { id: "hamsi", ad: "Hamsi", ikon: "🐟", renk: 0x7090b0, seviye: 0, zorluk: 0.9, hareket: "atlayan", fiyat: 20, mevsim: ["sonbahar", "kis"] },
  { id: "istavrit", ad: "İstavrit", ikon: "🐟", renk: 0x8aa8c0, seviye: 0, zorluk: 0.8, hareket: "karisik", fiyat: 22 },
  { id: "kefal", ad: "Kefal", ikon: "🐟", renk: 0x909aa0, seviye: 0, zorluk: 0.9, hareket: "yuzen", fiyat: 28, mevsim: ["ilkbahar", "yaz"] },
  { id: "inci", ad: "İnci kefali", ikon: "🐟", renk: 0xc0c8d0, seviye: 0, zorluk: 1.0, hareket: "yuzen", fiyat: 30, mevsim: ["ilkbahar"] },
  { id: "kizilkanat", ad: "Kızılkanat", ikon: "🐟", renk: 0xc06a50, seviye: 0, zorluk: 0.9, hareket: "sakin", fiyat: 26, saat: "gunduz" },
  // --- sık değil ---
  { id: "levrek", ad: "Levrek", ikon: "🐠", renk: 0x7a8a9a, seviye: 1, zorluk: 1.0, hareket: "karisik", fiyat: 45 },
  { id: "alabalik", ad: "Alabalık", ikon: "🐟", renk: 0xb08a9a, seviye: 1, zorluk: 1.2, hareket: "atlayan", fiyat: 55 },
  { id: "cipura", ad: "Çipura", ikon: "🐠", renk: 0xd0c080, seviye: 1, zorluk: 1.1, hareket: "sakin", fiyat: 60, mevsim: ["yaz", "sonbahar"] },
  { id: "palamut", ad: "Palamut", ikon: "🐟", renk: 0x5a7090, seviye: 1, zorluk: 1.3, hareket: "atlayan", fiyat: 65, mevsim: ["sonbahar"] },
  { id: "tirsi", ad: "Tirsi", ikon: "🐟", renk: 0xa0b0a0, seviye: 1, zorluk: 1.1, hareket: "yuzen", fiyat: 50, mevsim: ["ilkbahar"], hava: "yagmur" },
  { id: "sudak", ad: "Sudak", ikon: "🐟", renk: 0x8a9a60, seviye: 1, zorluk: 1.2, hareket: "batan", fiyat: 58, saat: "aksam" },
  { id: "kerevit", ad: "Kerevit", ikon: "🦞", renk: 0xc04a3a, seviye: 1, zorluk: 1.0, hareket: "batan", fiyat: 70 },
  // --- nadir ---
  { id: "yayin", ad: "Yayın balığı", ikon: "🐡", renk: 0x5a5040, seviye: 2, zorluk: 1.5, hareket: "batan", fiyat: 110, saat: "gece" },
  { id: "lufer", ad: "Lüfer", ikon: "🐟", renk: 0x4a7aa0, seviye: 2, zorluk: 1.6, hareket: "atlayan", fiyat: 130, mevsim: ["sonbahar", "kis"] },
  { id: "turna", ad: "Turna balığı", ikon: "🐟", renk: 0x6a8a4a, seviye: 2, zorluk: 1.5, hareket: "karisik", fiyat: 120, mevsim: ["kis"] },
  { id: "kalkan", ad: "Kalkan", ikon: "🐠", renk: 0x8a7a5a, seviye: 2, zorluk: 1.4, hareket: "batan", fiyat: 140, mevsim: ["kis", "ilkbahar"] },
  { id: "somon", ad: "Somon", ikon: "🐟", renk: 0xe08a70, seviye: 2, zorluk: 1.6, hareket: "atlayan", fiyat: 150, hava: "yagmur" },
  { id: "yilan", ad: "Yılan balığı", ikon: "🐍", renk: 0x4a4a3a, seviye: 2, zorluk: 1.7, hareket: "karisik", fiyat: 160, saat: "gece" },
  { id: "mercan", ad: "Mercan balığı", ikon: "🐠", renk: 0xf07a8a, seviye: 2, zorluk: 1.4, hareket: "yuzen", fiyat: 125, mevsim: ["yaz"] },
  // --- çok nadir ---
  { id: "kilic", ad: "Kılıç balığı", ikon: "🦈", renk: 0x3a5a8a, seviye: 3, zorluk: 2.0, hareket: "atlayan", fiyat: 320, mevsim: ["yaz"] },
  { id: "orkinos", ad: "Orkinos", ikon: "🐟", renk: 0x2a4a7a, seviye: 3, zorluk: 2.1, hareket: "karisik", fiyat: 360, mevsim: ["yaz", "sonbahar"] },
  { id: "murekkep", ad: "Mürekkep balığı", ikon: "🦑", renk: 0xe0b0c0, seviye: 3, zorluk: 1.9, hareket: "yuzen", fiyat: 280, saat: "gece" },
  { id: "denizati", ad: "Denizatı", ikon: "🐴", renk: 0xf0c040, seviye: 3, zorluk: 1.8, hareket: "sakin", fiyat: 300, hava: "acik" },
  { id: "ahtapot", ad: "Ahtapot", ikon: "🐙", renk: 0xc05a7a, seviye: 3, zorluk: 2.0, hareket: "batan", fiyat: 340, hava: "yagmur" },
  // --- efsanevi ---
  { id: "altin", ad: "Altın balık", ikon: "✨🐠", renk: 0xffc030, seviye: 4, zorluk: 2.2, hareket: "karisik", fiyat: 700 },
  { id: "kalpli", ad: "Kalpli balık", ikon: "💗🐟", renk: 0xff6a9a, seviye: 4, zorluk: 2.3, hareket: "atlayan", fiyat: 900 },
  { id: "ayisigi", ad: "Ay ışığı balığı", ikon: "🌙🐟", renk: 0xc0d8ff, seviye: 4, zorluk: 2.4, hareket: "yuzen", fiyat: 1100, saat: "gece", mevsim: ["kis"] },
  { id: "gokkusagi", ad: "Gökkuşağı balığı", ikon: "🌈🐟", renk: 0x9a7aff, seviye: 4, zorluk: 2.4, hareket: "atlayan", fiyat: 1200, hava: "yagmur" },
  { id: "ejder", ad: "Ejder balığı", ikon: "🐉", renk: 0x40b070, seviye: 4, zorluk: 2.6, hareket: "karisik", fiyat: 1500, mevsim: ["yaz"], saat: "gece" },
];

export const COPLER = [
  { id: "cizme", ad: "Eski çizme", ikon: "👢", fiyat: 2 },
  { id: "teneke", ad: "Teneke kutu", ikon: "🥫", fiyat: 1 },
  { id: "yosun", ad: "Yosun", ikon: "🌿", fiyat: 4 },
];

export const OLTALAR = [
  { id: "olta_bambu", ad: "Bambu olta", ikon: "🎋", kalite: 0, kutu: 1, hiz: 1, fiyat: 0, aciklama: "Herkesin ilk oltası" },
  { id: "olta_fiber", ad: "Fiber olta", ikon: "🎣", kalite: 1, kutu: 1.15, hiz: 1.1, fiyat: 400, aciklama: "Daha geniş yeşil kutu, nadir balıklar" },
  { id: "olta_karbon", ad: "Karbon olta", ikon: "🎣", kalite: 2, kutu: 1.3, hiz: 1.2, fiyat: 1500, aciklama: "Çok nadir balıklar çıkar" },
  { id: "olta_altin", ad: "Altın olta", ikon: "🌟", kalite: 3, kutu: 1.5, hiz: 1.35, fiyat: 5000, aciklama: "Efsanevi balıkların peşinde" },
];

// paket: dükkanda kaçarlı satılıyor
export const YEMLER = [
  { id: "yem_ekmek", ad: "Ekmek içi", ikon: "🍞", kalite: 0, isirma: 1, paket: 10, fiyat: 10 },
  { id: "yem_solucan", ad: "Solucan", ikon: "🪱", kalite: 1, isirma: 0.8, paket: 10, fiyat: 35 },
  { id: "yem_karides", ad: "Karides", ikon: "🦐", kalite: 2, isirma: 0.65, paket: 10, fiyat: 90 },
  { id: "yem_sihirli", ad: "Sihirli yem", ikon: "✨", kalite: 3, isirma: 0.5, paket: 5, fiyat: 160 },
];
export const YEMSIZ = { id: null, ad: "Yemsiz", ikon: "🪝", kalite: -1, isirma: 1.5 };

const SEVIYE_TABAN = [40, 25, 12, 5, 1.2];
const ERISIM = [1, 1, 2, 2, 3, 4, 4]; // güç → yakalanabilecek en yüksek seviye
export const SEVIYE_ADI = ["Yaygın", "Sık değil", "Nadir", "Çok nadir", "Efsanevi"];

function saatDilimi() {
  const s = simdikiSaat();
  return s >= 21 || s < 5 ? "gece" : s >= 17 ? "aksam" : "gunduz";
}

// Şu an bu balık gölde var mı?
export function balikVarMi(b, ortam = ortamBilgisi()) {
  if (b.mevsim && !b.mevsim.includes(ortam.mevsim)) return false;
  if (b.hava && b.hava !== ortam.hava) return false;
  if (b.saat === "gece" && ortam.saat !== "gece") return false;
  if (b.saat === "gunduz" && ortam.saat === "gece") return false;
  if (b.saat === "aksam" && ortam.saat === "gunduz") return false;
  return true;
}

export const ortamBilgisi = () => ({ mevsim: mevsim(), hava: havaDurumu() === "kar" ? "acik" : havaDurumu(), saat: saatDilimi() });

// Olta + yeme göre bir şey seç (balık ya da çöp)
export function neTakilir(olta, yem) {
  const guc = Math.max(0, olta.kalite + yem.kalite);
  const erisim = ERISIM[Math.min(guc, 6)];
  const ortam = ortamBilgisi();
  const adaylar = [];
  for (const b of BALIKLAR) {
    if (b.seviye > erisim || !balikVarMi(b, ortam)) continue;
    let w = SEVIYE_TABAN[b.seviye] * Math.pow(1 + 0.12 * guc, b.seviye);
    if (b.id === "kalpli" && ortam.sevgililer) w *= 5;
    adaylar.push([b, w]);
  }
  const copAgirlik = Math.max(2, 22 - 7 * guc) + (yem.kalite < 0 ? 12 : 0);
  for (const c of COPLER) adaylar.push([{ ...c, cop: true, seviye: -1, zorluk: 0.4, hareket: "sakin", renk: 0x6a6a5a }, copAgirlik / COPLER.length]);
  let r = Math.random() * adaylar.reduce((a, [, w]) => a + w, 0);
  for (const [b, w] of adaylar) { r -= w; if (r <= 0) return b; }
  return adaylar[0][0];
}

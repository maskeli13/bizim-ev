// ============================================================
//  MEKANLAR — restoran (rustik, mum ışığı) ve spor salonu içleri
//  Restoranda masaya oturunca garson sipariş alır (js/mekanlar.js).
// ============================================================

// Üstte 3 sıra duvar, kenarlar K, altta ortada kapı (binalar.js ile aynı)
function icPlan(g, y, zemin, kapiGenislik = 2) {
  const satirlar = [];
  for (let r = 0; r < y; r++) {
    if (r < 3) satirlar.push("D".repeat(g));
    else if (r === y - 1) {
      const sol = Math.floor((g - kapiGenislik) / 2);
      satirlar.push("K".repeat(sol) + "X".repeat(kapiGenislik) + "K".repeat(g - sol - kapiGenislik));
    } else satirlar.push("K" + zemin.repeat(g - 2) + "K");
  }
  return satirlar;
}
const K16 = (s) => s * 16 + 8;

// ---------- RESTORAN ----------
export const RESTORAN_MASALARI = [[4, 6], [9, 6], [4, 9], [14, 9]];
export const restoran = {
  ad: "restoran",
  baslik: "Restoran",
  muzik: "restoran",
  plan: icPlan(20, 13, "."),
  karolar: {
    ".": { doku: (s, r) => `i_zeminTugla${(s % 2) + (r % 2) * 2}` },
    D: { duvar: "duvarRustik" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:restoranKapisi" },
  },
  girisler: { kapi: { kare: [9, 11], yon: "arka" } },
  susler: [
    { doku: "i_pencereAhsap", x: 104, y: 12 }, { doku: "i_pencereAhsap", x: 152, y: 12 },
    { doku: "i_tablo1", x: 80, y: 16 }, { doku: "i_tabloGunbatimi", x: 270, y: 14 },
    { doku: "i_tabloDeniz", x: 186, y: 16 },
    { doku: "i_haliBordo", x: K16(9), y: 7 * 16 + 4, alt: true, derinlik: -50, olcek: 1.6 },
  ],
  nesneler: {
    somine: { doku: "i_somine", x: 48, y: 64, alan: [2, 3, 2, 1], bilgi: "Şömine çıtır çıtır yanıyor 🔥 İçerisi mis gibi odun kokuyor" },
    odun: { doku: "kutukYigini", x: K16(4), y: 64, alan: [4, 3, 1, 1] },
    bar: { doku: "restoranBar", x: 240, y: 112, alan: [12, 5, 6, 2], hedefKare: [14, 7], ozel: "restoranBar" },
    fici1: { doku: "fici", x: K16(12), y: 64, alan: [12, 3, 1, 1] },
    fici2: { doku: "fici", x: K16(17), y: 64, alan: [17, 3, 1, 1] },
    saksi1: { doku: "i_saksiAgac", x: K16(1), y: 11 * 16 + 14, alan: [1, 11, 1, 1] },
    saksi2: { doku: "i_saksiAgac", x: K16(18), y: 11 * 16 + 14, alan: [18, 11, 1, 1] },
    saksi3: { doku: "i_saksiAgac2", x: K16(7), y: 64, alan: [7, 3, 1, 1] },
  },
  sabitNpc: [
    { kare: [14, 4], yon: "on", nesne: "bar", laf: "Hoş geldiniz! Bir masaya geçin, hemen geliyorum 🕯️", gorunum: { sayfa: "oyuncu1", sac: "#2a2230", ust: "#1d1d24", ten: "#e0ac7e" } },
    { kare: [7, 4], yon: "on", laf: "🎻 Bu şarkı aşıklara gelsin…", gorunum: { sayfa: "oyuncu2", sac: "#7a4a2e", ust: "#7a1f2e", ten: "#f0c8a0" } },
  ],
  npc: { adet: 2, alanlar: ["."], laflar: ["Buranın mantısı efsane 😋", "Mum ışığında yemek bir başka 🕯️", "Şöminenin yanı en güzel masa 🔥"] },
};
RESTORAN_MASALARI.forEach(([s, r], m) => {
  restoran.nesneler[`rMasa${m}`] = { doku: "restoranMasa", x: K16(s), y: r * 16 + 16, alan: [s, r, 1, 1], masa: m };
  [[-1, "sag"], [1, "sol"]].forEach(([d, yon], k) => {
    const ss = s + d;
    restoran.nesneler[`rSandalye${m}_${k}`] = {
      doku: "kafeSandalye", x: K16(ss), y: r * 16 + 14, alan: null, ayna: d > 0,
      yerler: [{ kare: [ss, r], yon, poz: [K16(ss), r * 16 + 8], derinlik: r * 16 + 16 }],
      eylem: { ad: "Masada oturuyorsun", sure: 8000, ikon: "kalp", etki: { mutluluk: 4 }, oyun: "restoran" },
      birlikteHerhangi: `rSandalye${m}_`, birlikte: { sevgi: 6 }, masa: m,
    };
  });
});

// ---------- SPOR SALONU ----------
const alet = (doku, s, r, w, h, yer, eylem, ek = {}) => ({
  doku, x: (s + w / 2) * 16, y: (r + h) * 16, alan: [s, r, w, h], ...ek,
  yerler: yer.map(([ks, kr, yon, px, py, d]) => ({ kare: [ks, kr], yon, poz: px != null ? [px, py] : undefined, derinlik: d })),
  eylem,
});
const KOSU = { ad: "Koşu bandında koşuyorsun 🏃", sure: 8000, ikon: "yildiz", ses: "adim", etki: { mutluluk: 10, enerji: -10, aclik: -6 } };
const YOGA = { ad: "Yoga yapıyorsun 🧘", sure: 9000, ikon: "kalp", etki: { mutluluk: 9, enerji: 6 } };
export const spor = {
  ad: "spor",
  baslik: "Spor salonu",
  muzik: "spor",
  plan: icPlan(20, 13, "."),
  karolar: {
    ".": { doku: "sporZemin" }, D: { duvar: "duvarSpor" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:sporKapisi" },
  },
  girisler: { kapi: { kare: [9, 11], yon: "arka" } },
  susler: [
    { doku: "sporAynasi", x: 128, y: 14 }, { doku: "sporAynasi", x: 196, y: 14 },
    { doku: "i_pencereBeyaz", x: 24, y: 12 }, { doku: "i_pencereBeyaz", x: 64, y: 12 },
  ],
  nesneler: {
    // koşu bantları (yan yana üç tane)
    ...Object.fromEntries([2, 4, 6].map((s, i) => [`kosu${i}`, {
      doku: "kosuBandi", x: K16(s), y: 6 * 16, alan: [s, 4, 1, 2], derinlik: 6 * 16 - 20,
      yerler: [{ kare: [s, 6], yon: "arka", poz: [K16(s), 5 * 16 + 6], derinlik: 6 * 16 }],
      eylem: KOSU, birlikteHerhangi: "kosu", birlikte: { sevgi: 4 },
    }])),
    agirlik: alet("agirlikSehpasi", 9, 4, 3, 1, [[10, 6, "arka", K16(10), 5 * 16 + 10, 6 * 16]],
      { ad: "Ağırlık kaldırıyorsun 🏋️", sure: 7000, ikon: "yildiz", etki: { mutluluk: 12, enerji: -14, aclik: -6 } }),
    torba: alet("boksTorbasi", 14, 4, 1, 1, [[13, 5, "sag"], [15, 5, "sol"]],
      { ad: "Boks torbasına vuruyorsun 🥊", sure: 6000, ikon: "yildiz", etki: { mutluluk: 14, enerji: -12, aclik: -5 } }, { birlikte: { sevgi: 3 } }),
    dambil: alet("dambilRafi", 16, 4, 3, 1, [[17, 6, "arka"]],
      { ad: "Dambıl çalışıyorsun 💪", sure: 6000, ikon: "yildiz", etki: { mutluluk: 10, enerji: -10, aclik: -4 } }),
    ...Object.fromEntries([[4, 9], [7, 9]].map(([s, r], i) => [`yoga${i}`, {
      doku: "yogaMati", x: s * 16 + 16, y: r * 16 + 12, alan: null, derinlik: -40,
      yerler: [{ kare: [s, r], yon: "on", poz: [s * 16 + 16, r * 16 + 8], derinlik: r * 16 + 16 }],
      eylem: YOGA, birlikteHerhangi: "yoga", birlikte: { sevgi: 10 },
    }])),
    sebil: alet("suSebili", 18, 9, 1, 1, [[17, 9, "sag"]],
      { ad: "Su içiyorsun 💧", sure: 2500, ikon: "kahve", etki: { enerji: 8 } }),
    danisma: { doku: "galeriMasasi", x: 216, y: 11 * 16 + 14, alan: [12, 10, 3, 2], hedefKare: [11, 10], ozel: "aktivite", aktivite: "spor" },
    bitki: { doku: "i_saksiAgac", x: K16(1), y: 11 * 16 + 14, alan: [1, 11, 1, 1] },
  },
  sabitNpc: [
    { kare: [13, 9], yon: "on", nesne: "danisma", laf: "Hoş geldiniz! Antrenmana hazır mısınız? 💪", gorunum: { sayfa: "oyuncu1", sac: "#1d1d24", ust: "#ff8f40", ten: "#c08a5e" } },
  ],
  npc: { adet: 3, alanlar: ["."], laflar: ["Bugün bacak günü 🦵", "Bir set daha! 💪", "Koşu bandı bana göre değil 😮‍💨", "Su içmeyi unutma 💧"] },
};

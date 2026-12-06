// ============================================================
//  BİNA İÇLERİ — AVM, Sinema, Dişçi
//  (Dükkanlar, film izleme ve dişçi mini oyunu sonraki aşamalarda
//   bu haritalara eklenecek.)
// ============================================================

// Yardımcı: üstte 3 sıra duvar, kenarlar K, altta ortada kapı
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

export const avm = {
  ad: "avm",
  baslik: "AVM",
  muzik: "avm",
  plan: icPlan(30, 18, "."),
  karolar: {
    ".": { doku: "mermer" }, D: { duvar: "duvarAvm" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:avmKapisi" },
  },
  girisler: { kapi: { kare: [14, 16], yon: "arka" } },
  susler: [
    { doku: "tabelaKiyafet", x: 80, y: 46, derinlik: 2000, alt: false, orta: true },
    { doku: "tabelaMobilya", x: 240, y: 46, derinlik: 2000, orta: true },
    { doku: "tabelaHayvan", x: 400, y: 46, derinlik: 2000, orta: true },
  ],
  nesneler: {
    kiyafet: { doku: "dukkanKiyafet", x: 80, y: 104, alan: [2, 3, 6, 3], hedefKare: [5, 6], ozel: "dukkan", dukkan: "kiyafet" },
    mobilya: { doku: "dukkanMobilya", x: 240, y: 104, alan: [12, 3, 6, 3], hedefKare: [15, 6], ozel: "dukkan", dukkan: "mobilya" },
    hayvan: { doku: "dukkanHayvan", x: 400, y: 104, alan: [22, 3, 6, 3], hedefKare: [25, 6], ozel: "dukkan", dukkan: "hayvan" },
    merdiven: { doku: "yuruyenMerdiven", x: 448, y: 240, alan: [26, 11, 3, 4], bilgi: "Üst kat yapım aşamasında 🚧" },
    bitki1: { doku: "bitki", x: 120, y: 200, alan: [7, 12, 1, 1] },
    bitki2: { doku: "bitki", x: 360, y: 200, alan: [22, 12, 1, 1] },
    bank1: { doku: "bank", x: 176, y: 196, alan: [10, 12, 2, 1] },
    bank2: { doku: "bank", x: 304, y: 196, alan: [18, 12, 2, 1] },
  },
  sabitNpc: [
    { kare: [5, 7], yon: "on", nesne: "kiyafet", laf: "Yeni sezon renkler geldi! Dükkana dokun 💕" },
    { kare: [15, 7], yon: "on", nesne: "mobilya", laf: "Piyano, akvaryum, oyun konsolu… Dükkana dokun 🛋️" },
    { kare: [24, 7], yon: "on", nesne: "hayvan", laf: "Bir dost sahiplenmeye ne dersin? Dükkana dokun 🐾" },
  ],
  npc: { adet: 5, alanlar: ["."], laflar: ["Bu AVM çok büyük!", "İndirim var mı acaba?", "Sinemaya gidiyoruz 🍿", "Ayakkabı bakıyorum 👟"] },
};

export const sinema = {
  ad: "sinema",
  baslik: "Sinema",
  muzik: "sinema",
  plan: icPlan(24, 17, "."),
  karolar: {
    ".": { doku: "sinemaHali" }, D: { duvar: "duvarSinema" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:sinemaKapisi" },
  },
  girisler: { kapi: { kare: [11, 15], yon: "arka" } },
  susler: [{ doku: "tabelaMisir", x: 50, y: 210, derinlik: 2000, orta: true }],
  nesneler: {
    perde: { doku: "perde", x: 192, y: 104, alan: [4, 3, 16, 3], hedefKare: [11, 7], ozel: "perde" },
    misir: {
      doku: "misirTezgahi", x: 50, y: 250, alan: [1, 13, 4, 2], hedefKare: [3, 12],
      yerler: [{ kare: [3, 12], yon: "sol" }],
      eylem: { ad: "Mısır ye", sure: 2500, ikon: "yemek", ses: "yemek", etki: { aclik: 15, mutluluk: 5 } },
    },
    // Koltuk sıraları aşağıda kodla ekleniyor
  },
  sabitNpc: [{ kare: [3, 11], yon: "on", nesne: "misir", laf: "Mısır alır mısınız? 🍿" }],
};
// 3 sıra x 8 koltuk. Her koltuğa oturulabiliyor.
for (let sira = 0; sira < 3; sira++) {
  for (let i = 0; i < 8; i++) {
    const s = 7 + i + (i >= 4 ? 2 : 0) - 1, r = 7 + sira * 2;
    sinema.nesneler[`koltuk${sira}_${i}`] = {
      doku: "koltuk", x: s * 16 + 8, y: r * 16 + 16, alan: null,
      yerler: [{ kare: [s, r], yon: "arka", poz: [s * 16 + 8, r * 16 + 12], derinlik: r * 16 + 20 }],
      eylem: { ad: "Otur", sure: 6000, ikon: "yildiz", etki: { mutluluk: 10 } },
      birlikteHerhangi: "koltuk", birlikte: { sevgi: 8 },
    };
  }
}

export const disci = {
  ad: "disci",
  baslik: "Dişçi",
  muzik: "disci",
  plan: icPlan(22, 15, "."),
  karolar: {
    ".": { doku: "beyazKaro" }, D: { duvar: "duvarDisci" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:disciKapisi" },
  },
  girisler: { kapi: { kare: [10, 13], yon: "arka" } },
  susler: [{ doku: "disPosteri", x: 200, y: 8 }, { doku: "saat", x: 140, y: 14 }],
  nesneler: {
    resepsiyon: { doku: "resepsiyon", x: 64, y: 160, alan: [2, 8, 4, 2], hedefKare: [4, 10], ozel: "isBasvuru", is: "disci" },
    koltuk: { doku: "disciKoltugu", x: 264, y: 112, alan: [14, 5, 3, 2], hedefKare: [15, 7], ozel: "mesai", is: "disci" },
    dolap: { doku: "dolapBeyaz", x: 320, y: 90, alan: [19, 3, 2, 2] },
    bitki: { doku: "bitki", x: 24, y: 80, alan: [1, 3, 1, 2] },
    bekleme1: { doku: "sandalye", x: 120, y: 200, alan: [7, 11, 1, 1] },
    bekleme2: { doku: "sandalye", x: 136, y: 200, alan: [8, 11, 1, 1] },
  },
  sabitNpc: [
    { kare: [3, 7], yon: "on", nesne: "resepsiyon", laf: "İş başvurusu için bana dokun 😊", gorunum: { sayfa: "oyuncu1", sac: "#2a2230", ust: "#4ab3a8", ten: null } },
    { kare: [12, 6], yon: "on", nesne: "koltuk", laf: "Ben Doktor Ayşe. Resepsiyondan başvur, asistanım ol! 🦷", gorunum: { sayfa: "oyuncu2", sac: "#2a2230", ust: "#e8e8e8", ten: "#e0ac7e" } },
  ],
};

// ---------- MARKET (içi) ----------
// Dört tezgah, her birinin yanında satıcısı. Satıcıya ya da tezgaha dokun → o tezgahın ürünleri.
const tezgah = (doku, sol, reyon, urunler) => ({
  doku, x: sol * 16 + 24, y: 7 * 16, alan: [sol, 5, 3, 2], hedefKare: [sol + 1, 7], ozel: "reyon", reyon,
  urunler, // tezgahın üstüne dizilen ikonlar
});
export const market = {
  ad: "market",
  baslik: "Market",
  muzik: "avm",
  plan: icPlan(22, 14, "."),
  karolar: {
    ".": { doku: "marketKaro" }, D: { duvar: "duvarMarket" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:marketKapisi" },
  },
  girisler: { kapi: { kare: [10, 12], yon: "arka" } },
  susler: [{ doku: "kara_tahta", x: 168, y: 80, alan: [10, 4, 1, 1] }, { doku: "tabelaMarketIc", x: 176, y: 24, orta: true }],
  nesneler: {
    manav: tezgah("tezgahYesil", 1, "manav", ["ikon_elma", "ikon_domates", "ikon_karpuz", "ikon_marul", "ikon_portakal", "ikon_havuc"]),
    tatli: tezgah("tezgahPembe", 6, "tatli", ["ikon_cikolata", "ikon_cikolata", "ikon_kruvasan", "ikon_cikolata"]),
    cicek: tezgah("tezgahTuruncu", 13, "cicek", ["ikon_gul", "ikon_lale", "ikon_gul", "ikon_lale"]),
    bebek: tezgah("tezgahMavi", 18, "bebek", ["ikon_biberon", "ikon_bez", "ikon_biberon"]),
    kasa: { doku: "kasaTezgahi", x: 56, y: 192, alan: [2, 10, 3, 2], hedefKare: [3, 12], ozel: "reyon", reyon: "kasa" },
    bitki1: { doku: "bitki", x: 328, y: 192, alan: [20, 11, 1, 1] },
  },
  sabitNpc: [
    { kare: [4, 7], yon: "on", nesne: "manav", laf: "Taze taze meyve sebze! 🍎", gorunum: { sayfa: "oyuncu1", sac: "#4a3226", ust: "#5fb35f", ten: "#e0ac7e" } },
    { kare: [9, 7], yon: "on", nesne: "tatli", laf: "Çikolatalarımız çok taze! 🍫", gorunum: { sayfa: "oyuncu2", sac: "#c98b3a", ust: "#e88fb8", ten: null } },
    { kare: [12, 7], yon: "on", nesne: "cicek", laf: "Sevgiline çiçek mi bakmıştın? 🌹", gorunum: { sayfa: "oyuncu2", sac: "#b0412e", ust: "#ff8f40", ten: null } },
    { kare: [17, 7], yon: "on", nesne: "bebek", laf: "Minikler için her şey burada 👶", gorunum: { sayfa: "oyuncu1", sac: "#2a2230", ust: "#3f7fd9", ten: "#c68a5c" } },
    { kare: [5, 10], yon: "sol", nesne: "kasa", laf: "Hoş geldiniz! Kasadan her şeyi alabilirsiniz 🛒", gorunum: { sayfa: "oyuncu2", sac: "#2a2230", ust: "#e0607e", ten: "#e0ac7e" } },
  ],
  npc: { adet: 3, alanlar: ["."], laflar: ["Domatesler çok güzel bugün 🍅", "Çilek mevsimi geldi mi? 🍓", "Bir şey unuttum ama ne? 🤔", "Akşama ne pişirsem…"] },
};

// ---------- KAFE (içi) ----------
// Barda barista: dokun → kafe menüsü (sipariş, kahve ısmarla, işler).
// Masalarda sandalyeye otur; ikiniz aynı masaya oturursanız sevgi artar.
export const kafe = {
  ad: "kafe",
  baslik: "Kafe",
  muzik: "avm",
  plan: icPlan(18, 12, "."),
  karolar: {
    ".": { doku: "kafeParke" }, D: { duvar: "duvarKafe" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:kafeKapisi" },
  },
  girisler: { kapi: { kare: [8, 10], yon: "arka" } },
  susler: [{ doku: "menuTahtasi", x: 72, y: 6 }, { doku: "tabelaKafeIc", x: 180, y: 24, orta: true }, { doku: "pencere", x: 226, y: 6 }],
  nesneler: {
    bar: { doku: "kafeBar", x: 88, y: 112, alan: [3, 5, 6, 2], hedefKare: [5, 7], ozel: "dukkan", dukkan: "kafe" },
    bitki1: { doku: "bitki", x: 24, y: 160, alan: [1, 9, 1, 1] },
    bitki2: { doku: "bitki", x: 264, y: 80, alan: [16, 4, 1, 1] },
  },
  sabitNpc: [
    { kare: [5, 4], yon: "on", nesne: "bar", laf: "Hoş geldiniz! Ne içersiniz? ☕", gorunum: { sayfa: "oyuncu2", sac: "#4a3226", ust: "#7a4a2e", ten: "#e0ac7e" } },
  ],
  npc: { adet: 2, alanlar: ["."], laflar: ["Buranın latte'si efsane ☕", "Bir dilim kek daha alsam mı? 🍰", "Yağmurda kahve bir başka 🌧️"] },
};
// Üç masa, her birinin iki yanında sandalye
[[11, 6], [14, 6], [12, 9]].forEach(([s, r], m) => {
  kafe.nesneler[`masa${m}`] = { doku: "kafeMasa", x: s * 16 + 8, y: r * 16 + 14, alan: [s, r, 1, 1] };
  [[-1, "sag"], [1, "sol"]].forEach(([d, yon], k) => {
    const ss = s + d;
    kafe.nesneler[`kafeSandalye${m}_${k}`] = {
      doku: "kafeSandalye", x: ss * 16 + 8, y: r * 16 + 14, alan: null, ayna: d > 0,
      yerler: [{ kare: [ss, r], yon, poz: [ss * 16 + 8, r * 16 + 8], derinlik: r * 16 + 16 }],
      eylem: { ad: "Otur, sohbet et", sure: 6000, ikon: "kahve", etki: { mutluluk: 8, enerji: 3 } },
      birlikteHerhangi: `kafeSandalye${m}_`, birlikte: { sevgi: 10 },
    };
  });
});

// ---------- ARABA GALERİSİ (içi) ----------
// Arabalar podyumlarda; arabaya ya da danışmana dokununca satın alma menüsü.
export const galeri = {
  ad: "galeri",
  baslik: "Galeri",
  muzik: "avm",
  plan: icPlan(20, 12, "."),
  karolar: {
    ".": { doku: "galeriZemin" }, D: { duvar: "duvarGaleri" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:galeriKapisi" },
  },
  girisler: { kapi: { kare: [9, 10], yon: "arka" } },
  susler: [{ doku: "tabelaGaleriIc", x: 160, y: 24, orta: true }],
  nesneler: {
    masa: { doku: "galeriMasasi", x: 40, y: 176, alan: [1, 9, 3, 2], hedefKare: [4, 10], ozel: "galeri", ozelGaleri: true },
    bitki1: { doku: "bitki", x: 296, y: 80, alan: [18, 4, 1, 1] },
  },
  sabitNpc: [
    { kare: [2, 8], yon: "on", nesne: "masa", laf: "Hoş geldiniz! Hayalinizdeki araba burada 🚗✨", gorunum: { sayfa: "oyuncu1", sac: "#2a2230", ust: "#2e3a5c", ten: "#e0ac7e" } },
  ],
  npc: { adet: 1, alanlar: ["."], laflar: ["Pembe olan çok tatlı ya 💕", "Yeşil cip kampa gitmek için birebir ⛺", "Fiyatlar biraz tuzlu 😅"] },
};
// Podyumlar ve arabalar: üst sırada 3, alt sırada 2
[["arabaKirmizi", 3, 5, 2400], ["arabaMavi", 9, 5, 2000], ["arabaSari", 15, 5, 2800], ["arabaPembe", 6, 8, 3500], ["arabaYesil", 13, 8, 3200]]
  .forEach(([doku, s, r, fiyat], i) => {
    galeri.susler.push({ doku: "podyum", x: s * 16 + 8, y: r * 16 + 22, alt: true, derinlik: r * 16 - 4 });
    galeri.nesneler[`araba${i}`] = { doku, x: s * 16 + 8, y: r * 16 + 16, alan: [s - 1, r, 3, 1], hedefKare: [s, r + 1], ozel: "galeri", araba: doku, fiyat };
  });

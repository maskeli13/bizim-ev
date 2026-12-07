import { ARABALAR } from "../arabalar.js";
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

// AVM: Sims usulü büyük alışveriş merkezi. Üstte dört dükkan (kıyafet, mobilya, evcil hayvan, kuyumcu),
// ortada çeşmeli koridor, altta yemek katı, atari salonu, hediyelik ve kuaför. İşleri js/avm.js'de.
// Dükkandaki sergi eşyalarına dokununca o dükkanın kasasına yönlendirir.
const AVM_G = 46, AVM_Y = 30;
const AVM_ZEMIN = (s, r) => {
  if (r >= 3 && r <= 9) return s >= 1 && s <= 10 ? "a" : s >= 12 && s <= 21 ? "b" : s >= 23 && s <= 32 ? "c" : s >= 34 && s <= 44 ? "e" : ".";
  if (r >= 18 && r <= 24) return s >= 1 && s <= 12 ? "f" : s >= 13 && s <= 20 ? "g" : s >= 25 && s <= 33 ? "h" : s >= 35 && s <= 44 ? "k" : ".";
  return ".";
};
const avmPlan = icPlan(AVM_G, AVM_Y, ".").map((satir, r) => satir.split("").map((h, s) => (h === "." ? AVM_ZEMIN(s, r) : h)).join(""));
const vitrin = (doku, s, r, w, h, yon, ek = {}) => ({ doku, x: (s + w / 2) * 16, y: (r + h) * 16, alan: [s, r, w, h], yonlendir: yon, ...ek });
const sus = (doku, s, r, ek = {}) => ({ doku, x: s * 16 + 8, y: (r + 1) * 16, alan: [s, r, 1, 1], ...ek });
export const avm = {
  ad: "avm",
  baslik: "AVM",
  muzik: "avm",
  plan: avmPlan,
  karolar: {
    ".": { doku: "mermer" }, a: { doku: (s, r) => `i_zeminBalikSirti${s & 1}` }, b: { doku: "parke" }, c: { doku: (s, r) => `i_zeminTugla${(s & 1) + (r & 1) * 2}` },
    e: { doku: "galeriZemin" }, f: { doku: (s, r) => `i_zeminSariKaro${(s & 1) + (r & 1) * 2}` }, g: { doku: "sporZemin" },
    h: { doku: (s, r) => `i_zeminNaneKaro${(s & 1) + (r & 1) * 2}` }, k: { doku: "kafeParke" },
    D: { duvar: "duvarAvm" }, K: { doku: "kenar", engel: true },
    X: { doku: "esik", kapi: "sehir:avmKapisi" },
  },
  girisler: { kapi: { kare: [22, 28], yon: "arka" } },
  susler: [
    { doku: "tabelaKiyafet", x: 6 * 16, y: 22, derinlik: 2, orta: true },
    { doku: "tabelaMobilya", x: 17 * 16, y: 22, derinlik: 2, orta: true },
    { doku: "tabelaHayvan", x: 28 * 16, y: 22, derinlik: 2, orta: true },
    { doku: "tabelaKuyumcu", x: 39.5 * 16, y: 22, derinlik: 2, orta: true },
    // alt dükkanların asma tabelaları (koridor tarafında)
    { doku: "tabelaYemek", olcek: 2, x: 7 * 16, y: 16 * 16 + 14, orta: true, derinlik: 18 * 16 + 40 },
    { doku: "tabelaAtari", olcek: 2, x: 17 * 16, y: 16 * 16 + 14, orta: true, derinlik: 18 * 16 + 40 },
    { doku: "tabelaHediye", olcek: 2, x: 29.5 * 16, y: 16 * 16 + 14, orta: true, derinlik: 18 * 16 + 40 },
    { doku: "tabelaKuafor", olcek: 2, x: 40 * 16, y: 16 * 16 + 14, orta: true, derinlik: 18 * 16 + 40 },
    { doku: "i_pencereGenis", x: 158, y: 14 }, { doku: "i_pencereGenis", x: 334, y: 14 }, { doku: "i_pencereGenis", x: 690, y: 14 },
    { doku: "i_tablo7", x: 72, y: 30 }, { doku: "i_dunyaHaritasi", x: 232, y: 26 }, { doku: "i_tablo4", x: 412, y: 30 }, { doku: "i_aynaBoy", x: 43 * 16 + 4, y: 34 },
    // mobilya dükkanında sergilenen halılar
    { doku: "i_haliKirmizi", x: 17 * 16, y: 9 * 16 + 8, alt: true, derinlik: -6 },
    { doku: "i_haliCimen", x: 28 * 16, y: 9 * 16 + 4, alt: true, derinlik: -6 },
    { doku: "i_haliBordo", x: 39 * 16 + 8, y: 9 * 16 + 4, alt: true, derinlik: -6 },
    { doku: "i_haliLacivert", x: 17 * 16, y: 22 * 16 + 8, alt: true, derinlik: -6, olcek: 1.5 },
  ],
  nesneler: {
    // Kasalar (dükkanların işi buradan)
    kiyafet: { doku: "kasaKiyafet", x: 4 * 16, y: 5 * 16 + 4, alan: [2, 4, 4, 1], hedefKare: [4, 6], ozel: "dukkan", dukkan: "kiyafet" },
    mobilya: { doku: "kasaMobilya", x: 14 * 16, y: 5 * 16 + 4, alan: [12, 4, 4, 1], hedefKare: [14, 6], ozel: "dukkan", dukkan: "mobilya" },
    hayvan: { doku: "kasaHayvan", x: 25 * 16, y: 5 * 16 + 4, alan: [23, 4, 4, 1], hedefKare: [25, 6], ozel: "dukkan", dukkan: "hayvan" },
    kuyumcu: { doku: "takiVitrini", x: 38.5 * 16, y: 5 * 16 + 4, alan: [37, 4, 3, 1], hedefKare: [38, 6], ozel: "avm", avm: "kuyumcu" },
    // Kıyafet: askılıklar, manken, ayna, dolap
    askilik1: vitrin("askilik", 1, 8, 3, 1, "kiyafet"),
    askilik2: vitrin("askilik2", 5, 8, 3, 1, "kiyafet"),
    manken1: vitrin("mankenElbise", 9, 8, 1, 1, "kiyafet"),
    ayna: vitrin("i_aynaBoy", 9, 3, 1, 1, "kiyafet"),
    dolapK: vitrin("i_dolapMor", 7, 3, 2, 1, "kiyafet"),
    // Mobilya: sergi salonu
    sergiKanepe: vitrin("i_kanepeGri", 16, 6, 3, 1, "mobilya"),
    sergiSehpa: vitrin("i_masaSehpa", 16, 8, 2, 1, "mobilya"),
    sergiLamba: vitrin("i_lambaKrem", 19, 6, 1, 1, "mobilya"),
    sergiDolap: vitrin("i_dolap1", 18, 3, 2, 1, "mobilya"),
    sergiKitaplik: vitrin("i_rafKucuk", 20, 3, 1, 1, "mobilya"),
    sergiAgac: vitrin("i_saksiAgac", 21, 8, 1, 1, "mobilya"),
    sergiKoltuk: vitrin("i_koltukKirmizi", 13, 8, 1, 1, "mobilya"),
    // Evcil hayvan: kafesler, akvaryum, mama
    kafes1: vitrin("hayvanKafesi", 23, 7, 2, 1, "hayvan"),
    kafes2: vitrin("hayvanKafesi2", 26, 7, 2, 1, "hayvan"),
    akvaryumSergi: vitrin("akvaryum", 29, 3, 3, 2, "hayvan", { y: 5 * 16 - 2 }),
    mama1: vitrin("mamaCuvali", 31, 8, 1, 1, "hayvan"),
    mama2: vitrin("i_raf2", 29, 8, 2, 1, "hayvan"),
    // Kuyumcu: vitrinler ve stantlar
    takiSergi: vitrin("takiVitrini", 36, 8, 3, 1, "kuyumcu"),
    takiStand1: vitrin("takiStandi", 34, 8, 1, 1, "kuyumcu"),
    takiStand2: vitrin("takiStandi", 41, 8, 1, 1, "kuyumcu"),
    takiStand3: vitrin("takiStandi", 44, 5, 1, 1, "kuyumcu"),
    kuyumcuBitki: vitrin("i_saksiAgac2", 34, 3, 1, 1, "kuyumcu"),
    kuyumcuKoltuk: vitrin("i_koltukBeyaz", 43, 8, 1, 1, "kuyumcu"),
    // ---- Orta koridor ----
    cesme: { doku: "cesme", x: 23 * 16, y: 15 * 16 - 4, alan: [21, 13, 4, 2], bilgi: "Bir dilek tut 💫", ses: "su" },
    merdiven: { doku: "yuruyenMerdiven", x: 42.5 * 16, y: 15 * 16, alan: [41, 12, 3, 3], bilgi: "Üst kat yapım aşamasında 🚧" },
    bank1: { doku: "bank", x: 17 * 16, y: 14 * 16 - 2, alan: [16, 13, 2, 1] },
    bank2: { doku: "bank", x: 29 * 16, y: 14 * 16 - 2, alan: [28, 13, 2, 1] },
    bank3: { doku: "bank", x: 9 * 16, y: 27 * 16 - 2, alan: [8, 26, 2, 1] },
    bank4: { doku: "bank", x: 37 * 16, y: 27 * 16 - 2, alan: [36, 26, 2, 1] },
    bitki1: sus("i_saksiAgac2", 14, 13), bitki2: sus("i_saksiAgac2", 31, 13),
    bitki3: sus("buyukBitki", 1, 11), bitki4: sus("buyukBitki", 44, 16),
    bitki5: sus("buyukBitki", 1, 27), bitki6: sus("buyukBitki", 44, 27),
    bitki7: sus("i_saksiAgac", 20, 26), bitki8: sus("i_saksiAgac", 25, 26),
    cop1: sus("copKutusu", 12, 16), cop2: sus("copKutusu", 33, 16), cop3: sus("copKutusu", 13, 27),
    pano: { ...sus("bilgiPanosu", 6, 12), bilgi: "🗺️ AVM rehberi: Üstte kıyafet, mobilya, evcil hayvan, kuyumcu · Altta yemek katı, atari salonu, hediyelik, kuaför" },
    balonlar: { ...sus("balonDemeti", 10, 12), bilgi: "Rengarenk balonlar 🎈 Hediyelikte satılıyor" },
    fotoKabini: { doku: "fotoKabini", x: 37 * 16, y: 12 * 16, alan: [36, 11, 2, 1], hedefKare: [36, 12], ozel: "avm", avm: "foto" },
    // ---- Yemek katı ----
    standBurger: { doku: "standBurger", x: 2.5 * 16, y: 20 * 16, alan: [1, 18, 3, 2], hedefKare: [2, 20], ozel: "avm", avm: "stand", stand: "burger" },
    standDurum: { doku: "standDurum", x: 6.5 * 16, y: 20 * 16, alan: [5, 18, 3, 2], hedefKare: [6, 20], ozel: "avm", avm: "stand", stand: "durum" },
    standDondurma: { doku: "standDondurma", x: 10.5 * 16, y: 20 * 16, alan: [9, 18, 3, 2], hedefKare: [10, 20], ozel: "avm", avm: "stand", stand: "dondurma" },
    // ---- Atari salonu ----
    ...Object.fromEntries([13, 15, 17, 19].map((s, i) => [`atari${i}`, {
      doku: `atari${i + 1}`, x: s * 16 + 8, y: 19 * 16 + 2, alan: [s, 18, 1, 1], hedefKare: [s, 19], ozel: "avm", avm: "atari",
      ad: ["Uzay Kaçağı", "Meyve Avı", "Hız Tutkusu", "Kalp Avcısı"][i],
    }])),
    langirt: {
      doku: "langirt", x: 16.5 * 16, y: 22 * 16 - 2, alan: [15, 21, 3, 1],
      yerler: [{ kare: [14, 21], yon: "sag" }, { kare: [18, 21], yon: "sol" }],
      eylem: { ad: "Langırt oynuyorsun ⚽", sure: 7000, ikon: "yildiz", etki: { mutluluk: 14, enerji: -3 } }, birlikte: { sevgi: 10 },
    },
    gise: { doku: "biletGisesi", x: 14.5 * 16, y: 24 * 16 + 14, alan: [13, 24, 3, 1], hedefKare: [16, 24], ozel: "avm", avm: "gise" },
    // ---- Hediyelik ----
    pelus1: vitrin("pelusRafi", 25, 18, 2, 1, "hediyeKasa", { y: 19 * 16 + 2 }),
    pelus2: vitrin("pelusRafi", 28, 18, 2, 1, "hediyeKasa", { y: 19 * 16 + 2 }),
    balonH: vitrin("balonDemeti", 25, 21, 1, 1, "hediyeKasa", { y: 22 * 16 + 4 }),
    hediyeYigin: vitrin("hediyeYigini", 32, 20, 2, 1, "hediyeKasa"),
    hediyeKasa: { doku: "kasaHediye", x: 29 * 16, y: 23 * 16 + 4, alan: [27, 22, 4, 1], hedefKare: [29, 23], ozel: "avm", avm: "hediye" },
    // ---- Kuaför ----
    ...Object.fromEntries([36, 39, 42].flatMap((s, i) => [
      [`kuaforAyna${i}`, { doku: "kuaforAynasi", x: s * 16 + 8, y: 19 * 16 + 2, alan: [s, 18, 1, 1] }],
      [`kuaforKoltuk${i}`, {
        doku: "kuaforKoltugu", x: s * 16 + 8, y: 20 * 16 + 14, alan: null,
        yerler: [{ kare: [s, 20], yon: "arka", poz: [s * 16 + 8, 20 * 16 + 6], derinlik: 20 * 16 + 16 }],
        eylem: { ad: "Kuaför koltuğundasın", sure: 4000, ikon: "yildiz", etki: { mutluluk: 3 }, oyun: "kuafor" },
      }],
    ])),
    kuaforKasa: { doku: "kasaKuafor", x: 41 * 16, y: 23 * 16 + 4, alan: [39, 22, 4, 1], hedefKare: [41, 23], ozel: "avm", avm: "kuaforBilgi" },
  },
  sabitNpc: [
    { kare: [4, 3], yon: "on", nesne: "kiyafet", laf: "Yeni sezon renkler geldi! Kasaya dokun 💕" },
    { kare: [14, 3], yon: "on", nesne: "mobilya", laf: "Her şey depoya gelir, evde 🛠️ ile yerleştirirsin 🛋️" },
    { kare: [25, 3], yon: "on", nesne: "hayvan", laf: "Bir dost sahiplenmeye ne dersin? 🐾" },
    { kare: [38, 3], yon: "on", nesne: "kuyumcu", laf: "Özel biri için mi bakıyorsunuz? 💍", gorunum: { sayfa: "oyuncu2", sac: "#1d1d24", ust: "#1d1d24", ten: "#f0c8a0" } },
    { kare: [29, 21], yon: "on", nesne: "hediyeKasa", laf: "Sevdiğinize küçük bir sürpriz? 🎁" },
    { kare: [41, 21], yon: "on", nesne: "kuaforKasa", laf: "Boş koltuğa oturun, hemen geliyorum ✂️", gorunum: { sayfa: "oyuncu2", sac: "#c83a8a", ust: "#5a3a8a", ten: "#e0ac7e" } },
    { kare: [16, 23], yon: "on", nesne: "gise", laf: "Biletlerini ödüllere çevir! 🎟️", gorunum: { sayfa: "oyuncu1", sac: "#2a2230", ust: "#1d1d3a", ten: "#c68a5c" } },
  ],
  npc: { adet: 12, alanlar: [".", "a", "b", "c", "e", "f", "g", "h", "k"], laflar: ["Bu AVM çok büyük!", "İndirim var mı acaba?", "Sinemaya gidiyoruz 🍿", "Ayakkabı bakıyorum 👟", "Şu kanepe ne güzel 🛋️", "Kedilere bayılıyorum 🐱", "Burger mi dürüm mü? 🤔", "Atari rekorumu kimse geçemez 🕹️", "Saçımı kestirsem mi? ✂️", "Şu yüzüğe bak 💍"] },
};
// Yemek katı masaları (iki yanında sandalye; oturunca çantadan bir şey ye ya da sipariş ver)
[[2, 22], [6, 22], [10, 22]].forEach(([s, r], m) => {
  avm.nesneler[`ykMasa${m}`] = { doku: "kafeMasa", x: s * 16 + 8, y: r * 16 + 14, alan: [s, r, 1, 1], masa: m };
  [[-1, "sag"], [1, "sol"]].forEach(([d, yon], k) => {
    const ss = s + d;
    avm.nesneler[`ykSandalye${m}_${k}`] = {
      doku: "kafeSandalye", x: ss * 16 + 8, y: r * 16 + 14, alan: null, ayna: d > 0,
      yerler: [{ kare: [ss, r], yon, poz: [ss * 16 + 8, r * 16 + 8], derinlik: r * 16 + 16 }],
      eylem: { ad: "Masada oturuyorsun", sure: 6000, ikon: "kalp", etki: { mutluluk: 3, enerji: 3 }, oyun: "yemekKati" },
      birlikteHerhangi: `ykSandalye${m}_`, birlikte: { sevgi: 6 }, masa: m,
    };
  });
});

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
      doku: "misirTezgahi", x: 50, y: 250, alan: [1, 13, 4, 2], hedefKare: [3, 12], ozel: "misirMenu",
    },
    // Koltuk sıraları aşağıda kodla ekleniyor
  },
  sabitNpc: [{ kare: [3, 11], yon: "on", nesne: "misir", laf: "Mısır alır mısınız? 🍿", lafMeslek: { misirci: "Vardiya senin, tezgah emanet 🍿" } }],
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
    { kare: [3, 7], yon: "on", nesne: "resepsiyon", laf: "İş başvurusu için bana dokun 😊", lafMeslek: { disci: "Doktor Ayşe seni bekliyor, koltuğa geç 🦷" }, gorunum: { sayfa: "oyuncu1", sac: "#2a2230", ust: "#4ab3a8", ten: null } },
    { kare: [12, 6], yon: "on", nesne: "koltuk", laf: "Ben Doktor Ayşe. Resepsiyondan başvur, asistanım ol! 🦷", lafMeslek: { disci: "Hoş geldin asistanım! Hasta hazır, hadi başlayalım 🦷" }, gorunum: { sayfa: "oyuncu2", sac: "#2a2230", ust: "#e8e8e8", ten: "#e0ac7e" } },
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
    { kare: [12, 7], yon: "on", nesne: "cicek", laf: "Sevgiline çiçek mi bakmıştın? 🌹", lafMeslek: { cicekci: "Siparişler geldi, buketleri hazırlayalım 💐" }, gorunum: { sayfa: "oyuncu2", sac: "#b0412e", ust: "#ff8f40", ten: null } },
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
    { kare: [5, 4], yon: "on", nesne: "bar", laf: "Hoş geldiniz! Ne içersiniz? ☕", lafMeslek: { barista: "Mesai arkadaşım geldi! Siparişler birikiyor ☕", kurye: "Paket hazır, kapıda bekliyor 🛵" }, gorunum: { sayfa: "oyuncu2", sac: "#4a3226", ust: "#7a4a2e", ten: "#e0ac7e" } },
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
    bitki1: { doku: "bitki", x: 296, y: 176, alan: [18, 10, 1, 1] },
  },
  sabitNpc: [
    { kare: [2, 8], yon: "on", nesne: "masa", laf: "Hoş geldiniz! Hayalinizdeki araba burada 🚗✨", lafMeslek: { galerici: "Hoş geldin! Bugün müşteri çok, masana geç 🚗" }, gorunum: { sayfa: "oyuncu1", sac: "#2a2230", ust: "#2e3a5c", ten: "#e0ac7e" } },
  ],
  npc: { adet: 1, alanlar: ["."], laflar: ["Pembe olan çok tatlı ya 💕", "Yeşil cip kampa gitmek için birebir ⛺", "Fiyatlar biraz tuzlu 😅"] },
};
// Podyumlar ve arabalar: ucuzdan lükse (üst sıra ekonomik, alt sıra lüks)
const GALERI_YERLERI = [[3, 5], [8, 5], [13, 5], [17, 5], [5, 8], [11, 8], [16, 8]];
Object.entries(ARABALAR).forEach(([doku, a], i) => {
  const [s, r] = GALERI_YERLERI[i];
  galeri.susler.push({ doku: "podyum", x: s * 16 + 8, y: r * 16 + 22, alt: true, derinlik: r * 16 - 4 });
  galeri.nesneler[`araba${i}`] = { doku, x: s * 16 + 8, y: r * 16 + 16, alan: [s - 1, r, 3, 1], hedefKare: [s, r + 1], ozel: "galeri", araba: doku, fiyat: a.fiyat };
});

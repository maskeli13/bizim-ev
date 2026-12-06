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
    kiyafet: { doku: "dukkanKiyafet", x: 80, y: 104, alan: [2, 3, 6, 3], hedefKare: [5, 6], bilgi: "Kıyafet dükkanı çok yakında açılıyor 👗" },
    mobilya: { doku: "dukkanMobilya", x: 240, y: 104, alan: [12, 3, 6, 3], hedefKare: [15, 6], bilgi: "Mobilya dükkanı çok yakında açılıyor 🛋️" },
    hayvan: { doku: "dukkanHayvan", x: 400, y: 104, alan: [22, 3, 6, 3], hedefKare: [25, 6], bilgi: "Evcil hayvan dükkanı çok yakında 🐶🐱" },
    merdiven: { doku: "yuruyenMerdiven", x: 448, y: 240, alan: [26, 11, 3, 4], bilgi: "Üst kat yapım aşamasında 🚧" },
    bitki1: { doku: "bitki", x: 120, y: 200, alan: [7, 12, 1, 1] },
    bitki2: { doku: "bitki", x: 360, y: 200, alan: [22, 12, 1, 1] },
    bank1: { doku: "bank", x: 176, y: 196, alan: [10, 12, 2, 1] },
    bank2: { doku: "bank", x: 304, y: 196, alan: [18, 12, 2, 1] },
  },
  sabitNpc: [
    { kare: [5, 7], yon: "on", laf: "Hoş geldiniz! Yeni sezon kıyafetler yolda 💕" },
    { kare: [15, 7], yon: "on", laf: "Evinize yeni mobilya mı lazım? Az kaldı!" },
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
    perde: { doku: "perde", x: 192, y: 92, alan: [5, 3, 14, 2], bilgi: "Çok yakında: bir YouTube linkiyle birlikte film izleme 🎬" },
    misir: {
      doku: "misirTezgahi", x: 50, y: 250, alan: [1, 13, 4, 2], hedefKare: [3, 12],
      yerler: [{ kare: [3, 12], yon: "sol" }],
      eylem: { ad: "Mısır ye", sure: 2500, ikon: "yemek", ses: "yemek", etki: { aclik: 15, mutluluk: 5 } },
    },
    // Koltuk sıraları aşağıda kodla ekleniyor
  },
  sabitNpc: [{ kare: [3, 11], yon: "on", laf: "Mısır alır mısınız? 🍿" }],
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
    resepsiyon: { doku: "resepsiyon", x: 64, y: 160, alan: [2, 8, 4, 2], hedefKare: [4, 10], bilgi: "Dişçide iş başvurusu çok yakında 🦷" },
    koltuk: { doku: "disciKoltugu", x: 264, y: 112, alan: [14, 5, 3, 2], hedefKare: [15, 7], bilgi: "Diş çekme ve tel takma mini oyunu bir sonraki aşamada geliyor 🦷✨" },
    dolap: { doku: "dolapBeyaz", x: 320, y: 90, alan: [19, 3, 2, 2] },
    bitki: { doku: "bitki", x: 24, y: 80, alan: [1, 3, 1, 2] },
    bekleme1: { doku: "sandalye", x: 120, y: 200, alan: [7, 11, 1, 1] },
    bekleme2: { doku: "sandalye", x: 136, y: 200, alan: [8, 11, 1, 1] },
  },
  sabitNpc: [
    { kare: [3, 7], yon: "on", laf: "Randevunuz var mı? 😊", gorunum: { ten: "#f2c79b", sac: { stil: "topuz", renk: "#3b2a20" }, ust: { tip: "kazak", renk: "#4ab3a8" }, alt: { tip: "pantolon", renk: "#2a7a70" }, ayakkabi: "#f4f4f4", aksesuar: null } },
    { kare: [12, 6], yon: "on", laf: "Ben Doktor Ayşe. Yakında burada asistanım olabilirsin!", gorunum: { ten: "#e0ac7e", sac: { stil: "kisa", renk: "#1d1626" }, ust: { tip: "ceket", renk: "#f4f4f4" }, alt: { tip: "pantolon", renk: "#4a6a8a" }, ayakkabi: "#f4f4f4", aksesuar: "gozluk" } },
  ],
};

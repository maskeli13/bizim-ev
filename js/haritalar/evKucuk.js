// ============================================================
//  SATIN ALINAN EVLER — Şehirdeki satılık evlerden birini alınca
//  içine bu harita açılır. Evin tipine göre (stüdyo, küçük, geniş,
//  iki katlı, villa) plan her girişte yeniden kurulur.
//  Eşyalar ve görünüm dekor.js'ten gelir (her evin kendi düzeni).
// ============================================================

export const EvKucuk = { sonEv: "satilik0" }; // en son girilen ev (çıkış kapısı için)

// Hangi ev hangi tipte
export function evTipi(evId) {
  if (evId?.startsWith("villa")) return "villa";
  if (evId?.startsWith("ikikat")) return "ikikat";
  const i = +(evId || "satilik0").replace("satilik", "");
  return i <= 1 ? "studyo" : i <= 4 ? "kucuk" : "genis";
}

// Oda planı üretici: G x Y, üstte 3 sıra duvar, kenarlar K, altta kapı
function oda(G, Y, { mutfak, kapi, merdiven, merdiven2 } = {}) {
  const plan = [];
  for (let r = 0; r < Y; r++) {
    let satir = "";
    for (let s = 0; s < G; s++) {
      const mutfakSutunu = mutfak && s >= mutfak[0] - 1 && s < mutfak[0] + mutfak[2];
      if (r < 3) satir += mutfakSutunu && mutfak[1] === 3 ? "d" : "D";
      else if (merdiven != null && r === 3 && (s === merdiven || s === merdiven + 1)) satir += "X";
      else if (merdiven2 != null && r === 3 && (s === merdiven2 || s === merdiven2 + 1)) satir += "Z";
      else if (r === Y - 1) satir += kapi?.includes(s) ? "Y" : "K";
      else if (s === 0 || s === G - 1) satir += "K";
      else if (mutfak && mutfakSutunu && s >= mutfak[0] && r >= mutfak[1] && r < mutfak[1] + mutfak[3]) satir += "m";
      else satir += ".";
    }
    plan.push(satir);
  }
  return plan;
}

// Pencereler (duvara, x: sol üst köşe)
const pencereler = (...xs) => xs.map((x) => ({ doku: "pencere", x, y: 6, pencere: true }));

export const EV_TIPLERI = {
  studyo: {
    baslik: "Stüdyo dairemiz 🏠",
    kur: () => ({ plan: oda(12, 10, { kapi: [5, 6] }), kapiKare: [5, 8], susler: pencereler(32), haliYeri: [96, 136] }),
    stil: { zemin: "parke", duvar: "i_duvarSomon", pencere: "pencere", lamba: "sicak", hali: "i_haliKucukMavi" },
    yer: [["yatak", 8, 3], ["buzdolabi", 1, 3], ["ocak", 3, 3], ["kanepeKirmizi", 2, 6], ["bitkiKucuk", 10, 7], ["tablo1", 5, 0], ["lambaKrem", 1, 6]],
  },
  kucuk: {
    baslik: "Küçük evimiz 🏡",
    kur: () => ({ plan: oda(18, 12, { kapi: [8, 9] }), kapiKare: [8, 10], susler: pencereler(60, 200), haliYeri: [144, 168] }),
    stil: { zemin: "parke", duvar: "duvarEv", pencere: "pencere", lamba: "sicak", hali: "yok" },
    yer: [["yatak", 13, 3], ["kanepe", 3, 6], ["bitki", 1, 4], ["cicek", 16, 9], ["lamba", 8, 7], ["tablo3", 8, 0], ["buzdolabi", 4, 3]],
  },
  genis: {
    baslik: "Geniş evimiz 🏡",
    kur: () => ({ plan: oda(24, 14, { mutfak: [1, 3, 7, 4], kapi: [11, 12] }), kapiKare: [11, 12], susler: pencereler(150, 290), haliYeri: [192, 184] }),
    stil: { zemin: "i_zeminBalikSirti", duvar: "i_duvarBej", pencere: "i_pencereBeyaz", lamba: "sicak", hali: "i_haliKirmizi" },
    yer: [["buzdolabi", 1, 3], ["ocak", 3, 3], ["tezgah", 4, 3], ["masa", 3, 8], ["yatak", 19, 3], ["dolap1", 17, 3], ["kanepeGri", 10, 8],
      ["tvKucuk", 11, 11], ["kitaplikBeyaz", 12, 3], ["lambaKrem", 9, 8], ["saksiAgac", 22, 10], ["tabloDeniz", 15, 0]],
  },
  ikikat: {
    baslik: "İki katlı evimiz 🏡 (alt kat)",
    kur: () => ({ plan: oda(22, 13, { mutfak: [1, 3, 6, 4], kapi: [10, 11], merdiven: 18 }), kapiKare: [10, 11], merdiven: 18, susler: pencereler(130, 230), haliYeri: [200, 176] }),
    stil: { zemin: "parke", duvar: "i_duvarAhsap", pencere: "i_pencereAhsap", lamba: "sicak", hali: "i_haliCimen" },
    yer: [["buzdolabi", 1, 3], ["ocak", 3, 3], ["tezgah", 4, 3], ["masa", 3, 8], ["kanepeBeyaz", 11, 7], ["tv", 11, 10], ["somine", 8, 3],
      ["lambaAbajur", 14, 7], ["saksiAgac2", 16, 3], ["tablo4", 12, 0]],
  },
  ikikatUst: {
    baslik: "İki katlı evimiz 🏡 (üst kat)",
    kur: () => ({ plan: oda(22, 11, { merdiven: 18 }), merdiven: 18, susler: pencereler(60, 230), haliYeri: [120, 136] }),
    stil: { zemin: "parke", duvar: "i_duvarNane", pencere: "i_pencerePerde", lamba: "pembe", hali: "i_haliMavi" },
    yer: [["yatak", 4, 3], ["komodinMor", 3, 3], ["dolapBuyuk", 9, 3], ["makyajMasasi", 12, 3], ["kanepeKirmizi", 3, 8], ["lambaKirmizi", 1, 8],
      ["bitkiKucuk", 15, 3], ["tabloGunbatimi", 6, 0], ["aynaBoy", 14, 3]],
  },
  villa: {
    baslik: "Villamız 🏝️ (giriş katı)",
    kur: () => ({ plan: oda(30, 16, { mutfak: [1, 3, 8, 5], kapi: [14, 15], merdiven: 25 }), kapiKare: [14, 14], merdiven: 25, susler: pencereler(170, 300), haliYeri: [240, 200] }),
    stil: { zemin: "i_zeminSariKaro", duvar: "i_duvarBej", pencere: "i_pencereGenis", lamba: "sicak", hali: "i_haliUzun" },
    yer: [["buzdolabi", 1, 3], ["ocak", 3, 3], ["tezgah", 4, 3], ["tezgah", 6, 3], ["masaBuyuk", 3, 9], ["sandalye1", 2, 10], ["sandalye2", 6, 10],
      ["kanepeGri", 12, 8], ["kanepeBeyaz", 16, 8], ["tv", 14, 12], ["somine", 14, 3], ["dolapBuyuk", 21, 3],
      ["saksiAgac", 10, 3], ["saksiAgac2", 28, 13], ["lambaMavi", 19, 8], ["piyano", 22, 11], ["tabloGunbatimi", 11, 0], ["tablo3", 18, 0]],
  },
  // Villanın 2. katı: yatak odası (merdivenler: aşağı ve çatı katına)
  villaUst: {
    baslik: "Villamız 🏝️ (2. kat · yatak odası)",
    kur: () => ({ plan: oda(26, 13, { merdiven: 3, merdiven2: 21 }), merdiven: 3, merdiven2: 21, susler: pencereler(110, 250), haliYeri: [200, 150] }),
    stil: { zemin: "parke", duvar: "i_duvarSomon", pencere: "i_pencerePerde", lamba: "pembe", hali: "i_haliBordo" },
    yer: [["yatak", 11, 3], ["komodinMor", 9, 3], ["komodinMor", 15, 3], ["dolapBuyuk", 17, 3], ["makyajMasasi", 6, 3], ["aynaBoy", 1, 6],
      ["kanepeKirmizi", 8, 9], ["tvKucuk", 9, 11], ["lambaKirmizi", 6, 9], ["bitkiKucuk", 23, 10], ["tabloDeniz", 7, 0]],
  },
  // Villanın 3. katı: çatı katı (kitaplık, çalışma köşesi, oyun)
  villaCati: {
    baslik: "Villamız 🏝️ (3. kat · çatı katı)",
    kur: () => ({ plan: oda(22, 12, { merdiven: 3 }), merdiven: 3, susler: pencereler(100, 230), haliYeri: [180, 130] }),
    stil: { zemin: "parke", duvar: "i_duvarNane", pencere: "i_pencereAhsap", lamba: "sicak", hali: "i_haliHasir" },
    yer: [["kitaplikBeyaz", 8, 3], ["kitaplikBeyaz", 11, 3], ["masaMorBuyuk", 15, 7], ["sandalye1", 14, 8], ["koltukBeyaz", 8, 8], ["kure", 18, 3],
      ["konsol", 4, 9], ["akvaryum", 18, 7], ["saksiAgac", 20, 3], ["lambaAbajur", 6, 8], ["tablo7", 15, 0]],
  },
};

function dinamikHarita(ad, tipBul) {
  const def = {
    ad,
    muzik: "ev",
    plan: ["K"],
    karolar: {
      ".": { doku: "parke" },
      m: { doku: "mutfakKaro" },
      D: { duvar: "duvarEv" },
      d: { duvar: "duvarMutfak" },
      K: { doku: "kenar", engel: true },
      // Y: dışarı çıkış (girdiğin evin kapısı)
      Y: { doku: "esik", get kapi() { return `sehir:${EvKucuk.sonEv}Kapisi`; } },
      // X: merdiven (üst kata / alt kata)
      X: { doku: "parke", get kapi() { return ad === "evUst" ? "evKucuk:merdiven" : ad === "evCati" ? "evUst:merdiven2" : "evUst:merdiven"; } },
      // Z: villanın 2. katından çatı katına çıkan ikinci merdiven
      Z: { doku: "parke", kapi: "evCati:merdiven" },
    },
    girisler: {},
    susler: [],
    nesneler: {},
    get baslik() { return EV_TIPLERI[tipBul()].baslik; },
    // dekor.js her girişte çağırır: planı evin tipine göre kurar
    hazirla() {
      const t = EV_TIPLERI[tipBul()];
      const k = t.kur();
      this.plan = k.plan;
      this.susler = k.susler.map((s) => ({ ...s }));
      this.haliYeri = k.haliYeri;
      this.girisler = {};
      if (k.kapiKare) this.girisler.kapi = { kare: k.kapiKare, yon: "arka" };
      if (k.merdiven != null) {
        this.girisler.merdiven = { kare: [k.merdiven, 5], yon: "on" };
        if (!k.kapiKare) this.girisler.kapi = this.girisler.merdiven;
        this.susler.push({ doku: "merdivenAhsap", x: k.merdiven * 16 + 16, y: 5 * 16 + 6, alt: true, derinlik: -4 });
      }
      if (k.merdiven2 != null) {
        this.girisler.merdiven2 = { kare: [k.merdiven2, 5], yon: "on" };
        this.susler.push({ doku: "merdivenAhsap", x: k.merdiven2 * 16 + 16, y: 5 * 16 + 6, alt: true, derinlik: -4 });
      }
      this.nesneler = {};
      return t;
    },
  };
  return def;
}

export const evKucuk = dinamikHarita("evKucuk", () => evTipi(EvKucuk.sonEv));
export const evUst = dinamikHarita("evUst", () => (evTipi(EvKucuk.sonEv) === "villa" ? "villaUst" : "ikikatUst"));
export const evCati = dinamikHarita("evCati", () => "villaCati");

// ============================================================
//  MOBİLYALAR — AVM'deki mobilya dükkanından alınıp eve konan
//  eşyalar. Her birinin evde sabit bir yeri var.
//  Çizimleri aşağıda (kodla). Alınanlar: OrtakDurum.veri.mobilyalar
// ============================================================
import { Durum, paraEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { sekillerdenDoku, kutu } from "./grafik/evCiz.js";
import { KONTUR } from "./grafik/renk.js";
import { aniKaydet } from "./anilar.js";

export const MOBILYALAR = {
  piyano: {
    ad: "Piyano 🎹", fiyat: 900,
    nesne: {
      doku: "piyano", x: 360, y: 190, alan: [21, 10, 3, 2],
      yerler: [{ kare: [22, 12], yon: "arka" }],
      eylem: { ad: "Piyano çal", sure: 5000, ikon: "nota", ses: "nota", etki: { mutluluk: 25 }, oyun: "piyano" },
    },
    kucuk: {
      doku: "piyano", x: 56, y: 78, alan: [2, 3, 3, 2],
      yerler: [{ kare: [3, 5], yon: "arka" }],
      eylem: { ad: "Piyano çal", sure: 5000, ikon: "nota", ses: "nota", etki: { mutluluk: 25 }, oyun: "piyano" },
    },
  },
  akvaryum: {
    ad: "Akvaryum 🐠", fiyat: 600,
    nesne: {
      doku: "akvaryum", x: 408, y: 318, alan: [24, 18, 3, 2],
      yerler: [{ kare: [25, 20], yon: "arka" }],
      eylem: { ad: "Balıkları izle", sure: 4000, ikon: "yildiz", ses: "su", etki: { mutluluk: 15, enerji: 5 }, izle: "akvaryum" },
    },
    kucuk: {
      doku: "akvaryum", x: 184, y: 78, alan: [10, 3, 3, 2],
      yerler: [{ kare: [11, 5], yon: "arka" }],
      eylem: { ad: "Balıkları izle", sure: 4000, ikon: "yildiz", ses: "su", etki: { mutluluk: 15, enerji: 5 }, izle: "akvaryum" },
    },
  },
  konsol: {
    ad: "Oyun konsolu 🎮", fiyat: 750,
    nesne: {
      doku: "konsol", x: 216, y: 304, alan: [13, 18, 1, 1],
      yerler: [
        { kare: [14, 13], yon: "on", poz: [244, 200], derinlik: 215 },
        { kare: [17, 13], yon: "on", poz: [267, 200], derinlik: 215 },
      ],
      eylem: { ad: "Oyun oyna", sure: 5000, ikon: "yildiz", ses: "pop", etki: { mutluluk: 30, enerji: -5 }, oyun: "konsol" },
      birlikte: { sevgi: 15 },
    },
    kucuk: {
      doku: "konsol", x: 72, y: 174, alan: [4, 10, 1, 1],
      yerler: [
        { kare: [3, 8], yon: "on", poz: [68, 120], derinlik: 135 },
        { kare: [6, 8], yon: "on", poz: [91, 120], derinlik: 135 },
      ],
      eylem: { ad: "Oyun oyna", sure: 5000, ikon: "yildiz", ses: "pop", etki: { mutluluk: 30, enerji: -5 }, oyun: "konsol" },
      birlikte: { sevgi: 15 },
    },
  },
  buyukBitki: {
    ad: "Büyük saksı bitkisi 🌿", fiyat: 150,
    nesne: { doku: "buyukBitki", x: 488, y: 320, alan: [30, 19, 1, 1] },
    kucuk: { doku: "buyukBitki", x: 24, y: 174, alan: [1, 10, 1, 1] },
  },
  tablo: {
    ad: "Kalpli tablo 🖼️", fiyat: 200,
    nesne: { doku: "tabloKalp", x: 432, y: 32, alan: null, derinlik: 1 },
    kucuk: { doku: "tabloKalp", x: 252, y: 32, alan: null, derinlik: 1 },
  },
};

// ---------- Çizimler ----------
export function mobilyaDokulari(sahne) {
  const S = (ad, w, h, l) => sekillerdenDoku(sahne, ad, w, h, l);
  const tuslar = [];
  for (let i = 0; i < 11; i++) tuslar.push([5 + i * 4, 20, 3, 6, "#ffffff"]);
  for (const i of [0, 1, 3, 4, 5, 7, 8]) tuslar.push([7 + i * 4, 20, 2, 4, KONTUR]);
  S("piyano", 52, 40, [
    ...kutu(0, 0, 52, 34, "#2a2030"), [3, 3, 46, 2, "#4a3a55"], [4, 8, 44, 8, "#3a2c44"], [20, 9, 12, 5, "#f4e4c8"],
    [3, 18, 46, 10, KONTUR], ...tuslar, [2, 34, 4, 6, KONTUR], [46, 34, 4, 6, KONTUR],
  ]);
  const balik = (x, y, c) => [[x, y, 4, 2, c], [x + 4, y - 1, 2, 4, c]];
  S("akvaryum", 48, 40, [
    ...kutu(0, 0, 48, 26, "#6ec6ff", false), [1, 1, 46, 4, "#bfe8ff"], [1, 20, 46, 5, "#d8c08a"],
    [8, 10, 2, 10, "#3cae5a"], [10, 13, 2, 7, "#3cae5a"], [38, 8, 2, 12, "#3cae5a"], [36, 12, 2, 8, "#2a8e4a"],
    ...balik(16, 10, "#ff8f40"), ...balik(26, 15, "#ffd23f"), ...balik(30, 8, "#ff5f8f"),
    [22, 6, 2, 2, "#ffffff"], [23, 3, 1, 1, "#ffffff"],
    ...kutu(2, 26, 44, 14, "#8a5a3a"), [6, 30, 36, 2, "#6a4028"],
  ]);
  S("konsol", 18, 12, [...kutu(0, 2, 18, 10, "#e8e8f0"), [3, 5, 6, 3, "#3f7fd9"], [11, 5, 4, 3, "#e0607e"], [7, 0, 4, 2, KONTUR]]);
  S("buyukBitki", 20, 40, [
    [9, 2, 2, 22, "#2a6a3a"], [2, 6, 8, 5, "#3cae5a"], [10, 3, 8, 5, "#3cae5a"], [1, 13, 9, 5, "#4cc06a"], [10, 10, 9, 6, "#3cae5a"],
    [3, 19, 7, 4, "#2a8e4a"], [10, 17, 8, 5, "#4cc06a"], [5, 7, 3, 1, "#7ae08a"], [12, 4, 3, 1, "#7ae08a"],
    ...kutu(3, 26, 14, 14, "#e07a50"), [4, 28, 12, 2, "#f09a70"],
  ]);
  S("tabloKalp", 30, 24, [
    ...kutu(0, 0, 30, 24, "#c89a6a"), [3, 3, 24, 18, "#fff0f4"],
    [9, 7, 4, 2, "#e0607e"], [17, 7, 4, 2, "#e0607e"], [8, 9, 14, 3, "#e0607e"], [10, 12, 10, 2, "#e0607e"], [12, 14, 6, 2, "#e0607e"], [14, 16, 2, 1, "#e0607e"],
  ]);
}

// Bir yerdeki (büyük ev ya da satın alınan ev) mobilyalar
export function yerdekiMobilyalar(yer) {
  if (yer === "ev") return OrtakDurum.veri.mobilyalar || [];
  return OrtakDurum.veri.evMobilya?.[yer] || [];
}

// Ev haritasının nesnelerine alınan mobilyaları ekler (ev her açıldığında)
export function mobilyalariYerlestir(def, evId) {
  if (def.ad !== "ev" && def.ad !== "evKucuk") return;
  const kucuk = def.ad === "evKucuk";
  const alinan = yerdekiMobilyalar(kucuk ? evId : "ev");
  for (const [id, m] of Object.entries(MOBILYALAR)) {
    const nesne = kucuk ? m.kucuk : m.nesne;
    if (nesne && alinan.includes(id)) def.nesneler[id] = nesne;
    else delete def.nesneler[id];
  }
}

function mobilyaAl(sahne, id, yer) {
  const m = MOBILYALAR[id];
  if (yerdekiMobilyalar(yer).includes(id)) return UI.bildirim(`${m.ad} zaten orada 🏡`);
  if (Durum.kayit.para < m.fiyat) { efekt("hata"); return UI.bildirim(`Paran yetmiyor 💸 (${m.fiyat} ₺ lazım)`); }
  paraEkle(-m.fiyat);
  if (yer === "ev") OrtakDurum.veri.mobilyalar = [...yerdekiMobilyalar("ev"), id];
  else OrtakDurum.veri.evMobilya = { ...(OrtakDurum.veri.evMobilya || {}), [yer]: [...yerdekiMobilyalar(yer), id] };
  aniKaydet("mobilya", m.ad.replace(/\s*\p{Extended_Pictographic}.*$/u, ""));
  durumKaydet(); Ag.kayitGonder(Durum.kayit); ortakKaydet();
  efekt("tamam");
  sahne.ben.ikonGoster("yildiz");
  UI.bildirim(`${m.ad} ${yer === "ev" ? "eve" : "yeni evinize"} gönderildi 🚚 Gidince göreceksin`);
}

// ---------- AVM mobilya dükkanı ----------
export function mobilyaDukkani(sahne) {
  // Yerler: büyük ev + satın alınan evler
  const yerler = [["ev", "Evimiz 🏠"], ...(OrtakDurum.veri.evler || []).map((e, i) => [e, `${i + 2}. evimiz 🏡`])];
  const secenekler = Object.entries(MOBILYALAR).map(([id, m]) => {
    const uygun = yerler.filter(([y]) => y === "ev" || m.kucuk);
    const eksik = uygun.filter(([y]) => !yerdekiMobilyalar(y).includes(id));
    return {
      yazi: !eksik.length ? `${m.ad} ✓ evde` : `${m.ad} — ${m.fiyat.toLocaleString("tr-TR")} ₺`,
      fn: () => {
        if (!eksik.length) return UI.bildirim(`${m.ad} zaten evinizde 🏡`);
        if (uygun.length === 1) return mobilyaAl(sahne, id, "ev");
        UI.menuAc(`${m.ad} hangi eve gitsin?`, eksik.map(([y, ad]) => ({ yazi: ad, fn: () => mobilyaAl(sahne, id, y) })));
      },
    };
  });
  // İş: kasiyer
  if (Durum.kayit.meslek === "kasiyer") secenekler.unshift({ yazi: "Kasada mesaiye başla 🧾", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "kasiyer" }) });
  else secenekler.push({ yazi: "Kasiyer olarak işe başvur 📝", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "kasiyer" }) });
  UI.menuAc("Mobilya dükkanı 🛋️ Aldıkların eve konur", secenekler);
}

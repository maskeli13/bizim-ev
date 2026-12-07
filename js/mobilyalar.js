// ============================================================
//  MOBİLYA ÇİZİMLERİ — piyano, akvaryum, konsol, bitki, tablo.
//  Katalog, satın alma ve yerleştirme artık dekor.js'te.
// ============================================================
import { sekillerdenDoku, kutu } from "./grafik/evCiz.js";
import { KONTUR } from "./grafik/renk.js";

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

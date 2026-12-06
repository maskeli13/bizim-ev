// ============================================================
//  BİNA İÇLERİ — AVM, sinema ve dişçi çizimleri
// ============================================================
import { KONTUR, tonla } from "./renk.js";
import { sekillerdenDoku, kutu } from "./evCiz.js";
import { yaziDokusu } from "./yazi.js";

export function binaIciDokulari(sahne) {
  const S = (ad, w, h, l) => sekillerdenDoku(sahne, ad, w, h, l);

  // Zeminler
  S("mermer", 16, 16, [[0, 0, 16, 16, "#ecebf2"], [0, 0, 16, 1, "#d6d4e0"], [0, 0, 1, 16, "#d6d4e0"], [4, 5, 5, 1, "#f8f8fc"], [10, 11, 3, 1, "#dcdae6"]]);
  S("sinemaHali", 16, 16, [[0, 0, 16, 16, "#7a1f2e"], [3, 3, 2, 2, "#9a2f3e"], [11, 11, 2, 2, "#9a2f3e"], [11, 3, 1, 1, "#ffd23f"], [3, 11, 1, 1, "#ffd23f"]]);
  S("beyazKaro", 16, 16, [[0, 0, 16, 16, "#f4f8ff"], [0, 0, 16, 1, "#d8e4f0"], [0, 0, 1, 16, "#d8e4f0"]]);

  // Duvarlar (16x48)
  S("duvarAvm", 16, 48, [[0, 0, 16, 48, "#f0e8ff"], [0, 0, 16, 6, "#8a5fd0"], [0, 6, 16, 1, "#a982e8"], [0, 40, 16, 8, "#c8b8e8"], [0, 40, 16, 1, "#ffffff"]]);
  S("duvarSinema", 16, 48, [[0, 0, 16, 48, "#b0303a"], [2, 0, 2, 44, "#8a2030"], [9, 0, 2, 44, "#8a2030"], [0, 44, 16, 4, "#3a1a20"], [0, 0, 16, 3, "#ffd23f"]]);
  S("marketKaro", 16, 16, [[0, 0, 16, 16, "#f6f1e4"], [0, 0, 8, 8, "#e6efe0"], [8, 8, 8, 8, "#e6efe0"], [0, 0, 16, 1, "#dcd6c4"], [0, 0, 1, 16, "#dcd6c4"]]);
  S("duvarMarket", 16, 48, [[0, 0, 16, 48, "#fff8e8"], [0, 0, 16, 5, "#2f8a3a"], [0, 5, 8, 4, "#ffffff"], [8, 5, 8, 4, "#e8453c"], [0, 9, 16, 1, "#c8b890"], [0, 40, 16, 8, "#8fc48a"], [0, 40, 16, 1, "#ffffff"]]);
  if (!sahne.textures.exists("tabelaMarketIc")) { // yeşil tahta tabela
    const t = sahne.textures.createCanvas("tabelaMarketIc", 92, 24), c = t.context;
    c.fillStyle = "#5a3a22"; c.fillRect(0, 0, 92, 24);
    c.fillStyle = "#2f8a3a"; c.fillRect(2, 2, 88, 20);
    c.fillStyle = "#4cae55"; c.fillRect(2, 2, 88, 2);
    c.font = "bold 14px monospace"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "#1d5a20"; c.fillText("MARKET", 47, 14);
    c.fillStyle = "#ffffff"; c.fillText("MARKET", 46, 13);
    t.refresh();
  }
  S("duvarDisci", 16, 48, [[0, 0, 16, 48, "#d8f0f0"], [0, 26, 16, 18, "#4ab3a8"], [0, 26, 16, 1, "#7fd8cc"], [0, 44, 16, 4, "#2a7a70"]]);

  // ---------- AVM ----------
  const dukkan = (ad, renk, esyalar) => S(ad, 96, 72, [
    ...kutu(0, 0, 96, 72, renk), [4, 18, 88, 50, KONTUR], [5, 19, 86, 48, "#d6efff"], [5, 19, 86, 4, "#ffffff"],
    [36, 34, 24, 33, KONTUR], [37, 35, 22, 32, "#bfe3ff"], [47, 35, 1, 32, KONTUR], // kapı
    ...esyalar, [0, 0, 96, 16, tonla(renk, 0.8)], [0, 16, 96, 2, KONTUR],
  ]);
  dukkan("dukkanKiyafet", "#ff9db8", [
    [10, 26, 8, 22, "#e0607e"], [9, 24, 10, 4, "#e0607e"], [22, 26, 8, 22, "#3f7fd9"], [21, 24, 10, 4, "#3f7fd9"],
    [66, 26, 8, 14, "#ffd23f"], [64, 24, 12, 4, "#ffd23f"], [66, 40, 8, 10, "#2e3a59"], [78, 28, 8, 20, "#8a5fd0"], [8, 22, 80, 1, "#8a8a9a"],
  ]);
  dukkan("dukkanMobilya", "#a8d8a8", [
    [8, 46, 24, 12, "#6a8fd8"], [8, 40, 24, 8, "#86a6e8"], [6, 44, 4, 14, "#5577c4"], [30, 44, 4, 14, "#5577c4"],
    [64, 34, 22, 6, "#ffffff"], [64, 40, 22, 18, "#ff8fb1"], [66, 30, 8, 5, "#fff4fa"], [62, 30, 2, 28, "#8b5a3c"],
  ]);
  dukkan("dukkanHayvan", "#ffd23f", [
    [10, 44, 14, 12, "#ff8f40"], [10, 38, 6, 6, "#ff8f40"], [11, 36, 2, 3, "#ff8f40"], [15, 36, 2, 3, "#ff8f40"], [12, 40, 1, 1, KONTUR],
    [66, 44, 16, 12, "#c9a070"], [66, 38, 7, 7, "#c9a070"], [64, 38, 3, 6, "#8a6a40"], [69, 41, 1, 1, KONTUR],
    [26, 30, 10, 8, "#5fb8ff"], [28, 32, 4, 2, "#ff8f40"],
  ]);
  yaziDokusu(sahne, "tabelaKiyafet", "KIYAFET", "#ffffff", "#a0304a");
  yaziDokusu(sahne, "tabelaMobilya", "MOBİLYA", "#ffffff", "#2a6a2a");
  yaziDokusu(sahne, "tabelaHayvan", "EVCİL HAYVAN", "#5a3a00", "#ffffff");
  S("yuruyenMerdiven", 48, 64, [
    ...kutu(0, 0, 48, 64, "#c8c8d4"), [4, 4, 40, 56, "#8a8a9a"],
    ...Array.from({ length: 7 }, (_, i) => [6, 6 + i * 8, 36, 4, "#55556a"]), [0, 0, 4, 64, "#3f7fd9"], [44, 0, 4, 64, "#3f7fd9"],
  ]);

  // ---------- SİNEMA ----------
  S("perde", 256, 112, [
    [0, 0, 256, 112, KONTUR], [16, 6, 224, 98, "#f4f4ff"], [18, 8, 220, 94, "#e0e8ff"],
    [0, 0, 18, 112, "#b0303a"], [238, 0, 18, 112, "#b0303a"], [4, 0, 2, 112, "#8a2030"], [10, 0, 2, 112, "#8a2030"], [244, 0, 2, 112, "#8a2030"], [250, 0, 2, 112, "#8a2030"],
    [0, 0, 256, 6, "#b0303a"], [0, 106, 256, 6, "#3a1a20"],
  ]);
  S("koltuk", 18, 22, [...kutu(1, 0, 16, 14, "#c0303a"), [3, 2, 12, 2, "#e05060"], ...kutu(0, 10, 18, 10, "#a02030"), [2, 19, 3, 3, KONTUR], [13, 19, 3, 3, KONTUR]]);
  S("misirTezgahi", 56, 40, [
    ...kutu(0, 14, 56, 26, "#b0303a"), [2, 20, 52, 3, "#ffd23f"], ...kutu(6, 0, 20, 16, "#d6efff"), [8, 4, 16, 10, "#fff6c0"], [10, 2, 3, 3, "#fff6c0"], [16, 1, 3, 3, "#fff6c0"],
    ...kutu(32, 4, 10, 12, "#e8453c"), [33, 5, 2, 10, "#ffffff"], [37, 5, 2, 10, "#ffffff"], [33, 2, 8, 3, "#fff6c0"],
  ]);
  yaziDokusu(sahne, "tabelaMisir", "MISIR", "#ffd23f", "#3a1a20");

  // ---------- DİŞÇİ ----------
  S("resepsiyon", 64, 34, [...kutu(0, 8, 64, 26, "#ffffff"), [2, 14, 60, 3, "#4ab3a8"], ...kutu(40, 0, 16, 12, "#2b2b35"), [42, 2, 12, 7, "#9ff0e5"], [8, 4, 10, 5, "#f4f4f4"], [10, 2, 6, 3, "#ff9db8"]]);
  S("disciKoltugu", 56, 42, [
    ...kutu(36, 0, 12, 20, "#4ab3a8"), ...kutu(4, 16, 46, 12, "#4ab3a8"), [6, 18, 42, 2, "#7fd8cc"], [24, 28, 8, 10, KONTUR], [14, 37, 28, 5, KONTUR],
    [0, 4, 3, 22, KONTUR], [0, 2, 12, 4, KONTUR], [6, 0, 10, 4, "#ffe680"], // lamba kolu
  ]);
  S("dolapBeyaz", 32, 44, [...kutu(0, 0, 32, 44, "#f4f8ff"), [15, 2, 2, 40, "#c8d8e8"], [11, 18, 2, 6, "#8a9aa8"], [19, 18, 2, 6, "#8a9aa8"], ...kutu(6, 4, 8, 10, "#e8453c", false), [9, 6, 2, 6, "#ffffff"], [7, 8, 6, 2, "#ffffff"]]);
  S("disPosteri", 26, 30, [...kutu(0, 0, 26, 30, "#ffffff", false), [6, 5, 14, 10, "#f4f8ff"], [5, 6, 16, 8, "#ffffff"], [6, 14, 5, 10, "#ffffff"], [15, 14, 5, 10, "#ffffff"], [5, 5, 16, 1, KONTUR], [4, 6, 1, 9, KONTUR], [21, 6, 1, 9, KONTUR], [5, 14, 1, 10, KONTUR], [11, 15, 1, 9, KONTUR], [14, 15, 1, 9, KONTUR], [20, 14, 1, 10, KONTUR], [12, 15, 2, 1, KONTUR], [6, 24, 5, 1, KONTUR], [15, 24, 5, 1, KONTUR]]);
}

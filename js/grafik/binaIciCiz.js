// ============================================================
//  BİNA İÇLERİ — AVM, sinema ve dişçi çizimleri
// ============================================================
import { KONTUR, tonla } from "./renk.js";
import { sekillerdenDoku, kutu } from "./evCiz.js";
import { yaziDokusu } from "./yazi.js";

export function binaIciDokulari(sahne) {
  const S = (ad, w, h, l) => sekillerdenDoku(sahne, ad, w, h, l);

  // Ahşap merdiven (iki katlı evler): yukarıdaki kata açılan karanlık boşluk, basamaklar, korkuluk
  if (!sahne.textures.exists("merdivenAhsap")) {
    const d = sahne.textures.createCanvas("merdivenAhsap", 40, 56), c = d.context;
    const r = (x, y, w, h, renk) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
    r(4, 0, 32, 12, KONTUR); r(6, 2, 28, 10, "#1d1410"); r(6, 2, 28, 2, "#2e2018"); // üst kat boşluğu
    const N = 9;
    for (let i = 0; i < N; i++) {
      const y = 12 + i * 5, ic = Math.round(4 - i * 0.4), x0 = 6 - ic + 0, w = 28 + ic * 2;
      r(x0, y, w, 5, KONTUR);
      r(x0 + 1, y, w - 2, 2, i % 2 ? "#d49a64" : "#c8925e"); // basamak üstü
      r(x0 + 1, y + 2, w - 2, 3, "#8b5a3c"); // basamak yüzü
      r(x0 + 1, y + 2, w - 2, 1, "#6e4630");
    }
    // korkuluklar
    for (const [x, yon] of [[1, 1], [36, -1]]) {
      r(x, 6, 3, 50, KONTUR); r(x + 1, 7, 1, 48, "#7a4a2e");
      for (let y = 10; y < 54; y += 6) r(x + (yon > 0 ? 3 : -2), y, 2, 4, "#6e4630");
      r(x - 1, 4, 5, 3, KONTUR); r(x, 5, 3, 1, "#b07a4e");
    }
    r(0, 54, 40, 2, "#00000030");
    d.refresh();
  }

  // Zeminler
  S("mermer", 16, 16, [[0, 0, 16, 16, "#ecebf2"], [0, 0, 16, 1, "#d6d4e0"], [0, 0, 1, 16, "#d6d4e0"], [4, 5, 5, 1, "#f8f8fc"], [10, 11, 3, 1, "#dcdae6"]]);
  S("sinemaHali", 16, 16, [[0, 0, 16, 16, "#7a1f2e"], [3, 3, 2, 2, "#9a2f3e"], [11, 11, 2, 2, "#9a2f3e"], [11, 3, 1, 1, "#ffd23f"], [3, 11, 1, 1, "#ffd23f"]]);
  S("beyazKaro", 16, 16, [[0, 0, 16, 16, "#f4f8ff"], [0, 0, 16, 1, "#d8e4f0"], [0, 0, 1, 16, "#d8e4f0"]]);

  // Duvarlar (16x48)
  S("duvarAvm", 16, 48, [[0, 0, 16, 48, "#f0e8ff"], [0, 0, 16, 6, "#8a5fd0"], [0, 6, 16, 1, "#a982e8"], [0, 40, 16, 8, "#c8b8e8"], [0, 40, 16, 1, "#ffffff"]]);
  S("duvarSinema", 16, 48, [[0, 0, 16, 48, "#b0303a"], [2, 0, 2, 44, "#8a2030"], [9, 0, 2, 44, "#8a2030"], [0, 44, 16, 4, "#3a1a20"], [0, 0, 16, 3, "#ffd23f"]]);
  S("marketKaro", 16, 16, [[0, 0, 16, 16, "#f6f1e4"], [0, 0, 8, 8, "#e6efe0"], [8, 8, 8, 8, "#e6efe0"], [0, 0, 16, 1, "#dcd6c4"], [0, 0, 1, 16, "#dcd6c4"]]);
  S("duvarMarket", 16, 48, [[0, 0, 16, 48, "#fff8e8"], [0, 0, 16, 5, "#2f8a3a"], [0, 5, 8, 4, "#ffffff"], [8, 5, 8, 4, "#e8453c"], [0, 9, 16, 1, "#c8b890"], [0, 40, 16, 8, "#8fc48a"], [0, 40, 16, 1, "#ffffff"]]);
  tahtaTabela(sahne, "tabelaMarketIc", "MARKET", "#2f8a3a", "#4cae55", "#1d5a20");
  tahtaTabela(sahne, "tabelaKafeIc", "KAFE", "#2a1a10", "#4a2c18", "#000000", "#ffe8c0");
  // Galeri
  S("galeriZemin", 16, 16, [[0, 0, 16, 16, "#d8dce6"], [0, 0, 16, 1, "#bfc4d0"], [0, 0, 1, 16, "#bfc4d0"], [3, 3, 6, 1, "#f4f6fa"], [3, 4, 2, 1, "#f4f6fa"]]);
  S("duvarGaleri", 16, 48, [[0, 0, 16, 48, "#2e3a5c"], [0, 0, 16, 3, "#1d2440"], [0, 18, 16, 2, "#3f7fd9"], [0, 40, 16, 8, "#1d2440"], [0, 40, 16, 1, "#8a9aa8"]]);
  S("podyum", 56, 20, [[2, 0, 52, 20, KONTUR], [3, 1, 50, 14, "#eef0f6"], [3, 1, 50, 2, "#ffffff"], [3, 15, 50, 4, "#8a9aa8"], [6, 4, 44, 1, "#d6dae4"]]);
  S("galeriMasasi", 40, 28, [...kutu(0, 6, 40, 22, "#ffffff"), [1, 12, 38, 2, "#3f7fd9"], ...kutu(24, 0, 12, 9, "#2b2b35"), [26, 2, 8, 5, "#9ad1ff"], [6, 3, 8, 4, "#f4f4f4"]]);
  tahtaTabela(sahne, "tabelaGaleriIc", "GALERİ", "#1d2440", "#3f7fd9", "#000000");
  // Kafe
  S("kafeParke", 16, 16, [[0, 0, 16, 16, "#a8714a"], [0, 0, 16, 1, "#8a5a38"], [0, 8, 16, 1, "#8a5a38"], [7, 1, 1, 7, "#8a5a38"], [12, 9, 1, 7, "#8a5a38"], [2, 3, 3, 1, "#b88258"], [5, 12, 4, 1, "#b88258"]]);
  S("duvarKafe", 16, 48, [[0, 0, 16, 48, "#f4e6d0"], [0, 0, 16, 4, "#5a3a22"], [3, 4, 1, 36, "#ecdcc0"], [11, 4, 1, 36, "#ecdcc0"], [0, 30, 16, 14, "#7a4a2e"], [0, 30, 16, 1, "#9b6440"], [0, 44, 16, 4, "#4a2c18"]]);
  S("kafeBar", 96, 40, [
    ...kutu(0, 10, 96, 30, "#7a4a2e"), [1, 10, 94, 5, "#d8c0a0"], [1, 15, 94, 1, "#5a3a22"], [8, 20, 80, 1, "#9b6440"], [8, 30, 80, 1, "#9b6440"],
    // espresso makinesi
    ...kutu(8, 0, 22, 14, "#c8ccd4"), [11, 3, 16, 3, "#2b2b35"], [13, 9, 3, 3, KONTUR], [22, 9, 3, 3, KONTUR], [12, 2, 2, 1, "#e8453c"],
    // fincanlar ve kek camı
    ...kutu(40, 6, 5, 5, "#ffffff", false), ...kutu(47, 6, 5, 5, "#ffffff", false),
    ...kutu(62, -0, 24, 12, "#dff4ff", false), [65, 6, 6, 4, "#e88fb8"], [73, 6, 6, 4, "#7a4a2e"], [65, 5, 6, 1, "#ffffff"], [73, 5, 6, 1, "#ffd23f"],
  ]);
  S("kafeMasa", 22, 24, [...kutu(0, 0, 22, 10, "#f4e6d0"), [1, 8, 20, 1, "#d8c0a0"], [9, 2, 4, 4, "#ffffff"], [10, 3, 2, 2, "#7a4a2e"], [9, 9, 4, 13, KONTUR], [10, 9, 2, 12, "#5a3a22"], ...kutu(4, 21, 14, 3, "#5a3a22", false)]);
  S("kafeSandalye", 12, 20, [...kutu(1, 0, 10, 10, "#5a3a22"), [3, 2, 6, 6, "#e8453c"], ...kutu(0, 9, 12, 4, "#7a4a2e"), [1, 13, 2, 7, KONTUR], [9, 13, 2, 7, KONTUR]]);
  S("menuTahtasi", 56, 34, [...kutu(0, 0, 56, 34, "#2b3a2f"), [2, 2, 52, 1, "#8b5a3c"], [6, 7, 18, 1, "#ffffff"], [6, 12, 26, 1, "#e0e0e0"], [6, 16, 22, 1, "#e0e0e0"], [6, 20, 28, 1, "#e0e0e0"], [6, 24, 20, 1, "#e0e0e0"], [40, 12, 8, 1, "#ffd23f"], [40, 16, 8, 1, "#ffd23f"], [40, 20, 8, 1, "#ffd23f"], [40, 24, 8, 1, "#ffd23f"], [38, 5, 10, 4, "#ff8fb1"]]);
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
  // Yeni AVM: açık dükkanlar (kasa, askılık, kafes)
  const kasa = (ad, ust, on) => S(ad, 48, 30, [...kutu(0, 10, 48, 20, on), [1, 11, 46, 2, tonla(on, 18)], [0, 6, 48, 6, ust], [0, 6, 48, 1, tonla(ust, 25)],
    ...kutu(28, 0, 14, 9, "#4a4a5a"), [30, 2, 10, 3, "#7ae0a0"], [6, 2, 10, 5, "#ffffff"], [7, 3, 8, 1, "#d0d0e0"]]);
  kasa("kasaKiyafet", "#f0a0b8", "#fbe4ec");
  kasa("kasaMobilya", "#a8714a", "#e8d4b8");
  kasa("kasaHayvan", "#e8b830", "#fff1c0");
  const gomlek = (x, c) => [[x + 2, 4, 1, 3, KONTUR], [x, 7, 6, 3, c], [x - 1, 8, 8, 2, c], [x + 1, 10, 4, 10, c], [x + 1, 10, 4, 1, tonla(c, 25)]];
  S("askilik", 40, 34, [[1, 4, 38, 2, KONTUR], [2, 4, 2, 28, KONTUR], [36, 4, 2, 28, KONTUR], [0, 31, 40, 3, KONTUR],
    ...gomlek(6, "#e05070"), ...gomlek(13, "#5a8ae8"), ...gomlek(20, "#ffd23f"), ...gomlek(27, "#7ac070")]);
  S("askilik2", 40, 34, [[1, 4, 38, 2, KONTUR], [2, 4, 2, 28, KONTUR], [36, 4, 2, 28, KONTUR], [0, 31, 40, 3, KONTUR],
    ...gomlek(6, "#9a60d0"), ...gomlek(13, "#ffffff"), ...gomlek(20, "#ff8f40"), ...gomlek(27, "#3a3a50")]);
  S("mankenElbise", 18, 40, [[8, 0, 2, 4, KONTUR], [5, 3, 8, 5, "#f6d0aa"], [4, 8, 10, 6, "#e05070"], [2, 14, 14, 18, "#e05070"], [2, 14, 14, 2, "#ff7a98"], [8, 32, 2, 6, KONTUR], [3, 38, 12, 2, KONTUR]]);
  S("hayvanKafesi", 32, 30, [...kutu(0, 22, 32, 8, "#c08050"), [0, 0, 32, 3, "#8a8aa0"],
    ...Array.from({ length: 8 }, (_, i) => [1 + i * 4, 3, 1, 19, "#9a9ab0"]), [10, 14, 10, 7, "#ff9a50"], [10, 11, 3, 4, "#ff9a50"], [17, 11, 3, 4, "#ff9a50"], [12, 15, 1, 1, KONTUR], [17, 15, 1, 1, KONTUR]]);
  S("hayvanKafesi2", 32, 30, [...kutu(0, 22, 32, 8, "#c08050"), [0, 0, 32, 3, "#8a8aa0"],
    ...Array.from({ length: 8 }, (_, i) => [1 + i * 4, 3, 1, 19, "#9a9ab0"]), [9, 13, 12, 8, "#c9a070"], [7, 12, 4, 7, "#8a6a40"], [12, 16, 1, 1, KONTUR], [18, 9, 4, 3, "#5fb8ff"]]);
  S("mamaCuvali", 18, 22, [...kutu(0, 2, 18, 20, "#e8c890"), [0, 0, 18, 3, "#c8a060"], [4, 8, 10, 6, "#ff8f40"], [7, 10, 4, 2, "#ffffff"]]);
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

// İç mekan tabelası: ahşap çerçeveli, gerçek yazılı
function tahtaTabela(sahne, ad, metin, zemin, parlak, golge, yazi = "#ffffff") {
  if (sahne.textures.exists(ad)) return;
  const w = metin.length * 10 + 32;
  const t = sahne.textures.createCanvas(ad, w, 24), c = t.context;
  c.fillStyle = "#5a3a22"; c.fillRect(0, 0, w, 24);
  c.fillStyle = zemin; c.fillRect(2, 2, w - 4, 20);
  c.fillStyle = parlak; c.fillRect(2, 2, w - 4, 2);
  c.font = "bold 14px monospace"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = golge; c.fillText(metin, w / 2 + 1, 14);
  c.fillStyle = yazi; c.fillText(metin, w / 2, 13);
  t.refresh();
}

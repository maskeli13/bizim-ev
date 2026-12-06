// ============================================================
//  ŞEHİR ÇİZİMLERİ — çimen, yol, kaldırım, binalar, ağaçlar...
// ============================================================
import { KONTUR, tonla } from "./renk.js";
import { sekillerdenDoku, kutu } from "./evCiz.js";
import { yaziDokusu } from "./yazi.js";

// Canvas'a serbest çizim yapmak için yardımcı
function cizimDokusu(sahne, ad, w, h, fn) {
  if (sahne.textures.exists(ad)) return;
  const doku = sahne.textures.createCanvas(ad, w, h);
  const ctx = doku.context;
  const r = (x, y, gw, gh, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, gw, gh); };
  fn(r, ctx);
  doku.refresh();
}

// Sabit rastgele sayı (her açılışta aynı desen çıksın)
function tohumlu(t) { return () => ((t = (t * 9301 + 49297) % 233280) / 233280); }

// Bina gövdesi: duvar + pencere sıraları + kapı
function binaGovdesi(r, w, h, duvar, ustY, opts = {}) {
  r(0, ustY, w, h - ustY, KONTUR);
  r(1, ustY + 1, w - 2, h - ustY - 2, duvar);
  r(1, ustY + 1, w - 2, 1, tonla(duvar, 1.2));
  r(1, h - 4, w - 2, 3, tonla(duvar, 0.75)); // alt temel
  // pencereler
  const pw = opts.pencereW ?? 12, ph = opts.pencereH ?? 12;
  for (const [px, py] of opts.pencereler ?? []) {
    r(px, py, pw, ph, KONTUR);
    r(px + 1, py + 1, pw - 2, ph - 2, opts.cam ?? "#9ad1ff");
    r(px + 1, py + 1, pw - 2, 2, "#d6efff");
    r(px + Math.floor(pw / 2) - 0, py + 1, 1, ph - 2, KONTUR);
    r(px - 1, py + ph, pw + 2, 2, tonla(duvar, 0.7)); // pervaz
  }
  // kapı (alt orta)
  if (opts.kapi !== false) {
    const kw = opts.kapiW ?? 16, kx = Math.floor(w / 2 - kw / 2), ky = h - (opts.kapiH ?? 22) - 1;
    r(kx - 1, ky - 1, kw + 2, h - ky, KONTUR);
    r(kx, ky, kw, h - ky - 1, opts.kapiRenk ?? "#7a4a2e");
    if (opts.camKapi) { r(kx + 1, ky + 1, kw / 2 - 1, h - ky - 3, "#bfe3ff"); r(kx + kw / 2 + 1, ky + 1, kw / 2 - 2, h - ky - 3, "#bfe3ff"); }
    else { r(kx + 2, ky + 2, kw - 4, 6, tonla(opts.kapiRenk ?? "#7a4a2e", 1.25)); r(kx + kw - 4, ky + 11, 2, 2, "#ffd23f"); }
  }
}

export function sehirDokulari(sahne) {
  const S = (ad, w, h, l) => sekillerdenDoku(sahne, ad, w, h, l);
  const rnd = tohumlu(7);

  // ---------- KAROLAR (16x16) ----------
  // Çimen: koyu tutamlar + açık uçlar (3 çeşit, rastgele dağılıyor)
  for (let i = 0; i < 3; i++) {
    cizimDokusu(sahne, `cim${i}`, 16, 16, (r) => {
      r(0, 0, 16, 16, "#6fb04a");
      for (let k = 0; k < 10; k++) r(Math.floor(rnd() * 16), Math.floor(rnd() * 16), 2, 1, "#79bb52");
      for (let k = 0; k < 2; k++) {
        const x = Math.floor(rnd() * 13), y = 2 + Math.floor(rnd() * 12);
        r(x, y, 1, 2, "#4f8f3a"); r(x + 2, y, 1, 2, "#4f8f3a"); r(x + 1, y + 1, 1, 2, "#4f8f3a"); // "v" tutam
        r(x, y - 1, 1, 1, "#9ad26a"); r(x + 2, y - 1, 1, 1, "#9ad26a");
      }
      if (i === 1) { r(5, 6, 1, 1, "#ffffff"); r(4, 7, 3, 1, "#ffffff"); r(5, 8, 1, 1, "#ffffff"); r(5, 7, 1, 1, "#ffd23f"); }
      if (i === 2) { r(10, 9, 2, 2, "#ff8fb1"); r(3, 3, 2, 2, "#ffd23f"); r(9, 3, 3, 2, "#8a8a7a"); r(9, 3, 2, 1, "#a8a898"); }
    });
  }
  cizimDokusu(sahne, "yol", 16, 16, (r) => {
    r(0, 0, 16, 16, "#5a5866");
    for (let k = 0; k < 8; k++) r(Math.floor(rnd() * 15), Math.floor(rnd() * 15), 1, 1, k % 2 ? "#4c4a58" : "#686676");
  });
  cizimDokusu(sahne, "yolYatayCizgi", 16, 16, (r) => { r(0, 0, 16, 16, "#5a5866"); r(2, 7, 9, 2, "#f0ead8"); r(2, 8, 9, 1, "#d8d0b8"); });
  cizimDokusu(sahne, "yolDikeyCizgi", 16, 16, (r) => { r(0, 0, 16, 16, "#5a5866"); r(7, 2, 2, 9, "#f0ead8"); r(8, 2, 1, 9, "#d8d0b8"); });
  S("yayaGecidiYatay", 16, 16, [[0, 0, 16, 16, "#5a5866"], [0, 1, 16, 3, "#f0ead8"], [0, 7, 16, 3, "#f0ead8"], [0, 13, 16, 3, "#f0ead8"]]);
  S("yayaGecidiDikey", 16, 16, [[0, 0, 16, 16, "#5a5866"], [1, 0, 3, 16, "#f0ead8"], [7, 0, 3, 16, "#f0ead8"], [13, 0, 3, 16, "#f0ead8"]]);
  // Arnavut kaldırımı
  cizimDokusu(sahne, "kaldirim", 16, 16, (r) => {
    r(0, 0, 16, 16, "#a89c8c");
    for (const [x, y, w, h] of [[0, 0, 7, 7], [8, 0, 8, 7], [0, 8, 4, 8], [5, 8, 7, 8], [13, 8, 3, 8]]) {
      r(x, y, w - 1, h - 1, "#d8cdbd"); r(x, y, w - 1, 1, "#e8dfd2"); r(x + w - 2, y, 1, h - 1, "#c0b4a4");
    }
  });
  cizimDokusu(sahne, "patika", 16, 16, (r) => {
    r(0, 0, 16, 16, "#d8b878");
    for (let k = 0; k < 6; k++) { const x = Math.floor(rnd() * 14), y = Math.floor(rnd() * 14); r(x, y, 2, 1, "#c09a5a"); r(x, y + 1, 2, 1, "#e8cc90"); }
    r(3, 4, 1, 1, "#a08050"); r(12, 11, 1, 1, "#a08050");
  });
  S("su", 16, 16, [[0, 0, 16, 16, "#5fb8ff"], [2, 4, 5, 1, "#bfe3ff"], [9, 11, 5, 1, "#bfe3ff"]]);

  // ---------- SÜSLER ----------
  S("agac", 40, 56, [
    [16, 36, 8, 18, KONTUR], [17, 36, 6, 17, "#7a4a2e"], [18, 38, 2, 12, "#9b6440"],
    [6, 2, 28, 36, KONTUR], [2, 10, 36, 22, KONTUR], [4, 6, 32, 28, KONTUR],
    [7, 3, 26, 34, "#3f9f4f"], [3, 11, 34, 20, "#3f9f4f"], [5, 7, 30, 26, "#3f9f4f"],
    [9, 6, 12, 8, "#5fc06a"], [6, 14, 8, 6, "#5fc06a"], [24, 10, 6, 5, "#5fc06a"], [10, 5, 4, 2, "#8ae08a"],
    [22, 26, 10, 6, "#2f7f3f"], [8, 28, 8, 4, "#2f7f3f"], [10, 52, 20, 4, "rgba(0,0,0,0.18)"],
  ]);
  S("cicekAgaci", 40, 56, [
    [16, 36, 8, 18, KONTUR], [17, 36, 6, 17, "#7a4a2e"],
    [6, 2, 28, 36, KONTUR], [2, 10, 36, 22, KONTUR], [7, 3, 26, 34, "#ff9db8"], [3, 11, 34, 20, "#ff9db8"],
    [9, 6, 12, 8, "#ffc4d6"], [24, 10, 6, 5, "#ffc4d6"], [22, 26, 10, 6, "#f07a9e"], [8, 28, 8, 4, "#f07a9e"],
    [12, 12, 2, 2, "#ffffff"], [26, 18, 2, 2, "#ffffff"], [16, 24, 2, 2, "#ffffff"],
  ]);
  S("sokakLambasi", 12, 48, [[3, 0, 6, 8, KONTUR], [4, 1, 4, 6, "#ffe680"], [5, 8, 2, 36, KONTUR], [2, 44, 8, 4, KONTUR], [0, 8, 12, 2, KONTUR]]);
  S("bank", 36, 22, [...kutu(0, 0, 36, 7, "#a8704c"), ...kutu(0, 8, 36, 6, "#c08050"), [2, 14, 3, 8, KONTUR], [31, 14, 3, 8, KONTUR]]);
  S("cop", 14, 20, [...kutu(0, 3, 14, 17, "#4caf50"), ...kutu(0, 0, 14, 5, "#3f8f3f"), [4, 8, 6, 1, "#3f8f3f"], [4, 12, 6, 1, "#3f8f3f"]]);
  S("cicekTarhi", 32, 16, [...kutu(0, 6, 32, 10, "#9b6440"), [2, 2, 4, 5, "#ff6b8b"], [8, 0, 4, 6, "#ffd23f"], [14, 2, 4, 5, "#ff8fb1"], [20, 1, 4, 6, "#8a5fd0"], [26, 2, 4, 5, "#ff6b8b"], [1, 5, 30, 2, "#4caf50"]]);
  cizimDokusu(sahne, "cesme", 64, 48, (r) => {
    r(2, 22, 60, 24, KONTUR); r(3, 23, 58, 22, "#c8c8d4"); r(5, 25, 54, 14, "#5fb8ff"); r(8, 28, 14, 2, "#bfe3ff"); r(36, 33, 14, 2, "#bfe3ff");
    r(28, 8, 8, 20, KONTUR); r(29, 9, 6, 18, "#c8c8d4"); r(22, 4, 20, 6, KONTUR); r(23, 5, 18, 4, "#5fb8ff");
    r(30, 0, 4, 5, "#bfe3ff"); r(24, 10, 2, 8, "#bfe3ff"); r(38, 10, 2, 8, "#bfe3ff");
  });
  for (const [ad, renk] of [["arabaKirmizi", "#e8453c"], ["arabaMavi", "#3f7fd9"], ["arabaSari", "#ffd23f"], ["arabaPembe", "#ff8fb1"], ["arabaYesil", "#3fa86a"]]) {
    S(ad, 40, 26, [
      ...kutu(8, 0, 24, 12, renk), [10, 2, 9, 8, "#bfe3ff"], [21, 2, 9, 8, "#bfe3ff"],
      ...kutu(0, 8, 40, 12, renk), [2, 10, 4, 3, "#ffe680"], [34, 10, 4, 3, "#ff8080"],
      [5, 17, 10, 9, KONTUR], [7, 19, 6, 5, "#8a8a9a"], [25, 17, 10, 9, KONTUR], [27, 19, 6, 5, "#8a8a9a"],
    ]);
  }

  // ---------- BİNALAR ----------
  // Bizim ev: pembe duvarlı, kalpli çatılı ev
  cizimDokusu(sahne, "binaEv", 112, 104, (r) => {
    binaGovdesi(r, 112, 104, "#ffd1dc", 40, { pencereler: [[14, 54], [86, 54]], pencereW: 14, pencereH: 14, kapiRenk: "#b0412e", kapiW: 18, kapiH: 26 });
    // basamaklı çatı
    for (let i = 0; i < 9; i++) { r(6 + i * 4 - 1, 40 - i * 4 - 1, 112 - 12 - i * 8 + 2, 6, KONTUR); r(6 + i * 4, 40 - i * 4, 112 - 12 - i * 8, 4, i % 2 ? "#e8607e" : "#d84f6e"); }
    r(4, 38, 104, 4, KONTUR); r(5, 39, 102, 2, "#c94c68");
    r(78, 6, 10, 20, KONTUR); r(79, 7, 8, 18, "#b0412e"); // baca
    r(50, 14, 4, 2, "#ffd1dc"); r(56, 14, 4, 2, "#ffd1dc"); r(50, 16, 10, 2, "#ffd1dc"); r(52, 18, 6, 2, "#ffd1dc"); r(54, 20, 2, 1, "#ffd1dc");
    r(10, 92, 20, 8, "#4caf50"); r(82, 92, 20, 8, "#4caf50"); r(12, 90, 3, 3, "#ff6b8b"); r(20, 89, 3, 3, "#ffd23f"); r(86, 90, 3, 3, "#ff6b8b"); r(94, 89, 3, 3, "#8a5fd0");
  });
  // AVM: büyük cam cepheli
  cizimDokusu(sahne, "binaAvm", 224, 128, (r) => {
    binaGovdesi(r, 224, 128, "#e8e8f0", 10, { pencereler: [], kapiW: 32, kapiH: 30, camKapi: true, kapiRenk: "#8a9aa8" });
    r(6, 30, 212, 54, KONTUR);
    for (let i = 0; i < 10; i++) { r(7 + i * 21, 31, 20, 52, "#9ad1ff"); r(7 + i * 21, 31, 20, 6, "#d6efff"); r(9 + i * 21, 40, 3, 30, "#bfe3ff"); }
    r(0, 8, 224, 18, KONTUR); r(1, 9, 222, 16, "#8a5fd0"); r(1, 9, 222, 2, "#a982e8");
    r(10, 86, 60, 6, "#ff9db8"); r(154, 86, 60, 6, "#5fb8ff");
    r(20, 92, 30, 28, KONTUR); r(21, 93, 28, 26, "#ffd1dc"); r(25, 98, 8, 14, "#e0607e"); r(36, 100, 8, 12, "#3f7fd9"); // vitrin: kıyafet
    r(174, 92, 30, 28, KONTUR); r(175, 93, 28, 26, "#d6efff"); r(178, 106, 22, 8, "#6a8fd8"); r(178, 100, 4, 8, "#6a8fd8"); // vitrin: kanepe
  });
  // Sinema
  cizimDokusu(sahne, "binaSinema", 144, 128, (r) => {
    binaGovdesi(r, 144, 128, "#3a2b4f", 14, { pencereler: [], kapiW: 28, kapiH: 28, camKapi: true, kapiRenk: "#8a9aa8" });
    r(10, 2, 124, 30, KONTUR); r(11, 3, 122, 28, "#b0303a");
    for (let i = 0; i < 15; i++) { r(14 + i * 8, 5, 3, 3, i % 2 ? "#ffd23f" : "#fff6c0"); r(14 + i * 8, 26, 3, 3, i % 2 ? "#fff6c0" : "#ffd23f"); }
    r(4, 34, 136, 8, KONTUR); r(5, 35, 134, 6, "#ffd23f");
    for (const px of [12, 108]) { r(px, 50, 24, 34, KONTUR); r(px + 1, 51, 22, 32, "#1d1626"); r(px + 3, 54, 18, 14, px < 50 ? "#ff6b8b" : "#5fb8ff"); r(px + 3, 70, 18, 3, "#ffd23f"); r(px + 3, 75, 12, 2, "#ffffff"); }
    r(58, 52, 28, 14, "#ffd23f"); r(60, 54, 24, 10, "#e8453c"); // gişe ışığı
  });
  // Dişçi kliniği
  cizimDokusu(sahne, "binaDisci", 112, 112, (r) => {
    binaGovdesi(r, 112, 112, "#f4f8ff", 24, { pencereler: [[12, 46], [84, 46], [12, 74], [84, 74]], pencereW: 16, pencereH: 14, camKapi: true, kapiW: 22, kapiH: 26, kapiRenk: "#8a9aa8" });
    r(0, 18, 112, 10, KONTUR); r(1, 19, 110, 8, "#4ab3a8");
    // diş tabelası
    r(42, 0, 28, 24, KONTUR); r(43, 1, 26, 22, "#ffffff"); r(47, 4, 18, 10, "#e8f4ff"); r(46, 5, 20, 8, "#ffffff"); r(47, 12, 6, 8, "#ffffff"); r(59, 12, 6, 8, "#ffffff");
    r(46, 4, 20, 1, KONTUR); r(45, 5, 1, 9, KONTUR); r(66, 5, 1, 9, KONTUR); r(46, 13, 1, 8, KONTUR); r(53, 13, 1, 8, KONTUR); r(58, 13, 1, 8, KONTUR); r(65, 13, 1, 8, KONTUR);
    r(47, 20, 6, 1, KONTUR); r(59, 20, 6, 1, KONTUR); r(54, 14, 4, 1, KONTUR); r(49, 6, 3, 2, "#d6efff");
    r(36, 46, 40, 20, KONTUR); r(37, 47, 38, 18, "#ffffff"); r(53, 50, 6, 12, "#e8453c"); r(50, 53, 12, 6, "#e8453c"); // artı işareti
  });
  // Kafe
  cizimDokusu(sahne, "binaKafe", 96, 96, (r) => {
    binaGovdesi(r, 96, 96, "#f0dca8", 26, { pencereler: [[8, 50], [72, 50]], pencereW: 16, pencereH: 18, kapiRenk: "#5a3a2a", kapiW: 18 });
    r(0, 14, 96, 14, KONTUR);
    for (let i = 0; i < 12; i++) r(1 + i * 8, 15, 8, 12, i % 2 ? "#ffffff" : "#e8453c");
    for (let i = 0; i < 12; i++) r(1 + i * 8 + 2, 27, 4, 3, i % 2 ? "#ffffff" : "#e8453c");
    r(10, 2, 76, 12, KONTUR); r(11, 3, 74, 10, "#5a3a2a");
  });
  // Araba galerisi: koyu cephe, kocaman vitrin camı, içeride araba
  cizimDokusu(sahne, "binaGaleri", 160, 96, (r) => {
    binaGovdesi(r, 160, 96, "#2e3a5c", 20, { pencereler: [], camKapi: true, kapiW: 26, kapiH: 30, kapiRenk: "#8a9aa8" });
    r(0, 6, 160, 18, KONTUR); r(1, 7, 158, 16, "#1d2440"); r(1, 7, 158, 2, "#3f7fd9");
    for (const vx of [6, 96]) {
      r(vx, 30, 58, 50, KONTUR); r(vx + 1, 31, 56, 48, "#bfe3ff"); r(vx + 1, 31, 56, 6, "#e6f6ff");
      r(vx + 6, 70, 46, 6, "#8a9aa8"); // podyum
    }
    // vitrindeki arabalar (sol kırmızı, sağ sarı)
    for (const [vx, renk] of [[15, "#e8453c"], [105, "#ffd23f"]]) {
      r(vx + 8, 52, 24, 10, KONTUR); r(vx + 9, 53, 22, 8, renk); r(vx + 11, 54, 8, 6, "#d6efff"); r(vx + 21, 54, 8, 6, "#d6efff");
      r(vx, 60, 40, 11, KONTUR); r(vx + 1, 61, 38, 9, renk); r(vx + 5, 68, 8, 6, KONTUR); r(vx + 27, 68, 8, 6, KONTUR);
    }
    r(20, 24, 4, 6, "#ffd23f"); r(136, 24, 4, 6, "#ffd23f"); // spot ışıklar
  });
  // Market
  cizimDokusu(sahne, "binaMarket", 112, 96, (r) => {
    binaGovdesi(r, 112, 96, "#d8f0d8", 22, { pencereler: [], camKapi: true, kapiW: 24, kapiRenk: "#8a9aa8" });
    r(6, 40, 34, 36, KONTUR); r(7, 41, 32, 34, "#bfe3ff"); r(72, 40, 34, 36, KONTUR); r(73, 41, 32, 34, "#bfe3ff");
    for (let i = 0; i < 4; i++) { r(9 + i * 7, 60, 5, 6, ["#e8453c", "#ffd23f", "#5fb35f", "#ff8f40"][i]); r(76 + i * 7, 60, 5, 6, ["#ff8f40", "#5fb35f", "#e8453c", "#ffd23f"][i]); }
    r(0, 8, 112, 16, KONTUR); r(1, 9, 110, 14, "#4caf50");
  });
  // Apartman (süs)
  for (const [ad, renk] of [["binaApartman1", "#c9b8e8"], ["binaApartman2", "#f0c8a0"], ["binaApartman3", "#a8d8e8"]]) {
    cizimDokusu(sahne, ad, 96, 144, (r) => {
      const p = [];
      for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) p.push([8 + i * 22, 14 + k * 28]);
      binaGovdesi(r, 96, 144, renk, 4, { pencereler: p, pencereW: 14, pencereH: 16, kapiRenk: "#5a4636" });
      r(0, 0, 96, 6, KONTUR); r(1, 1, 94, 4, tonla(renk, 0.7));
    });
  }

  // Küçük evler (satılık) — 80x80
  for (const [ad, duvar, cati] of [["binaKucukEv1", "#bfe3ff", "#3f7fd9"], ["binaKucukEv2", "#fff0b0", "#e8803c"], ["binaKucukEv3", "#d8f0d8", "#4a9a5a"], ["binaKucukEv4", "#f0d8ff", "#8a5fd0"]]) {
    cizimDokusu(sahne, ad, 80, 80, (r) => {
      binaGovdesi(r, 80, 80, duvar, 34, { pencereler: [[8, 46], [58, 46]], pencereW: 14, pencereH: 12, kapiRenk: tonla(cati, 0.7), kapiW: 14, kapiH: 22 });
      for (let i = 0; i < 7; i++) { r(4 + i * 4 - 1, 34 - i * 4 - 1, 72 - i * 8 + 2, 6, KONTUR); r(4 + i * 4, 34 - i * 4, 72 - i * 8, 4, i % 2 ? cati : tonla(cati, 0.85)); }
      r(2, 32, 76, 4, KONTUR); r(3, 33, 74, 2, tonla(cati, 0.7));
    });
  }
  S("satilikTabela", 34, 26, [...kutu(0, 0, 34, 14, "#ffffff", false), [2, 2, 30, 10, "#e8453c"], [15, 14, 4, 12, KONTUR], [16, 14, 2, 12, "#8b5a3c"]]);

  // Tabelalar (piksel yazı tipiyle)
  yaziDokusu(sahne, "tabelaAvm", "AVM", "#ffffff", "#4a2f80", 2);
  yaziDokusu(sahne, "tabelaSinema", "SİNEMA", "#ffffff", "#5a1020", 2);
  yaziDokusu(sahne, "tabelaDisci", "DİŞÇİ", "#ffffff", "#1d5a54");
  yaziDokusu(sahne, "tabelaKafe", "KAFE", "#ffe8c0", "#2a1a10");
  yaziDokusu(sahne, "tabelaMarket", "MARKET", "#ffffff", "#1d5a20");
  yaziDokusu(sahne, "tabelaEv", "BİZİM EV ♥", "#ffffff", "#7a1a30");
  yaziDokusu(sahne, "tabelaSatilik", "SATILIK", "#ffffff", null);
  yaziDokusu(sahne, "tabelaGaleri", "GALERİ", "#ffffff", "#2a3a6a");
  yaziDokusu(sahne, "tabelaBahce", "BAHÇEMİZ", "#ffffff", "#4a7a2a");
}

// ============================================================
//  ARABA ÇİZİMLERİ — yandan görünüş, burnu SOLA bakar
//  (sağa giderken sprite aynalanır). Yuvarlak tekerlek, far, stop.
// ============================================================
import { ARABALAR } from "../arabalar.js";
import { tonla } from "./renk.js";

const K = "#2b2a3d";

// Piksel daire (yuvarlak tekerlek)
function daire(c, cx, cy, r, renk) {
  c.fillStyle = renk;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) c.fillRect(cx + x, cy + y, 1, 1);
}

function tekerlek(c, cx, cy, r, jant = "#b8bcc8") {
  daire(c, cx, cy, r, K);
  daire(c, cx, cy, r - 1, "#3a3a46");
  daire(c, cx, cy, Math.max(1, r - 3), jant);
  c.fillStyle = K; c.fillRect(cx, cy, 1, 1);
}

function dikdortgen(c, x, y, w, h, renk) { c.fillStyle = renk; c.fillRect(x, y, w, h); }

// Gövde: konturlu, üstü açık renkli parlak çizgi
function govde(c, x, y, w, h, renk) {
  dikdortgen(c, x, y, w, h, K);
  dikdortgen(c, x + 1, y + 1, w - 2, h - 2, renk);
  dikdortgen(c, x + 1, y + 1, w - 2, 1, tonla(renk, 1.3));
  dikdortgen(c, x + 1, y + h - 3, w - 2, 2, tonla(renk, 0.75));
}

function cam(c, x, y, w, h) {
  dikdortgen(c, x, y, w, h, K);
  dikdortgen(c, x + 1, y + 1, w - 2, h - 1, "#9ad1ff");
  dikdortgen(c, x + 2, y + 1, 2, h - 2, "#d6efff");
}

const CIZIMLER = {
  hatchback: (c, r) => { // küçük, yuvarlak, ucuz
    govde(c, 6, 3, 22, 11, r); cam(c, 9, 5, 7, 6); cam(c, 18, 5, 7, 6);
    govde(c, 1, 10, 34, 10, r);
    dikdortgen(c, 1, 12, 3, 3, "#fff6a0"); dikdortgen(c, 32, 12, 2, 3, "#ff5050"); // far, stop
    dikdortgen(c, 14, 14, 3, 1, K);
    tekerlek(c, 8, 20, 4); tekerlek(c, 28, 20, 4);
    return [36, 25];
  },
  sedan: (c, r) => {
    govde(c, 9, 2, 22, 10, r); cam(c, 11, 4, 9, 6); cam(c, 21, 4, 8, 6);
    govde(c, 0, 9, 40, 10, r);
    dikdortgen(c, 0, 11, 3, 3, "#fff6a0"); dikdortgen(c, 38, 11, 2, 3, "#ff5050");
    dikdortgen(c, 20, 13, 3, 1, K); dikdortgen(c, 19, 10, 1, 7, tonla(r, 0.8));
    tekerlek(c, 8, 19, 5); tekerlek(c, 32, 19, 5);
    return [40, 25];
  },
  cip: (c, r) => { // yüksek, kare, yedek lastik
    govde(c, 6, 0, 30, 12, r); cam(c, 9, 2, 10, 7); cam(c, 21, 2, 12, 7);
    govde(c, 1, 10, 40, 12, r);
    dikdortgen(c, 6, -0, 30, 1, K); dikdortgen(c, 8, 0, 26, 1, "#8a6a4a"); // tavan bagajı
    dikdortgen(c, 1, 13, 3, 3, "#fff6a0"); dikdortgen(c, 39, 13, 2, 3, "#ff5050");
    tekerlek(c, 42, 15, 4, "#8a8a9a"); // yedek lastik arkada
    tekerlek(c, 9, 22, 6, "#8a8a9a"); tekerlek(c, 33, 22, 6, "#8a8a9a");
    return [47, 29];
  },
  kabrio: (c, r) => { // üstü açık, alçak
    dikdortgen(c, 11, 4, 2, 7, K); dikdortgen(c, 12, 5, 1, 6, "#9ad1ff"); // ön cam
    dikdortgen(c, 16, 7, 14, 4, "#f4e6d0"); dikdortgen(c, 16, 6, 14, 1, K); // koltuklar
    govde(c, 0, 10, 42, 9, r);
    dikdortgen(c, 0, 12, 3, 2, "#fff6a0"); dikdortgen(c, 40, 12, 2, 2, "#ff5050");
    dikdortgen(c, 5, 16, 32, 1, tonla(r, 0.7));
    tekerlek(c, 9, 19, 5, "#e8e8f0"); tekerlek(c, 33, 19, 5, "#e8e8f0");
    return [42, 25];
  },
  luks: (c, r) => { // uzun, krom detaylı
    govde(c, 11, 2, 26, 10, r); cam(c, 13, 4, 10, 6); cam(c, 24, 4, 11, 6);
    govde(c, 0, 9, 48, 10, r);
    dikdortgen(c, 1, 15, 46, 1, "#f4f4ff"); // krom şerit
    dikdortgen(c, 0, 11, 4, 3, "#fff6a0"); dikdortgen(c, 46, 11, 2, 3, "#ff5050");
    dikdortgen(c, 2, 10, 3, 1, "#ffffff");
    tekerlek(c, 10, 19, 5, "#f4f4ff"); tekerlek(c, 38, 19, 5, "#f4f4ff");
    return [48, 25];
  },
  spor: (c, r) => { // çok alçak, kama burun, rüzgarlık
    c.fillStyle = K;
    for (let i = 0; i < 10; i++) c.fillRect(14 + i, 7 - Math.floor(i / 3), 18 - i, 1); // eğik tavan
    cam(c, 17, 5, 12, 5);
    govde(c, 0, 10, 46, 8, r);
    dikdortgen(c, 40, 6, 2, 5, K); dikdortgen(c, 38, 5, 8, 2, K); dikdortgen(c, 39, 5, 6, 1, tonla(r, 1.6)); // rüzgarlık
    dikdortgen(c, 0, 12, 5, 2, "#fff6a0"); dikdortgen(c, 44, 12, 2, 2, "#ff3030");
    dikdortgen(c, 6, 15, 34, 1, "#e8453c"); // kırmızı şerit
    tekerlek(c, 9, 18, 5, "#ffd23f"); tekerlek(c, 36, 18, 5, "#ffd23f");
    return [46, 24];
  },
};

// Önden ve arkadan görünüş (yukarı/aşağı giderken). tip başına genişlik ve kabin
const ON_ARKA = {
  hatchback: { w: 24, kabin: 10, jant: "#b8bcc8" }, sedan: { w: 26, kabin: 9, jant: "#b8bcc8" }, cip: { w: 30, kabin: 12, jant: "#8a8a9a", yedek: true },
  kabrio: { w: 26, kabin: 0, jant: "#e8e8f0" }, luks: { w: 28, kabin: 9, jant: "#f4f4ff" }, spor: { w: 28, kabin: 6, jant: "#ffd23f", ruzgarlik: true },
};
function onArkaCiz(c, a, arka) {
  const o = ON_ARKA[a.tip], r = a.renk, w = o.w;
  const ust = 12 - o.kabin + (o.kabin ? 0 : 6);
  // tekerlekler (yandan görünen kalın lastik)
  dikdortgen(c, 0, 17, 5, 8, K); dikdortgen(c, 1, 18, 3, 6, "#3a3a46");
  dikdortgen(c, w - 5, 17, 5, 8, K); dikdortgen(c, w - 4, 18, 3, 6, "#3a3a46");
  if (o.kabin) { govde(c, 3, ust, w - 6, o.kabin + 3, r); cam(c, 5, ust + 2, w - 10, o.kabin - 2); }
  else { dikdortgen(c, 4, 9, w - 8, 3, K); dikdortgen(c, 5, 10, w - 10, 1, "#9ad1ff"); dikdortgen(c, 6, 12, w - 12, 2, "#f4e6d0"); }
  govde(c, 1, 12, w - 2, 11, r);
  if (!arka) {
    dikdortgen(c, 3, 15, 5, 3, K); dikdortgen(c, 4, 16, 3, 1, "#fff6a0");
    dikdortgen(c, w - 8, 15, 5, 3, K); dikdortgen(c, w - 7, 16, 3, 1, "#fff6a0");
    dikdortgen(c, Math.floor(w / 2) - 4, 16, 8, 3, K); dikdortgen(c, Math.floor(w / 2) - 3, 17, 6, 1, "#8a8a9a");
  } else {
    dikdortgen(c, 3, 15, 4, 2, "#ff5050"); dikdortgen(c, w - 7, 15, 4, 2, "#ff5050");
    dikdortgen(c, Math.floor(w / 2) - 3, 17, 6, 3, K); dikdortgen(c, Math.floor(w / 2) - 2, 18, 4, 1, "#ffffff");
    dikdortgen(c, 5, 21, 2, 2, "#5a5a66"); // egzoz
    if (o.ruzgarlik) { dikdortgen(c, 1, 9, w - 2, 2, K); dikdortgen(c, 2, 9, w - 4, 1, tonla(r, 1.4)); }
    if (o.yedek) { daire(c, Math.floor(w / 2), 14, 4, K); daire(c, Math.floor(w / 2), 14, 3, "#3a3a46"); }
  }
  dikdortgen(c, 1, 22, w - 2, 1, tonla(r, 0.6));
  return [w, 25];
}

export function arabaDokulari(sahne) {
  for (const [ad, a] of Object.entries(ARABALAR)) {
    if (sahne.textures.exists(ad)) sahne.textures.remove(ad);
    // Önce geçici tuvalde çiz, ölçüye göre kırp
    const gec = document.createElement("canvas");
    gec.width = 56; gec.height = 34;
    const c = gec.getContext("2d");
    c.translate(2, 3);
    const [w, h] = CIZIMLER[a.tip](c, a.renk);
    const doku = sahne.textures.createCanvas(ad, w + 4, h + 4);
    doku.context.drawImage(gec, 0, 0);
    doku.refresh();
    for (const arka of [false, true]) {
      const ad2 = `${ad}_${arka ? "arka" : "on"}`;
      if (sahne.textures.exists(ad2)) sahne.textures.remove(ad2);
      const g2 = document.createElement("canvas"); g2.width = 40; g2.height = 34;
      const c2 = g2.getContext("2d"); c2.translate(2, 3);
      const [w2, h2] = onArkaCiz(c2, a, arka);
      const d2 = sahne.textures.createCanvas(ad2, w2 + 4, h2 + 4);
      d2.context.drawImage(g2, 0, 0); d2.refresh();
    }
  }
}

// Far ışığı dokusu (gece arabanın önünde)
export function farDokusu(sahne) {
  if (sahne.textures.exists("farIsigi")) return;
  const w = 70, h = 30;
  const d = sahne.textures.createCanvas("farIsigi", w, h), c = d.context;
  const g = c.createLinearGradient(w, 0, 0, 0);
  g.addColorStop(0, "rgba(255,245,190,0.7)");
  g.addColorStop(1, "rgba(255,245,190,0)");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(w, h / 2 - 2); c.lineTo(0, 0); c.lineTo(0, h); c.lineTo(w, h / 2 + 2); c.closePath(); c.fill();
  d.refresh();
}

// ============================================================
//  İKONLAR — karakterlerin kafasının üstünde çıkan baloncuklar
//  Harita: her satır bir piksel sırası, her harf bir renk.
// ============================================================
import { KONTUR } from "./renk.js";

export function haritadanDoku(sahne, anahtar, harita, renkler) {
  if (sahne.textures.exists(anahtar)) return;
  const w = Math.max(...harita.map((s) => s.length));
  const doku = sahne.textures.createCanvas(anahtar, w, harita.length);
  const ctx = doku.context;
  harita.forEach((satir, y) => [...satir].forEach((h, x) => {
    if (!renkler[h]) return;
    ctx.fillStyle = renkler[h];
    ctx.fillRect(x, y, 1, 1);
  }));
  doku.refresh();
}

const IKONLAR = {
  kalp: { h: [".OO.OO.", "OKKOKKO", "OKkKKKO", "OKKKKKO", ".OKKKO.", "..OKO..", "...O..."], r: { O: KONTUR, K: "#ff4d6d", k: "#ffd1dc" } },
  nota: { h: ["..OOOO", "..OYYO", "..O..O", "..O..O", "OOO.OO", "OYO.OY", "OO..OO"], r: { O: KONTUR, Y: "#ffd23f" } },
  zzz: { h: ["OOOO...", "..O....", ".O.....", "OOOO...", "...OOO.", "....O..", "...OOO."], r: { O: "#9ad1ff" } },
  yemek: { h: ["..OOO..", ".OKKKO.", "OKkKKKO", "OKKKKKO", ".OKKKO.", "..OGO..", "...O..."], r: { O: KONTUR, K: "#e8453c", k: "#ffb3a8", G: "#4caf50" } },
  cicek: { h: [".O.O.", "OKOKO", ".OYO.", "OKOKO", ".OGO.", "..G..", ".GGG."], r: { O: KONTUR, K: "#ff8fb1", Y: "#ffd23f", G: "#4caf50" } },
  yildiz: { h: ["...O...", "..OYO..", "OOOYOOO", ".OYYYO.", "..OYO..", ".OY.YO.", ".O...O."], r: { O: KONTUR, Y: "#ffd23f" } },
  kahve: { h: [".W.W..", "..W...", "OOOOO.", "OCCCOO", "OCCCO.O", "OCCCOO", ".OOO.."], r: { O: KONTUR, C: "#7a4a2e", W: "#ffffff" } },
  kitap: { h: ["OOO.OOO", "OWWOWWO", "OWWOWWO", "OWWOWWO", "OOOOOOO"], r: { O: KONTUR, W: "#ffffff" } },
  para: { h: [".OOO.", "OYYYO", "OYOYO", "OYYYO", ".OOO."], r: { O: "#a07000", Y: "#ffd23f" } },
  cikolata: { h: ["OOOOOOO", "OCcCcCO", "OCCCCCO", "OCcCcCO", "OCCCCCO", "OOOOOOO"], r: { O: "#3a1f14", C: "#7a4a2e", c: "#a0683e" } },
  gul: { h: [".OOO.", "OKkKO", "OKKkO", ".OKO.", "..G..", ".GG..", "..G.."], r: { O: "#7a1020", K: "#e8203c", k: "#ff7a8a", G: "#3f9a3f" } },
  lale: { h: ["O.O.O", "OYOYO", "OYYYO", ".OYO.", "..G..", ".GG..", "..G.."], r: { O: "#a04000", Y: "#ffb020", G: "#3f9a3f" } },
  biberon: { h: ["..O..", ".OWO.", "OOOOO", "OBBBO", "OWWWO", "OWWWO", "OWWWO", ".OOO."], r: { O: KONTUR, W: "#ffffff", B: "#7fc4ff" } },
  bez: { h: ["OOOOOOO", "OWWWWWO", "OWBWBWO", ".OWWWO.", "..OOO.."], r: { O: KONTUR, W: "#ffffff", B: "#9ad1ff" } },
  balik: { h: ["..OOO..O", ".OBBBOOO", "OWBBBBBO", "OBBBBOOO", ".OOOO..O"], r: { O: "#1d3a5a", B: "#6ab8e0", W: "#ffffff" } },
  olta: { h: ["......O", ".....O.", "....O..", "...O..W", "..O...W", ".O....W", "O.....J"], r: { O: "#8a5a2a", W: "#ffffff", J: "#e0304a" } },
  soru: { h: [".OOO.", "O...O", "...O.", "..O..", ".....", "..O.."], r: { O: "#ffffff" } },
};

export function ikonDokulari(sahne) {
  for (const [ad, { h, r }] of Object.entries(IKONLAR)) haritadanDoku(sahne, `ikon_${ad}`, h, r);
}

// ============================================================
//  İKONLAR — karakterlerin kafasının üstünde çıkan baloncuklar
//  Harita: her satır bir piksel sırası, her harf bir renk.
// ============================================================
import { KONTUR } from "./karakterCiz.js";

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
  soru: { h: [".OOO.", "O...O", "...O.", "..O..", ".....", "..O.."], r: { O: "#ffffff" } },
};

export function ikonDokulari(sahne) {
  for (const [ad, { h, r }] of Object.entries(IKONLAR)) haritadanDoku(sahne, `ikon_${ad}`, h, r);
}

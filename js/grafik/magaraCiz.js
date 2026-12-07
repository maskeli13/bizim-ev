import { yaziDokusu } from "./yazi.js";

// ============================================================
//  MAĞARA ÇİZİMLERİ — zemin, duvar, merdiven, canavarlar, giriş
//  Hepsi kodla (piksel piksel) çiziliyor.
// ============================================================

function tuval(sahne, ad, w, h, ciz) {
  if (sahne.textures.exists(ad)) return null;
  const d = sahne.textures.createCanvas(ad, w, h);
  const c = d.context;
  const p = (x, y, ww, hh, r) => { c.fillStyle = r; c.fillRect(x, y, ww, hh); };
  ciz(p, c);
  d.refresh();
  return d;
}

// Piksel haritasından çizim: satırlar, harf → renk
function harita(p, ox, oy, satirlar, renk) {
  satirlar.forEach((satir, y) => [...satir].forEach((h, x) => { if (renk[h]) p(ox + x, oy + y, 1, 1, renk[h]); }));
}

const CANAVARLAR = {
  sumuk: { r: { O: "#1d3a1d", G: "#5fd068", g: "#3fa04a", W: "#ffffff", K: "#1d1626" }, kareler: [
    ["................", "................", "................", "................", "................", "......OOOO......", "....OOGGGGOO....", "...OGGGGGGGGO...", "..OGGWKGGWKGGO..", "..OGGWKGGWKGGO..", ".OGGGGGGGGGGGGO.", ".OGgGGGGGGGGgGO.", ".OGggGGGGGGggGO.", "..OOggggggggOO..", "....OOOOOOOO....", "................"],
    ["................", "................", "................", "................", "................", "................", "................", ".....OOOOOO.....", "...OOGGGGGGOO...", "..OGGWKGGWKGGO..", ".OGGGWKGGWKGGGO.", "OGGGGGGGGGGGGGGO", "OGgGGGGGGGGGGgGO", ".OggggggggggggO.", "..OOOOOOOOOOOO..", "................"]] },
  yarasa: { r: { O: "#1d1626", P: "#7a4aa0", p: "#5a3080", R: "#ff4a6a" }, kareler: [
    ["................", "................", "................", "O..............O", "OO....O..O....OO", "OPO...OOOO...OPO", "OPPO.OPPPPO.OPPO", "OPPPOPRPPRPOPPPO", ".OPPPPPPPPPPPPO.", "..OOPPPPPPPPOO..", "....OpPPPPpO....", ".....OO..OO.....", "................", "................", "................", "................"],
    ["................", "................", "................", "................", "................", "......O..O......", ".....OPPPPO.....", "....OPRPPRPO....", "...OPPPPPPPPO...", "..OPPPPPPPPPPO..", ".OPPOpPPPPpOPPO.", "OPPO.OO..OO.OPPO", "OPO..........OPO", "OO............OO", "O..............O", "................"]] },
  iskelet: { r: { O: "#2b2a3d", W: "#f0ece0", w: "#c8c0b0", K: "#1d1626", R: "#ff4a4a" }, kareler: [
    ["......OOOO......", ".....OWWWWO.....", "....OWWWWWWO....", "....OWRKWRKO....", "....OWWWWWWO....", ".....OWKKWO.....", "......OWWO......", "....OOWWWWOO....", "...OW.OwwO.WO...", "...OW.OWWO.WO...", "...OW.OwwO.WO...", "......OWWO......", ".....OW..WO.....", ".....OW..WO.....", ".....OW..WO.....", "....OOO..OOO...."],
    ["......OOOO......", ".....OWWWWO.....", "....OWWWWWWO....", "....OWRKWRKO....", "....OWWWWWWO....", ".....OWKKWO.....", "......OWWO......", "....OOWWWWOO....", "..OW..OwwO..WO..", "..OW..OWWO..WO..", "......OwwO......", "......OWWO......", "....OW....WO....", "....OW....WO....", "...OW......WO...", "...OO......OO..."]] },
  golem: { r: { O: "#1d1626", S: "#8a8a9a", s: "#5a5a6a", L: "#b0b0c0", Y: "#ffd23f" }, kareler: [
    ["................", ".....OOOOOO.....", "....OSSLSSSO....", "....OSYSSYSO....", "....OSSSSSSO....", "..OOOsSSSSsOOO..", ".OSSOSSLSSSOSSO.", ".OSLOSSSSSSOSLO.", ".OSSOsSSSSsOSSO.", ".OOOOSSSSSSOOOO.", "....OSSssSSO....", "....OSSOOSSO....", "....OSSO.OSSO...", "...OSSO...OSSO..", "...OOOO...OOOO..", "................"],
    ["................", ".....OOOOOO.....", "....OSSLSSSO....", "....OSYSSYSO....", "....OSSSSSSO....", "..OOOsSSSSsOOO..", ".OSSOSSLSSSOSSO.", ".OSLOSSSSSSOSLO.", ".OSSOsSSSSsOSSO.", ".OOOOSSSSSSOOOO.", "....OSSssSSO....", "....OSSOOSSO....", "...OSSO..OSSO...", "..OSSO....OSSO..", "..OOOO....OOOO..", "................"]] },
  golge: { r: { O: "#1d1626", D: "#4a2a6a", d: "#2a1a4a", E: "#7affea" }, kareler: [
    ["................", ".....OOOOOO.....", "....ODDDDDDO....", "...ODDDDDDDDO...", "...ODEEDDEEDO...", "...ODEEDDEEDO...", "...ODDDDDDDDO...", "...ODDDddDDDO...", "...ODDDDDDDDO...", "...ODDDDDDDDO...", "...ODdDDDDdDO...", "...ODDdDDdDDO...", "...ODDDDDDDDO...", "...OdOdOOdOdO...", "....O.O..O.O....", "................"],
    ["................", "................", ".....OOOOOO.....", "....ODDDDDDO....", "...ODDDDDDDDO...", "...ODEEDDEEDO...", "...ODEEDDEEDO...", "...ODDDDDDDDO...", "...ODDDddDDDO...", "...ODDDDDDDDO...", "...ODdDDDDdDO...", "...ODDdDDdDDO...", "...ODDDDDDDDO...", "...ODDDDDDDDO...", "...OOdOddOdOO...", "....O.O..O.O...."]] },
};

export function magaraDokulari(sahne) {
  if (!sahne.textures.exists("tabelaMagara")) yaziDokusu(sahne, "tabelaMagara", "MAĞARA", "#ffe08a", "#2a1a10");
  if (!sahne.textures.exists("tabelaDemirci")) yaziDokusu(sahne, "tabelaDemirci", "DEMİRCİ", "#ffffff", "#5a2a1a");
  // Zemin (3 çeşit)
  for (let i = 0; i < 3; i++) tuval(sahne, `magaraZemin${i}`, 16, 16, (p) => {
    p(0, 0, 16, 16, "#4a3f4a");
    const tas = [[2, 3], [9, 2], [12, 9], [5, 11], [1, 13], [13, 14]];
    tas.forEach(([x, y], k) => { if ((k + i) % 2) { p(x, y, 2, 1, "#5a4f5a"); p(x, y + 1, 2, 1, "#3a2f3a"); } });
    if (i === 2) { p(6, 6, 3, 2, "#3a2f3a"); p(7, 5, 2, 1, "#5a4f5a"); }
  });
  // Duvar üstü (karanlık kaya) ve duvar yüzü (önü açık olan)
  tuval(sahne, "magaraDuvarUst", 16, 16, (p) => { p(0, 0, 16, 16, "#241c26"); p(3, 4, 3, 2, "#2e2430"); p(10, 10, 4, 2, "#2e2430"); });
  tuval(sahne, "magaraDuvarYuz", 16, 16, (p) => {
    p(0, 0, 16, 16, "#5a4a52"); p(0, 0, 16, 3, "#241c26");
    p(0, 3, 16, 1, "#6e5e66"); p(2, 7, 5, 1, "#4a3a42"); p(9, 10, 6, 1, "#4a3a42"); p(4, 13, 4, 1, "#4a3a42"); p(0, 15, 16, 1, "#3a2a32");
  });
  // Merdivenler
  tuval(sahne, "merdivenAsagi", 16, 16, (p) => {
    p(0, 0, 16, 16, "#4a3f4a"); p(2, 2, 12, 12, "#120c14");
    for (let y = 3; y < 14; y += 3) { p(4, y, 8, 1, "#8a5a2a"); }
    p(3, 2, 1, 12, "#6a4020"); p(12, 2, 1, 12, "#6a4020");
  });
  tuval(sahne, "merdivenYukari", 16, 16, (p) => {
    p(0, 0, 16, 16, "#4a3f4a"); p(3, 0, 10, 16, "#5a4a3a");
    for (let y = 1; y < 16; y += 3) p(3, y, 10, 1, "#a07040");
    p(3, 0, 1, 16, "#6a4020"); p(12, 0, 1, 16, "#6a4020");
    p(5, 0, 6, 1, "#ffe08a"); // yukarıdan ışık
  });
  // Sandık
  tuval(sahne, "sandik", 16, 16, (p) => {
    p(1, 4, 14, 11, "#1d1626"); p(2, 5, 12, 9, "#a0682e"); p(2, 5, 12, 3, "#c0884a"); p(2, 8, 12, 1, "#1d1626");
    p(7, 7, 2, 3, "#ffd23f"); p(2, 12, 12, 1, "#7a4a1e");
  });
  tuval(sahne, "sandikAcik", 16, 16, (p) => {
    p(1, 1, 14, 5, "#1d1626"); p(2, 2, 12, 3, "#c0884a");
    p(1, 7, 14, 8, "#1d1626"); p(2, 8, 12, 6, "#a0682e"); p(3, 8, 10, 2, "#ffd23f");
  });
  // Maden taşı (kırılabilir)
  tuval(sahne, "madenTasi", 16, 16, (p) => {
    p(2, 5, 12, 10, "#1d1626"); p(3, 4, 9, 1, "#1d1626"); p(3, 6, 10, 8, "#7a7280"); p(4, 5, 7, 2, "#9a92a0");
    p(5, 9, 2, 2, "#e0a040"); p(9, 7, 2, 2, "#7ad0ff"); p(8, 11, 2, 1, "#e0a040");
  });
  // Kılıç savurma izi
  tuval(sahne, "savurma", 20, 20, (p, c) => {
    c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2; c.beginPath(); c.arc(4, 10, 12, -1.1, 1.1); c.stroke();
    c.strokeStyle = "rgba(200,230,255,0.6)"; c.lineWidth = 1; c.beginPath(); c.arc(4, 10, 9, -0.9, 0.9); c.stroke();
  });
  tuval(sahne, "mermi", 5, 5, (p) => { p(1, 0, 3, 5, "#ffe08a"); p(0, 1, 5, 3, "#ffe08a"); p(1, 1, 3, 3, "#ffffff"); });
  tuval(sahne, "buyuMermi", 7, 7, (p) => { p(2, 0, 3, 7, "#9a7aff"); p(0, 2, 7, 3, "#9a7aff"); p(2, 2, 3, 3, "#ffffff"); });
  // Canavarlar: 2 kare yan yana (32x16)
  for (const [ad, c] of Object.entries(CANAVARLAR)) {
    const d = tuval(sahne, `canavar_${ad}`, 32, 16, (p) => c.kareler.forEach((k, i) => harita(p, i * 16, 0, k, c.r)));
    if (d) { d.add(0, 0, 0, 0, 16, 16); d.add(1, 0, 16, 0, 16, 16); }
  }
  // Karanlık: ortası açık, kenarları kararan büyük örtü
  if (!sahne.textures.exists("karanlik")) {
    const W = 1200, H = 900;
    const d = sahne.textures.createCanvas("karanlik", W, H);
    const c = d.context;
    const g = c.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 210);
    g.addColorStop(0, "rgba(10,6,14,0)");
    g.addColorStop(0.55, "rgba(10,6,14,0.55)");
    g.addColorStop(1, "rgba(10,6,14,0.94)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    d.refresh();
  }
  // Şehirdeki mağara girişi (80x64): kayalık tepe, karanlık ağız, iki meşale
  tuval(sahne, "magaraGirisi", 80, 64, (p, c) => {
    c.fillStyle = "#1d1626";
    c.beginPath(); c.moveTo(0, 64); c.lineTo(6, 30); c.lineTo(20, 12); c.lineTo(40, 2); c.lineTo(60, 10); c.lineTo(74, 28); c.lineTo(80, 64); c.closePath(); c.fill();
    c.fillStyle = "#7a6a6a";
    c.beginPath(); c.moveTo(2, 63); c.lineTo(8, 31); c.lineTo(21, 14); c.lineTo(40, 4); c.lineTo(59, 12); c.lineTo(72, 29); c.lineTo(78, 63); c.closePath(); c.fill();
    p(12, 30, 10, 3, "#8e7e7e"); p(48, 18, 12, 3, "#8e7e7e"); p(30, 10, 8, 2, "#8e7e7e"); p(60, 36, 8, 3, "#5e4e4e"); p(14, 46, 8, 3, "#5e4e4e");
    p(10, 52, 4, 2, "#5fb35f"); p(64, 50, 5, 2, "#5fb35f"); p(36, 4, 6, 2, "#5fb35f");
    // ağız
    c.fillStyle = "#1d1626"; c.beginPath(); c.moveTo(24, 64); c.lineTo(24, 42); c.quadraticCurveTo(40, 22, 56, 42); c.lineTo(56, 64); c.closePath(); c.fill();
    c.fillStyle = "#0a060e"; c.beginPath(); c.moveTo(26, 64); c.lineTo(26, 43); c.quadraticCurveTo(40, 25, 54, 43); c.lineTo(54, 64); c.closePath(); c.fill();
    // kapı kirişi
    p(24, 40, 32, 3, "#6a4020"); p(26, 43, 2, 21, "#6a4020"); p(52, 43, 2, 21, "#6a4020");
    // meşaleler
    for (const x of [18, 60]) { p(x, 44, 2, 8, "#6a4020"); p(x - 1, 40, 4, 4, "#ff8a2a"); p(x, 38, 2, 3, "#ffd23f"); }
  });
  // Demirci örsü
  tuval(sahne, "ors", 20, 14, (p) => {
    p(0, 0, 20, 5, "#1d1626"); p(1, 1, 18, 3, "#6a6a7a"); p(1, 1, 18, 1, "#9a9aaa"); p(16, 1, 4, 2, "#6a6a7a");
    p(6, 5, 8, 4, "#1d1626"); p(7, 5, 6, 4, "#4a4a5a"); p(3, 9, 14, 5, "#1d1626"); p(4, 10, 12, 3, "#5a3a2a");
  });
}

// ============================================================
//  MEKAN İŞLERİ — restoranda sipariş, mum ışıkları, şömine;
//  spor salonunda ter damlaları. Haritalar: haritalar/mekanlar.js
// ============================================================
import { Durum, durumKaydet, ihtiyacEkle, paraEkle, partnerAd } from "./durum.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";

const MENU = [
  { id: "romantik", yazi: "🕯️ Romantik akşam yemeği (mantı, şarap, tatlı)", fiyat: 120, sure: 14000, tabak: ["tabakYemek", "tabakTatli"], sarap: true,
    etki: { aclik: 70, mutluluk: 25 }, birlikte: { sevgi: 40 } },
  { id: "kofte", yazi: "🍖 Izgara köfte", fiyat: 55, sure: 8000, tabak: ["tabakYemek"], etki: { aclik: 50, mutluluk: 8 }, birlikte: { sevgi: 8 } },
  { id: "makarna", yazi: "🍝 Fırın makarna", fiyat: 40, sure: 7000, tabak: ["tabakYemek"], etki: { aclik: 42, mutluluk: 6 }, birlikte: { sevgi: 8 } },
  { id: "pizza", yazi: "🍕 Odun fırınında pizza", fiyat: 45, sure: 7000, tabak: ["tabakYemek"], etki: { aclik: 45, mutluluk: 7 }, birlikte: { sevgi: 8 } },
  { id: "tatli", yazi: "🍰 Çikolatalı sufle", fiyat: 30, sure: 5000, tabak: ["tabakTatli"], etki: { aclik: 15, mutluluk: 14 }, birlikte: { sevgi: 8 } },
];

function ode(fiyat) {
  if (Durum.kayit.para < fiyat) { UI.bildirim("Paran yetmiyor 💸"); efekt("hata"); return false; }
  paraEkle(-fiyat); efekt("para");
  return true;
}

// Sandalyeye ulaşınca: garson gelir, menüyü açar
export function restoranSiparis(sahne, id, yerNo) {
  const n = sahne.nesneler[id];
  const masa = sahne.nesneler[`rMasa${n.masa}`];
  const pe = sahne.partner?.sprite?.visible ? sahne.partner.eylem : null;
  const sevgiliMasada = pe?.nesneId?.startsWith(`rSandalye${n.masa}_`);
  sahne.ben.eylemBaslat(id, yerNo); // önce otur
  UI.menuAc(`Garson: "Ne alırdınız?" 🕯️ · Paran: ${Durum.kayit.para} ₺${sevgiliMasada ? ` · ${partnerAd()} karşında 💕` : ""}`, [
    ...MENU.map((y) => ({ yazi: `${y.yazi} — ${y.fiyat} ₺`, fn: () => {
      if (!ode(y.fiyat)) return;
      const ozel = { ad: y.yazi, sure: y.sure, ikon: "yemek", etki: y.etki, birlikte: y.birlikte };
      sahne.ben.eylemBaslat(id, yerNo, ozel);
      tabakKoy(sahne, masa, n, y);
      efekt(y.id === "romantik" ? "nota" : "yemek");
      if (y.id === "romantik") romantikAn(sahne, masa, sevgiliMasada);
      else UI.bildirim("Garson siparişini getirdi, afiyet olsun 😋");
      Durum.kayit.restoranSayisi = (Durum.kayit.restoranSayisi || 0) + 1; durumKaydet();
    } })),
    { yazi: "🪑 Sadece oturacağım", fn: () => UI.bildirim("Masada oturuyorsun 🕯️") },
  ]);
}

// Masaya tabak (oturan tarafa yakın) ve istersen şarap
export function tabakKoy(sahne, masa, sandalye, y) {
  const taraf = sandalye.x < masa.x ? -5 : 5;
  const parcalar = y.tabak.map((d, i) => sahne.add.image(masa.x + taraf + (i ? -taraf * 1.4 : 0), masa.y - 16 - i, d).setOrigin(0.5, 1).setDepth(masa.y + 1 + i));
  if (y.sarap) parcalar.push(sahne.add.image(masa.x + 9, masa.y - 13, "sarapSisesi").setOrigin(0.5, 1).setDepth(masa.y + 3).setScale(0.8));
  parcalar.forEach((p) => { p.setScale(p.scale * 0.3); sahne.tweens.add({ targets: p, scale: p.scale / 0.3, duration: 260, ease: "Back.easeOut" }); });
  sahne.time.delayedCall(y.sure, () => parcalar.forEach((p) => sahne.tweens.add({ targets: p, alpha: 0, duration: 400, onComplete: () => p.destroy() })));
}

// Romantik yemekte kalpler uçuşur, keman çalar
function romantikAn(sahne, masa, sevgiliMasada) {
  UI.bildirim(sevgiliMasada ? `Keman çalıyor, mumlar yanıyor… ${partnerAd()} ile unutulmaz bir akşam 🕯️💕` : "Keman çalıyor… Sevgilin de karşına otursa tadından yenmez 🕯️");
  const kalpler = sahne.add.particles(masa.x, masa.y - 30, "ikon_kalp", {
    speedY: { min: -22, max: -10 }, speedX: { min: -10, max: 10 }, lifespan: 1800, frequency: sevgiliMasada ? 260 : 700,
    alpha: { start: 1, end: 0 }, scale: { start: 0.8, end: 0.4 },
  }).setDepth(4500);
  const notalar = sahne.add.particles(7 * 16 + 8, 4 * 16 - 20, "ikon_nota", {
    speedY: { min: -18, max: -8 }, speedX: { min: 4, max: 14 }, lifespan: 1600, frequency: 500, alpha: { start: 1, end: 0 }, scale: 0.7,
  }).setDepth(4500);
  sahne.time.delayedCall(14000, () => { kalpler.stop(); notalar.stop(); sahne.time.delayedCall(2000, () => { kalpler.destroy(); notalar.destroy(); }); });
}

export function restoranBar(sahne) {
  UI.menuAc(`Restoran 🕯️ · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🪑 Bir masaya otur, garson siparişini alsın", fn: () => UI.bildirim("Boş bir sandalyeye dokun 🪑 Sevgilinle karşılıklı oturursanız daha romantik 💕") },
    { yazi: "🎻 Kemancıdan şarkı iste — 20 ₺", fn: () => {
      if (!ode(20)) return;
      efekt("nota"); ihtiyacEkle({ mutluluk: 8, sevgi: 4 }); durumKaydet();
      const n = sahne.add.particles(7 * 16 + 8, 4 * 16 - 20, "ikon_nota", { speedY: { min: -20, max: -8 }, speedX: { min: -10, max: 14 }, lifespan: 1600, frequency: 220, alpha: { start: 1, end: 0 }, scale: 0.8 }).setDepth(4500);
      sahne.time.delayedCall(6000, () => { n.stop(); sahne.time.delayedCall(1800, () => n.destroy()); });
      UI.bildirim("Kemancı sizin için en güzel şarkısını çalıyor 🎻💕");
    } },
    { yazi: "🍷 Bara yaslan, sohbet et (ücretsiz)", fn: () => { ihtiyacEkle({ mutluluk: 4 }); durumKaydet(); UI.bildirim("Garsonla şehrin dedikodusunu konuştunuz 😄"); } },
  ]);
}

// Harita kurulunca: mumlar, şömine ateşi, sıcak loş ışık
export function mekanKur(sahne) {
  const d = sahne.def;
  if (d.ad !== "restoran") return;
  const g = sahne.make.graphics({ add: false });
  if (!sahne.textures.exists("kivilcim")) { g.fillStyle(0xffffff).fillRect(0, 0, 2, 2); g.generateTexture("kivilcim", 2, 2); g.clear(); }
  if (!sahne.textures.exists("alevDil")) {
    g.fillStyle(0xff8f40).fillTriangle(0, 12, 6, 0, 12, 12); g.fillStyle(0xffd23f).fillTriangle(3, 12, 6, 4, 9, 12); g.fillStyle(0xfff6c0).fillRect(5, 9, 2, 3);
    g.generateTexture("alevDil", 12, 12);
  }
  g.destroy();
  // Loş, sıcak ortam
  sahne.add.rectangle(0, 0, d.plan[0].length * 16, d.plan.length * 16, 0x3a1a08, 0.22).setOrigin(0).setDepth(3000);
  const isik = (x, y, r, a) => {
    const c = sahne.add.circle(x, y, r, 0xffb050, a).setDepth(3001).setBlendMode(Phaser.BlendModes.ADD);
    sahne.tweens.add({ targets: c, scale: 1.12, alpha: a * 1.5, duration: 220 + Math.random() * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  };
  // Masadaki mumlar
  for (const [id, n] of Object.entries(d.nesneler)) {
    if (!id.startsWith("rMasa")) continue;
    const alev = sahne.add.image(n.x + 0, n.y - 28, "mumAlevi").setOrigin(0.5, 1).setDepth(n.y + 2);
    sahne.tweens.add({ targets: alev, scaleY: 1.3, scaleX: 0.8, duration: 180 + Math.random() * 120, yoyo: true, repeat: -1 });
    isik(n.x, n.y - 30, 14, 0.14);
  }
  // Şömine ateşi
  const s = d.nesneler.somine, x = s.x, y = s.y - 7;
  [-3, 0, 3].forEach((dx, i) => {
    const a = sahne.add.image(x + dx, y, "alevDil").setOrigin(0.5, 1).setDepth(s.y + 1).setScale(i === 1 ? 0.9 : 0.6);
    sahne.tweens.add({ targets: a, scaleY: { from: a.scaleY * 0.7, to: a.scaleY * 1.25 }, duration: 160 + i * 50, yoyo: true, repeat: -1 });
  });
  sahne.add.particles(x, y - 6, "kivilcim", {
    speedY: { min: -26, max: -10 }, speedX: { min: -6, max: 6 }, lifespan: 700, frequency: 200,
    tint: [0xffd23f, 0xff8f40], alpha: { start: 1, end: 0 }, scale: { start: 0.8, end: 0.3 },
  }).setDepth(s.y + 2);
  isik(x, y - 8, 34, 0.12);
}

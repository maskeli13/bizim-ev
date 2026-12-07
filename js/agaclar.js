// ============================================================
//  AĞAÇ DİKME 🌳 — evinin etrafına fidan dik, sula, büyüt
//  - Fidanlar Çiftçi Necla'dan alınır, çantaya girer (🎒 → Dik).
//  - Sadece evlerinizin (Bizim Ev + satın aldıklarınız) yakınındaki
//    çimenlere dikilir.
//  - Her sulama 1 saatlik büyüme verir (gerçek zaman):
//      fidan → 1 saat → genç ağaç → 1 saat daha → yetişkin ağaç
//    Yani büyümesi için iki kez sulamak lazım.
//  - Meyve ağaçları yetişince 3 saatte bir meyve verir.
//  Kayıt (ortak): OrtakDurum.veri.agaclar = [{ k, tur, s, r, birikim, sulandi, meyve }]
// ============================================================
import { Durum, durumKaydet, paraEkle } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { esyaTanimla, turEylemi, ekle, sil, sayi } from "./envanter.js";
import { agacMevsimi } from "./mevsim.js";

const SAAT = 3600e3;
export const AGAC_TURLERI = {
  elma: { ad: "Elma ağacı", doku: "agac", fiyat: 120, meyve: "yemek_elma", ikon: "🍎" },
  kiraz: { ad: "Kiraz ağacı (çiçekli)", doku: "cicekAgaci", fiyat: 150, ikon: "🌸" },
  cam: { ad: "Çam", doku: "cam", fiyat: 100, ikon: "🌲" },
  mese: { ad: "Meşe", doku: "agacBuyuk", fiyat: 180, ikon: "🌳" },
  portakal: { ad: "Portakal ağacı", doku: "agacKucuk", fiyat: 160, meyve: "yemek_portakal", ikon: "🍊" },
  akasya: { ad: "Sarı akasya", doku: "husSari", fiyat: 140, ikon: "💛" },
};
esyaTanimla(Object.entries(AGAC_TURLERI).map(([id, a]) => ({ id: `fidan_${id}`, ad: `${a.ad} fidanı`, ikon: "🌱", tur: "fidan", aciklama: "Evinin yakınındaki çimene dik, sula · 2 saatte yetişir" })));
turEylemi("fidan", (id) => [{ yazi: "🌱 Dik (evinin yakınına dokun)", fn: () => dikmeyeBasla(id) }]);

const agaclar = () => (OrtakDurum.veri.agaclar ||= []);
let aktifSahne = null;
let dikilecek = null;

export const buyume = (a, simdi = Date.now()) => (a.birikim || 0) + (a.sulandi ? Math.max(0, Math.min(simdi - a.sulandi, SAAT)) : 0);
export const evre = (a) => { const b = buyume(a); return b >= 2 * SAAT ? 2 : b >= SAAT ? 1 : 0; };
const susuz = (a) => evre(a) < 2 && (!a.sulandi || Date.now() - a.sulandi >= SAAT);
const EVRE_ADI = ["Fidan", "Genç ağaç", "Yetişkin ağaç"];

// ---------- Nereye dikilebilir? ----------
function evKapilari(sahne) {
  const sahip = new Set(["ev", ...(OrtakDurum.veri.evler || [])]);
  return Object.values(sahne.def.nesneler).filter((n) => n.evId && sahip.has(n.evId) && n.evKapisi).map((n) => n.evKapisi);
}
function dikilebilir(sahne, s, r) {
  if (sahne.def.plan[r]?.[s] !== "g") return "Ağaç sadece çimene dikilir 🌱";
  if (sahne.engel[r * sahne.G + s]) return "Orası dolu 🙅";
  if (agaclar().some((a) => Math.abs(a.s - s) < 2 && Math.abs(a.r - r) < 2)) return "Başka ağaca çok yakın 🌳";
  if (!evKapilari(sahne).some(([x, y]) => Math.abs(x - s) <= 9 && Math.abs(y - r) <= 7)) return "Sadece evinizin yakınına dikebilirsin 🏡";
  const [bs, br] = sahne.ben.kare;
  if (bs === s && br === r) return "Tam üstünde duruyorsun 😄 Biraz yana dokun";
  return null;
}

function dikmeyeBasla(id) {
  if (!aktifSahne || aktifSahne.def.ad !== "sehir") return UI.bildirim("Fidanı şehirde, evinin yakınına dikebilirsin 🏡");
  dikilecek = id;
  UI.bildirim(`${AGAC_TURLERI[id.replace("fidan_", "")].ad}: dikmek istediğin çimene dokun 🌱`);
}

// ---------- Çizim ----------
function fidanDokusu(sahne) {
  if (sahne.textures.exists("fidan")) return;
  const g = sahne.make.graphics({ add: false });
  g.fillStyle(0x6a4a2a).fillRect(2, 10, 12, 4); g.fillStyle(0x8a6a4a).fillRect(3, 10, 10, 1); // toprak
  g.fillStyle(0x7a5a3a).fillRect(7, 4, 2, 7);
  g.fillStyle(0x3a8a3a).fillRect(3, 2, 5, 3); g.fillStyle(0x5ab85a).fillRect(8, 0, 5, 3); g.fillStyle(0x5ab85a).fillRect(4, 3, 3, 1);
  g.generateTexture("fidan", 16, 14);
  g.clear(); g.fillStyle(0x5fb8ff).fillCircle(3, 4, 3); g.fillTriangle(0, 3, 3, 0, 6, 3); g.fillStyle(0xd6efff).fillRect(2, 3, 1, 1);
  g.generateTexture("suDamla", 6, 8);
  g.destroy();
}

function ciz(sahne, a) {
  const t = AGAC_TURLERI[a.tur];
  const x = a.s * 16 + 8, y = a.r * 16 + 16;
  a._sp?.destroy(); a._damla?.destroy(); a._meyve?.destroy();
  const e = evre(a);
  if (e === 0) a._sp = sahne.add.image(x, y, "fidan").setOrigin(0.5, 1).setDepth(y);
  else {
    const ms = agacMevsimi(sahne, t.doku, x, y);
    a._sp = sahne.add.image(x, y, ms.doku).setOrigin(0.5, 1).setDepth(y).setScale(e === 1 ? 0.6 : 1);
    if (ms.tint) a._sp.setTint(ms.tint);
  }
  if (susuz(a)) {
    a._damla = sahne.add.image(x, y - (e === 0 ? 20 : e === 1 ? 34 : 52), "suDamla").setDepth(y + 1);
    sahne.tweens.add({ targets: a._damla, y: a._damla.y - 4, duration: 500, yoyo: true, repeat: -1 });
  } else if (meyveHazir(a)) {
    const ik = `ikon_${t.meyve.replace("yemek_", "")}`;
    a._meyve = sahne.textures.exists(ik) ? sahne.add.image(x, y - 58, ik).setScale(0.75).setDepth(y + 1) : sahne.add.text(x, y - 56, t.ikon, { fontSize: "8px" }).setOrigin(0.5).setDepth(y + 1);
    sahne.tweens.add({ targets: a._meyve, y: a._meyve.y - 3, duration: 600, yoyo: true, repeat: -1 });
  }
  a._evre = e;
  sahne.engel[a.r * sahne.G + a.s] = 1;
}
const meyveHazir = (a) => AGAC_TURLERI[a.tur].meyve && evre(a) === 2 && Date.now() - (a.meyve || 0) >= 3 * SAAT;

export function agaclariKur(sahne) {
  aktifSahne = sahne;
  dikilecek = null;
  if (sahne.def.ad !== "sehir") return;
  fidanDokusu(sahne);
  for (const a of agaclar()) ciz(sahne, a);
  sahne.time.addEvent({ delay: 30000, loop: true, callback: () => { for (const a of agaclar()) if (a._evre !== evre(a) || !!a._damla !== susuz(a) || !!a._meyve !== meyveHazir(a)) ciz(sahne, a); } });
}

// Dokunma: dikme modu ya da ağaç menüsü
export function agacDokunuldu(sahne, x, y) {
  if (sahne.def.ad !== "sehir") return false;
  const s = Math.floor(x / 16), r = Math.floor(y / 16);
  if (dikilecek) {
    const id = dikilecek;
    dikilecek = null;
    const neden = dikilebilir(sahne, s, r);
    if (neden) { efekt("hata"); UI.bildirim(neden); return true; }
    if (!sil(id)) return true;
    const a = { k: `a${Date.now().toString(36)}`, tur: id.replace("fidan_", ""), s, r, birikim: 0, sulandi: 0 };
    agaclar().push(a);
    ortakKaydet(); durumKaydet();
    efekt("pop");
    ciz(sahne, a);
    UI.bildirim("Fidan dikildi 🌱 Sulamayı unutma (💧 Sulama kabı lazım)");
    return true;
  }
  const a = agaclar().find((q) => q.s === s && (q.r === r || (evre(q) > 0 && r >= q.r - 3 && r < q.r)));
  if (!a) return false;
  agacMenusu(sahne, a);
  return true;
}

function agacMenusu(sahne, a) {
  const t = AGAC_TURLERI[a.tur], e = evre(a);
  const kalan = e < 2 ? 2 * SAAT - buyume(a) : 0;
  const secenekler = [];
  if (e < 2) secenekler.push({ yazi: susuz(a) ? "💧 Sula" : "💧 Sulandı, şu an büyüyor ✓", fn: () => {
    if (!susuz(a)) return UI.bildirim("Zaten sulandı, büyüyor 🌱");
    if (!sayi("alet_sulama")) return UI.bildirim("Sulama kabın yok 💧 Çiftçi Necla'dan alabilirsin");
    a.birikim = buyume(a); a.sulandi = Date.now();
    ortakKaydet(); efekt("su"); sahne.ben.ikonGoster?.("kalp");
    ciz(sahne, a);
    UI.bildirim(`Suladın 💧 1 saat içinde ${e === 0 ? "genç bir ağaç" : "kocaman bir ağaç"} olacak`);
  } });
  if (meyveHazir(a)) secenekler.push({ yazi: `${t.ikon} Meyveleri topla (çantaya)`, fn: () => {
    a.meyve = Date.now(); ekle(t.meyve, 3); ortakKaydet(); durumKaydet(); efekt("pop"); ciz(sahne, a);
    UI.bildirim(`3 ${t.ikon} çantana girdi 🎒`);
  } });
  secenekler.push({ yazi: "🪓 Ağacı sök", fn: () => UI.menuAc(`${t.ad} sökülsün mü? Geri gelmez 🥺`, [{ yazi: "Evet, sök", fn: () => {
    OrtakDurum.veri.agaclar = agaclar().filter((q) => q !== a);
    a._sp?.destroy(); a._damla?.destroy(); a._meyve?.destroy();
    sahne.engel[a.r * sahne.G + a.s] = 0;
    ortakKaydet(); efekt("vurus"); UI.bildirim("Ağaç söküldü 🪓");
  } }]) });
  const durum = e === 2 ? "kocaman oldu" : `${Math.ceil(kalan / 60000)} dk sulu büyüme kaldı${susuz(a) ? " · susadı 💧" : ""}`;
  UI.menuAc(`${t.ikon} ${t.ad} · ${EVRE_ADI[e]}, ${durum}`, secenekler);
}

// Çiftçi Necla'nın tezgahındaki fidanlar
export function fidanSecenekleri(geri) {
  return Object.entries(AGAC_TURLERI).map(([id, a]) => ({ yazi: `${a.ikon} ${a.ad} fidanı — ${a.fiyat} ₺`, fn: () => {
    if (Durum.kayit.para < a.fiyat) { efekt("hata"); return UI.bildirim("Paran yetmiyor 💸"); }
    paraEkle(-a.fiyat); ekle(`fidan_${id}`); durumKaydet(); efekt("para");
    UI.bildirim(`${a.ad} fidanı çantanda 🌱 Çantadan "Dik" de`);
    geri?.();
  } }));
}

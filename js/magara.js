// ============================================================
//  MAĞARA ⛏️ — Şehrin güneyindeki mağaranın sonu yok!
//  - Her kat rastgele oluşur; merdivenden aşağı in, kat sayısı artar.
//  - Canavarlar derine indikçe güçlenir: sümük, yarasa, iskelet, golem, gölge.
//  - ⚔️ düğmesi (bilgisayarda J ya da F) en yakın canavara vurur.
//  - Canavarlar para ve maden düşürür; maden taşlarını kırarak da maden çıkar.
//  - Her 5 katta bir asansör noktası: girişte o kattan başlayabilirsin.
//  - Canın biterse bayılırsın: biraz para düşer, mağaranın önünde uyanırsın.
//  - Silah ve zırh: Demirci Kaan (mağaranın yanında).
//  Kayıt: kayit.can, kayit.silah, kayit.zirh, kayit.magaraEnDerin
// ============================================================
import { Durum, paraEkle, ihtiyacEkle, durumKaydet } from "./durum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { esyaTanimla, turEylemi, ekle, sil, sayi, envanter, cantaAc } from "./envanter.js";
import { hikayeOlay, diyalog } from "./hikaye.js";
import { OrtakDurum } from "./ortakDurum.js";

export const SILAHLAR = {
  yumruk: { ad: "Yumruk", ikon: "👊", hasar: 4, menzil: 16, bekleme: 420, fiyat: 0 },
  silah_tahta: { ad: "Tahta kılıç", ikon: "🗡️", hasar: 8, menzil: 22, bekleme: 380, fiyat: 150 },
  silah_demir: { ad: "Demir kılıç", ikon: "⚔️", hasar: 15, menzil: 24, bekleme: 360, fiyat: 700 },
  silah_sapan: { ad: "Sapan", ikon: "🪃", hasar: 11, menzil: 120, bekleme: 520, fiyat: 900, uzak: "mermi" },
  silah_celik: { ad: "Çelik kılıç", ikon: "⚔️", hasar: 26, menzil: 26, bekleme: 340, fiyat: 2200 },
  silah_asa: { ad: "Büyülü asa", ikon: "🪄", hasar: 24, menzil: 150, bekleme: 480, fiyat: 4500, uzak: "buyuMermi" },
  silah_elmas: { ad: "Elmas kılıç", ikon: "💎", hasar: 42, menzil: 28, bekleme: 320, fiyat: 7500 },
  silah_ejder: { ad: "Ejder kılıcı", ikon: "🐉", hasar: 70, menzil: 30, bekleme: 300, fiyat: 20000 },
};
export const ZIRHLAR = {
  zirh_deri: { ad: "Deri yelek", ikon: "🦺", can: 20, koruma: 0.1, fiyat: 300 },
  zirh_zincir: { ad: "Zincir zırh", ikon: "🛡️", can: 50, koruma: 0.2, fiyat: 1200 },
  zirh_celik: { ad: "Çelik zırh", ikon: "🛡️", can: 90, koruma: 0.3, fiyat: 3500 },
  zirh_elmas: { ad: "Elmas zırh", ikon: "💠", can: 150, koruma: 0.4, fiyat: 9000 },
};
export const MADENLER = {
  maden_bakir: { ad: "Bakır cevheri", ikon: "🟠", satis: 15, kat: 1 },
  maden_demir: { ad: "Demir cevheri", ikon: "⚪", satis: 35, kat: 5 },
  maden_altin: { ad: "Altın cevheri", ikon: "🟡", satis: 90, kat: 12 },
  maden_kristal: { ad: "Kristal", ikon: "💎", satis: 220, kat: 20 },
};

esyaTanimla([
  ...Object.entries(SILAHLAR).filter(([id]) => id !== "yumruk").map(([id, s]) => ({ id, ad: s.ad, ikon: s.ikon, tur: "silah", aciklama: `Hasar ${s.hasar}${s.uzak ? " · uzaktan" : ""}` })),
  ...Object.entries(ZIRHLAR).map(([id, z]) => ({ id, ad: z.ad, ikon: z.ikon, tur: "zirh", aciklama: `+${z.can} can · %${z.koruma * 100} koruma` })),
  ...Object.entries(MADENLER).map(([id, m]) => ({ id, ad: m.ad, ikon: m.ikon, tur: "urun", satis: m.satis, aciklama: `Demirci Kaan alır · ${m.satis} ₺` })),
]);
turEylemi("silah", (id) => [Durum.kayit.silah === id ? { yazi: "✅ Elinde bu var", fn: cantaAc } : { yazi: "⚔️ Bunu kuşan", fn: () => { Durum.kayit.silah = id; durumKaydet(); UI.bildirim(`${SILAHLAR[id].ad} kuşandın`); cantaAc(); } }]);
turEylemi("zirh", (id) => [Durum.kayit.zirh === id ? { yazi: "✅ Üstünde bu var", fn: cantaAc } : { yazi: "🛡️ Bunu giy", fn: () => { Durum.kayit.zirh = id; durumKaydet(); UI.bildirim(`${ZIRHLAR[id].ad} giydin`); cantaAc(); } }]);

const silah = () => SILAHLAR[Durum.kayit.silah && sayi(Durum.kayit.silah) ? Durum.kayit.silah : "yumruk"];
const zirh = () => ZIRHLAR[Durum.kayit.zirh && sayi(Durum.kayit.zirh) ? Durum.kayit.zirh : ""] || { can: 0, koruma: 0 };
export const maxCan = () => 100 + zirh().can;
const can = () => { const k = Durum.kayit; if (typeof k.can !== "number") k.can = maxCan(); return k.can; };

// Mağara dışında can yavaşça dolar
setInterval(() => {
  if (!Durum.kayit || aktifSahne?.def?.ad === "magara") return;
  if (can() < maxCan()) Durum.kayit.can = Math.min(maxCan(), can() + 2);
}, 3000);

// ---------------- HARİTA ----------------
const KARE = 16;
export const magara = {
  ad: "magara", baslik: "Mağara", muzik: "magara",
  plan: [["."]], girisler: { baslangic: { kare: [0, 0], yon: "on" } }, susler: [], nesneler: {}, npc: null,
  karolar: {
    ".": { doku: ["magaraZemin0", "magaraZemin0", "magaraZemin1", "magaraZemin0", "magaraZemin2"] },
    "#": { doku: (s, r) => (magara.plan[r + 1]?.[s] && magara.plan[r + 1][s] !== "#" ? "magaraDuvarYuz" : "magaraDuvarUst"), engel: true },
    X: { doku: (s, r) => (String(magara.plan[r][s]).endsWith(":asagi") ? "merdivenAsagi" : "merdivenYukari") },
  },
};
let kat = 1;
let katBilgi = null; // { canavarYerleri, taslar, sandik }

// Rastgele yürüyüşle mağara oy, en uzak noktaya aşağı merdiveni koy
function katUret(n) {
  kat = n;
  const G = 34 + Math.min(16, Math.floor(n / 3)), Y = 24 + Math.min(10, Math.floor(n / 4));
  const p = Array.from({ length: Y }, () => Array(G).fill("#"));
  const rnd = Math.random;
  const bas = [Math.floor(G / 2), Y - 4];
  const oy = (s, r) => { if (s > 1 && r > 1 && s < G - 2 && r < Y - 2) p[r][s] = "."; };
  let [s, r] = bas;
  const adimSayisi = Math.floor(G * Y * 0.55);
  for (let i = 0; i < adimSayisi; i++) {
    oy(s, r); oy(s + 1, r); oy(s, r + 1);
    if (rnd() < 0.12) { oy(s - 1, r); oy(s, r - 1); oy(s + 1, r + 1); }
    const yon = Math.floor(rnd() * 4);
    s = Math.max(2, Math.min(G - 3, s + [1, -1, 0, 0][yon]));
    r = Math.max(2, Math.min(Y - 3, r + [0, 0, 1, -1][yon]));
  }
  // Başlangıç odası
  for (let dr = -1; dr <= 1; dr++) for (let ds = -2; ds <= 2; ds++) oy(bas[0] + ds, bas[1] + dr);
  // BFS ile en uzak kare
  const uzaklik = new Map();
  const kuyruk = [bas];
  uzaklik.set(bas.join(), 0);
  let en = bas;
  while (kuyruk.length) {
    const [a, b] = kuyruk.shift();
    const d = uzaklik.get(`${a},${b}`);
    if (d > uzaklik.get(en.join())) en = [a, b];
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (p[y]?.[x] !== "." || uzaklik.has(`${x},${y}`)) continue;
      uzaklik.set(`${x},${y}`, d + 1);
      kuyruk.push([x, y]);
    }
  }
  const zeminler = [...uzaklik.keys()].map((k) => k.split(",").map(Number));
  // Merdivenler: yukarı (çıkış) başlangıcın üstünde, aşağı en uzakta
  p[bas[1] + 1][bas[0]] = "X:sehir:magaraKapisi";
  p[en[1]][en[0]] = "X:magara:asagi";
  // Canavar, taş ve sandık yerleri (başlangıca yakın olmasın)
  const uygun = zeminler.filter(([x, y]) => Math.abs(x - bas[0]) + Math.abs(y - bas[1]) > 6 && !(x === en[0] && y === en[1]));
  Phaser.Utils.Array.Shuffle(uygun);
  const canavarSay = Math.min(16, 4 + Math.floor(n / 2));
  const tasSay = 3 + Math.floor(rnd() * 4);
  katBilgi = {
    canavarYerleri: uygun.slice(0, canavarSay),
    taslar: uygun.slice(canavarSay, canavarSay + tasSay),
    sandik: rnd() < 0.3 || n === 5 ? uygun[canavarSay + tasSay] : null,
    fener: n === 5,
  };
  magara.plan = p;
  magara.baslik = `Mağara · Kat ${n}`;
  magara.girisler = { baslangic: { kare: bas, yon: "arka" } };
}

// haritaSahnesi.gecis'ten: true dönerse geçiş devam eder
export function magaraHazirla(sahne, hedef) {
  const ne = hedef.split(":")[1];
  if (ne === "giris") {
    const enDerin = Durum.kayit.magaraEnDerin || 0;
    if (enDerin >= 5) {
      const secenekler = [{ yazi: "⛏️ 1. kattan başla", fn: () => sahne.gecis("magara:kat1") }];
      for (let k = 5; k <= enDerin; k += 5) secenekler.push({ yazi: `🛗 Asansörle ${k}. kata in`, fn: () => sahne.gecis(`magara:kat${k}`) });
      UI.menuAc(`Mağara ⛏️ · En derin: ${enDerin}. kat`, secenekler);
      return false;
    }
    katUret(1);
    return true;
  }
  if (ne.startsWith("kat")) { katUret(+ne.slice(3) || 1); return true; }
  if (ne === "asagi") { katUret(kat + 1); return true; }
  katUret(1);
  return true;
}

// ---------------- CANAVARLAR ----------------
const TURLER = {
  sumuk: { ad: "Sümük", can: 20, hasar: 6, hiz: 24, kat: 1, para: 3 },
  yarasa: { ad: "Yarasa", can: 14, hasar: 5, hiz: 46, kat: 2, para: 4, ucar: true },
  iskelet: { ad: "İskelet", can: 45, hasar: 10, hiz: 30, kat: 5, para: 8 },
  golem: { ad: "Kaya golemi", can: 95, hasar: 16, hiz: 18, kat: 10, para: 14 },
  golge: { ad: "Gölge ruhu", can: 75, hasar: 15, hiz: 40, kat: 15, para: 16, ucar: true },
};
function turSec(n) {
  const adaylar = Object.entries(TURLER).filter(([, t]) => n >= t.kat);
  // derin türler daha sık
  const agirlik = adaylar.map(([, t]) => 1 + (n - t.kat) * 0.05 + t.kat * 0.04);
  let r = Math.random() * agirlik.reduce((a, b) => a + b, 0);
  for (let i = 0; i < adaylar.length; i++) { r -= agirlik[i]; if (r <= 0) return adaylar[i][0]; }
  return adaylar[0][0];
}

let aktifSahne = null;

export function magaraKur(sahne) {
  aktifSahne = sahne;
  arayuzGoster(sahne.def.ad === "magara");
  if (sahne.def.ad !== "magara") return;
  const n = kat;
  if (n > (Durum.kayit.magaraEnDerin || 0)) { Durum.kayit.magaraEnDerin = n; durumKaydet(); }
  hikayeOlay(`magara:${n}`);
  const carpan = 1 + (n - 1) * 0.08, hasarCarpan = 1 + (n - 1) * 0.05;
  sahne.canavarlar = [];
  for (const [s, r] of katBilgi.canavarYerleri) {
    const tur = turSec(n), t = TURLER[tur];
    const sp = sahne.add.sprite(s * KARE + 8, r * KARE + 14, `canavar_${tur}`, 0).setOrigin(0.5, 1);
    sahne.canavarlar.push({ tur, t, sp, x: sp.x, y: sp.y, can: Math.round(t.can * carpan), maxCan: Math.round(t.can * carpan), hasar: Math.round(t.hasar * hasarCarpan), vx: 0, vy: 0, sayac: Math.random() * 1000, vurulma: 0, gidis: null });
  }
  sahne.taslar = katBilgi.taslar.map(([s, r]) => ({ sp: sahne.add.image(s * KARE + 8, r * KARE + 15, "madenTasi").setOrigin(0.5, 1).setDepth(r * KARE + 15), can: 2, s, r }));
  for (const t of sahne.taslar) sahne.engel[t.r * sahne.G + t.s] = 1;
  sahne.sandik = null;
  if (katBilgi.sandik) {
    const [s, r] = katBilgi.sandik;
    sahne.sandik = { sp: sahne.add.image(s * KARE + 8, r * KARE + 15, "sandik").setOrigin(0.5, 1).setDepth(r * KARE + 15), s, r, acik: false, fener: katBilgi.fener };
    sahne.engel[r * sahne.G + s] = 1;
  }
  sahne.mermiler = [];
  sahne.karanlik = sahne.add.image(sahne.ben.x, sahne.ben.y, "karanlik").setDepth(4800);
  sahne.saldiriBekleme = 0;
  sahne.dokunulmaz = 0;
  const guncelle = (_, dt) => magaraGuncelle(sahne, Math.min(dt, 60));
  sahne.events.on("update", guncelle);
  sahne.events.once("shutdown", () => { sahne.events.off("update", guncelle); if (aktifSahne === sahne) aktifSahne = null; });
  setTimeout(() => UI.bildirim(`⛏️ Mağara · ${n}. kat${n % 5 === 0 ? " · 🛗 Asansör noktası kaydedildi" : ""}`), 400);
  canBariYaz();
}

function magaraGuncelle(sahne, dt) {
  if (sahne.gecisYapiliyor || sahne.sinematik || !sahne.ben) return;
  const ben = sahne.ben;
  sahne.karanlik.setPosition(ben.x, ben.y - 8);
  sahne.saldiriBekleme -= dt;
  sahne.dokunulmaz -= dt;
  const t = sahne.time.now;
  for (const c of sahne.canavarlar) {
    if (c.olu) continue;
    const dx = ben.x - c.x, dy = ben.y - c.y, d = Math.hypot(dx, dy) || 1;
    c.vurulma -= dt;
    if (c.vurulma > 0) { // geri tepme
      c.x += c.vx * dt / 1000; c.y += c.vy * dt / 1000;
    } else if (d < 110) { // kovala
      const h = c.t.hiz;
      let vx = (dx / d) * h, vy = (dy / d) * h;
      if (c.t.ucar) { vx += Math.sin(t / 150 + c.x) * 20; vy += Math.cos(t / 170 + c.y) * 20; }
      hareketEt(sahne, c, vx * dt / 1000, vy * dt / 1000);
    } else { // dolaş
      c.sayac -= dt;
      if (c.sayac <= 0) { c.sayac = 1200 + Math.random() * 2000; const a = Math.random() * Math.PI * 2; c.gidis = [Math.cos(a) * c.t.hiz * 0.4, Math.sin(a) * c.t.hiz * 0.4]; }
      if (c.gidis) hareketEt(sahne, c, c.gidis[0] * dt / 1000, c.gidis[1] * dt / 1000);
    }
    const ucus = c.t.ucar ? 6 + Math.sin(t / 200 + c.x) * 2 : 0;
    c.sp.setPosition(Math.round(c.x), Math.round(c.y - ucus)).setDepth(c.y).setFrame(Math.floor(t / (c.t.ucar ? 120 : 300) + c.x) % 2).setFlipX(dx > 0);
    c.sp.setTint(c.vurulma > 0 ? 0xff8080 : 0xffffff);
    if (d < 11 && sahne.dokunulmaz <= 0) canGitti(sahne, c);
    if (c.bar) c.bar.clear().fillStyle(0x1d1626).fillRect(c.x - 7, c.y - 20 - ucus, 14, 3).fillStyle(0xe0304a).fillRect(c.x - 6, c.y - 19 - ucus, 12 * c.can / c.maxCan, 1).setDepth(5000);
  }
  // mermiler
  for (const m of sahne.mermiler) {
    m.x += m.vx * dt / 1000; m.y += m.vy * dt / 1000; m.kalan -= dt;
    m.sp.setPosition(m.x, m.y - 8);
    if (!sahne.yurunebilir(Math.floor(m.x / KARE), Math.floor(m.y / KARE))) m.kalan = 0;
    const hedef = sahne.canavarlar.find((c) => !c.olu && Math.hypot(c.x - m.x, c.y - m.y) < 10);
    if (hedef) { vur(sahne, hedef, m.hasar, m.vx, m.vy); m.kalan = 0; }
    if (m.kalan <= 0) m.sp.destroy();
  }
  sahne.mermiler = sahne.mermiler.filter((m) => m.kalan > 0);
}

function hareketEt(sahne, c, mx, my) {
  const bos = (x, y) => c.t.ucar || sahne.yurunebilir(Math.floor(x / KARE), Math.floor((y - 2) / KARE));
  const duvarDegil = (x, y) => { const s = Math.floor(x / KARE), r = Math.floor((y - 2) / KARE); return s > 0 && r > 0 && s < sahne.G - 1 && r < sahne.Y - 1 && sahne.def.plan[r][s] !== "#"; };
  if (bos(c.x + mx, c.y) && duvarDegil(c.x + mx, c.y)) c.x += mx;
  if (bos(c.x, c.y + my) && duvarDegil(c.x, c.y + my)) c.y += my;
}

// Canavar bize çarptı
function canGitti(sahne, c) {
  const k = Durum.kayit;
  const hasar = Math.max(1, Math.round(c.hasar * (1 - zirh().koruma)));
  k.can = Math.max(0, can() - hasar);
  sahne.dokunulmaz = 700;
  efekt("aci");
  sahne.cameras.main.shake(120, 0.006);
  sahne.ben.sprite.setTint(0xff6060);
  sahne.time.delayedCall(180, () => sahne.ben?.sprite?.clearTint());
  // geri itil
  const dx = sahne.ben.x - c.x, dy = sahne.ben.y - c.y, d = Math.hypot(dx, dy) || 1;
  for (let i = 10; i > 0; i -= 2) {
    const nx = sahne.ben.x + (dx / d) * i, ny = sahne.ben.y + (dy / d) * i;
    if (sahne.ben._bosMu(nx, ny)) { sahne.ben.x = nx; sahne.ben.y = ny; break; }
  }
  canBariYaz();
  if (k.can <= 0) bayil(sahne);
}

function bayil(sahne) {
  const kayip = Math.min(500, Math.floor(Durum.kayit.para * 0.1));
  paraEkle(-kayip);
  Durum.kayit.can = Math.round(maxCan() * 0.5);
  ihtiyacEkle({ enerji: -20, mutluluk: -10 });
  durumKaydet();
  sahne.gecis("sehir:magaraKapisi");
  setTimeout(() => UI.bildirim(`😵 Bayıldın! Biri seni mağaranın önüne taşımış. ${kayip ? `${kayip} ₺ düşürmüşsün…` : ""}`), 900);
}

// ---------------- SALDIRI ----------------
export function saldir(sahne, hedefCanavar = null) {
  if (!sahne || sahne.def.ad !== "magara" || sahne.saldiriBekleme > 0 || sahne.gecisYapiliyor) return;
  const ben = sahne.ben, s = silah();
  sahne.saldiriBekleme = s.bekleme;
  ihtiyacEkle({ enerji: -0.25 });
  // Hedef: verilen ya da menzildeki en yakın canavar/taş
  const yakin = (x, y) => Math.hypot(x - ben.x, y - ben.y);
  const hedef = hedefCanavar || sahne.canavarlar.filter((c) => !c.olu && yakin(c.x, c.y) < s.menzil + 10).sort((a, b) => yakin(a.x, a.y) - yakin(b.x, b.y))[0];
  if (hedef) { const dx = hedef.x - ben.x, dy = hedef.y - ben.y; ben.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka"; }
  const yonV = { sag: [1, 0], sol: [-1, 0], on: [0, 1], arka: [0, -1] }[ben.yon] || [0, 1];
  if (s.uzak) {
    efekt("tik");
    const [vx, vy] = hedef ? (() => { const dx = hedef.x - ben.x, dy = hedef.y - ben.y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; })() : yonV;
    const sp = sahne.add.image(ben.x, ben.y - 8, s.uzak).setDepth(4900);
    sahne.mermiler.push({ sp, x: ben.x, y: ben.y, vx: vx * 220, vy: vy * 220, kalan: (s.menzil / 220) * 1000, hasar: s.hasar });
    return;
  }
  efekt("kilic");
  const aci = Math.atan2(yonV[1], yonV[0]);
  const iz = sahne.add.image(ben.x + yonV[0] * 8, ben.y - 8 + yonV[1] * 6, "savurma").setRotation(aci).setDepth(4900).setAlpha(0.95);
  sahne.tweens.add({ targets: iz, alpha: 0, duration: 160, onComplete: () => iz.destroy() });
  for (const c of sahne.canavarlar) {
    if (c.olu) continue;
    const dx = c.x - ben.x, dy = c.y - ben.y, d = Math.hypot(dx, dy);
    if (d > s.menzil) continue;
    if (c !== hedef && (dx * yonV[0] + dy * yonV[1]) / (d || 1) < 0.2) continue; // arkadakilere vurma
    vur(sahne, c, s.hasar, dx, dy);
  }
  // maden taşı / sandık
  for (const t of sahne.taslar) {
    if (t.can <= 0 || Math.hypot(t.sp.x - ben.x, t.sp.y - 4 - ben.y) > s.menzil + 6) continue;
    t.can--;
    efekt("vurus");
    sahne.tweens.add({ targets: t.sp, x: t.sp.x + 1, duration: 40, yoyo: true, repeat: 2 });
    if (t.can <= 0) tasKirildi(sahne, t);
    break;
  }
}

function vur(sahne, c, hasar, dx, dy) {
  const h = Math.round(hasar * (0.8 + Math.random() * 0.4));
  c.can -= h;
  c.vurulma = 160;
  const d = Math.hypot(dx, dy) || 1;
  c.vx = (dx / d) * 160; c.vy = (dy / d) * 160;
  efekt("vurus");
  if (!c.bar) c.bar = sahne.add.graphics();
  const yazi = sahne.add.text(c.x, c.y - 22, `${h}`, { fontFamily: "monospace", fontSize: "8px", color: "#ffffff", stroke: "#1d1626", strokeThickness: 2 }).setOrigin(0.5).setDepth(5001);
  sahne.tweens.add({ targets: yazi, y: yazi.y - 10, alpha: 0, duration: 600, onComplete: () => yazi.destroy() });
  if (c.can <= 0) olum(sahne, c);
}

function olum(sahne, c) {
  c.olu = true;
  c.bar?.destroy();
  sahne.tweens.add({ targets: c.sp, alpha: 0, scale: 1.4, duration: 250, onComplete: () => c.sp.destroy() });
  const para = Math.round(c.t.para * (1 + kat * 0.15) * (0.7 + Math.random() * 0.6));
  paraEkle(para);
  const yazi = sahne.add.text(c.x, c.y - 14, `+${para}₺`, { fontFamily: "monospace", fontSize: "8px", color: "#ffd23f", stroke: "#1d1626", strokeThickness: 2 }).setOrigin(0.5).setDepth(5001);
  sahne.tweens.add({ targets: yazi, y: yazi.y - 14, alpha: 0, duration: 900, onComplete: () => yazi.destroy() });
  if (Math.random() < 0.35) madenDusur(sahne);
  efekt("pop");
}

function madenDusur(sahne, sessiz = false) {
  const adaylar = Object.entries(MADENLER).filter(([, m]) => kat >= m.kat);
  // derin madenler daha nadir
  const [id, m] = adaylar[Math.random() < 0.65 ? adaylar.length - 1 - Math.floor(Math.random() * Math.min(2, adaylar.length)) : 0] || adaylar[0];
  ekle(id);
  if (!sessiz) UI.bildirim(`${m.ikon} ${m.ad} buldun!`);
}

function tasKirildi(sahne, t) {
  t.sp.destroy();
  sahne.engel[t.r * sahne.G + t.s] = 0;
  efekt("pop");
  madenDusur(sahne);
  if (Math.random() < 0.4) madenDusur(sahne, true);
}

function sandikAc(sahne) {
  const s = sahne.sandik;
  if (!s || s.acik) return;
  s.acik = true;
  s.sp.setTexture("sandikAcik");
  efekt("tamam");
  const para = 40 + kat * 15;
  paraEkle(para);
  madenDusur(sahne, true);
  if (s.fener) {
    const h = OrtakDurum.veri.hikaye;
    if (h && h.bolum === 5) diyalog([["ben", "Bu… eski bir fener! Üstünde \"Işık Festivali\" yazıyor 🏮"], ["partner", "Melis ve Arda'nın bahsettiği fener bu olmalı! Hemen götürelim!"]]).then(() => hikayeOlay("magara:5"));
    else UI.bildirim(`🏮 Eski bir fener ve +${para} ₺ buldun!`);
  } else UI.bildirim(`🎁 Sandıktan +${para} ₺ ve maden çıktı!`);
}

// Mağarada dokunma: canavar → vur ya da yanına git; sandık/taş
export function magaraDokunuldu(sahne, x, y) {
  if (sahne.def.ad !== "magara") return false;
  const ben = sahne.ben;
  const c = sahne.canavarlar.find((c) => !c.olu && Math.abs(c.x - x) < 10 && y > c.y - 18 && y < c.y + 4);
  if (c) {
    if (Math.hypot(c.x - ben.x, c.y - ben.y) <= silah().menzil + 10) saldir(sahne, c);
    else ben.yuru([Math.floor(c.x / KARE), Math.floor(c.y / KARE)]);
    return true;
  }
  const s = Math.floor(x / KARE), r = Math.floor(y / KARE);
  if (sahne.sandik && !sahne.sandik.acik && s === sahne.sandik.s && r === sahne.sandik.r) {
    const yakin = Math.hypot(sahne.sandik.sp.x - ben.x, sahne.sandik.sp.y - ben.y) < 26;
    if (yakin) sandikAc(sahne);
    else { const hedef = [[s, r + 1], [s - 1, r], [s + 1, r], [s, r - 1]].find((k) => sahne.yurunebilir(...k)); if (hedef) ben.yuru(hedef, () => sandikAc(sahne)); }
    return true;
  }
  const tas = sahne.taslar.find((t) => t.can > 0 && t.s === s && t.r === r);
  if (tas) {
    if (Math.hypot(tas.sp.x - ben.x, tas.sp.y - ben.y) < silah().menzil + 12) saldir(sahne);
    else { const hedef = [[s, r + 1], [s - 1, r], [s + 1, r], [s, r - 1]].find((k) => sahne.yurunebilir(...k)); if (hedef) ben.yuru(hedef, () => saldir(sahne)); }
    return true;
  }
  return false;
}

// ---------------- ARAYÜZ: ⚔️ düğmesi ve can barı ----------------
let arayuzKuruldu = false;
function arayuzGoster(acik) {
  if (!arayuzKuruldu) {
    arayuzKuruldu = true;
    const kutu = document.getElementById("hareket-dugmeleri");
    const b = document.createElement("button");
    b.id = "saldir-dugmesi"; b.textContent = "⚔️"; b.setAttribute("aria-label", "Saldır");
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); saldir(aktifSahne); });
    kutu?.prepend(b);
    const bar = document.createElement("div");
    bar.id = "can-bari";
    bar.innerHTML = `<span>❤️</span><div class="ic"><div class="dolgu"></div></div><b></b>`;
    document.body.appendChild(bar);
    window.addEventListener("keydown", (e) => { if ((e.code === "KeyJ" || e.code === "KeyF") && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) saldir(aktifSahne); });
  }
  document.getElementById("saldir-dugmesi").hidden = !acik;
  document.getElementById("can-bari").hidden = !acik;
}

function canBariYaz() {
  const bar = document.getElementById("can-bari");
  if (!bar) return;
  const m = maxCan(), c = can();
  bar.querySelector(".dolgu").style.width = `${(c / m) * 100}%`;
  bar.querySelector(".dolgu").style.background = c / m > 0.5 ? "#5fd068" : c / m > 0.25 ? "#ffd23f" : "#e0304a";
  bar.querySelector("b").textContent = `${c}/${m} · ${kat}. kat`;
}

// ---------------- DEMİRCİ KAAN ----------------
export function demirciDukkani(sahne) {
  const s = [];
  for (const [id, w] of Object.entries(SILAHLAR)) {
    if (id === "yumruk") continue;
    s.push(sayi(id) ? { yazi: `${w.ikon} ${w.ad} ✓${Durum.kayit.silah === id ? " (elinde)" : " · kuşan"}`, fn: () => { Durum.kayit.silah = id; durumKaydet(); UI.bildirim(`${w.ad} kuşandın ⚔️`); demirciDukkani(sahne); } }
      : { yazi: `${w.ikon} ${w.ad} · hasar ${w.hasar}${w.uzak ? " · uzaktan" : ""} — ${w.fiyat} ₺`, fn: () => satinAl(sahne, id, w.fiyat, () => { Durum.kayit.silah = id; }) });
  }
  for (const [id, z] of Object.entries(ZIRHLAR)) {
    s.push(sayi(id) ? { yazi: `${z.ikon} ${z.ad} ✓${Durum.kayit.zirh === id ? " (üstünde)" : " · giy"}`, fn: () => { Durum.kayit.zirh = id; durumKaydet(); UI.bildirim(`${z.ad} giydin 🛡️`); demirciDukkani(sahne); } }
      : { yazi: `${z.ikon} ${z.ad} · +${z.can} can — ${z.fiyat} ₺`, fn: () => satinAl(sahne, id, z.fiyat, () => { Durum.kayit.zirh = id; Durum.kayit.can = maxCan(); }) });
  }
  const madenler = Object.keys(MADENLER).filter((id) => sayi(id));
  if (madenler.length) {
    const toplam = madenler.reduce((a, id) => a + MADENLER[id].satis * sayi(id), 0);
    s.unshift({ yazi: `💰 Madenlerimi sat — ${toplam} ₺`, fn: () => { for (const id of madenler) sil(id, sayi(id)); paraEkle(toplam); durumKaydet(); efekt("para"); UI.bildirim(`Kaan hepsini aldı +${toplam} ₺ 💰`); } });
  }
  UI.menuAc(`Demirci Kaan ⚒️ · Elinde: ${silah().ad} · Can ${can()}/${maxCan()} · ${Durum.kayit.para} ₺`, s);
}

function satinAl(sahne, id, fiyat, sonra) {
  if (Durum.kayit.para < fiyat) { efekt("hata"); return UI.bildirim("Paran yetmiyor 💸"); }
  paraEkle(-fiyat);
  ekle(id);
  sonra?.();
  durumKaydet(); Ag.kayitGonder(Durum.kayit);
  efekt("para");
  UI.bildirim("Hayırlı olsun! ⚒️");
  demirciDukkani(sahne);
}

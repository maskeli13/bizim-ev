// ============================================================
//  YAN GÖREVLER ❗ — Şehirde yürürken yanından geçtiğin biri
//  %5 ihtimalle seni durdurup bir iş ister:
//    🎣 balık getir · 🧺 bahçe ürünü getir · 📦 paket götür · 🐱 kayıp kediyi bul
//  Aynı anda bir yan görev olur; 📋 panelinde görünür.
//  Kayıt: Durum.kayit.yanGorev
// ============================================================
import { Durum, paraEkle, ihtiyacEkle, durumKaydet } from "./durum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { BALIKLAR, balikVarMi, ortamBilgisi } from "./baliklar.js";
import { BITKILER } from "./bahce.js";
import { sayi, sil } from "./envanter.js";
import { gorevIlerle } from "./gorevler.js";

const SANS = 0.05;
const BEKLEME = 45000; // aynı kişi en erken bu kadar sonra tekrar durdurur
const ISIMLER = ["Selin", "Murat", "Gizem", "Emre", "Nazlı", "Oğuz", "Ceren", "Barış", "İpek", "Tolga", "Nehir", "Kaan"];
const YERLER = [
  { harita: "sinema", ad: "sinemadaki", kapi: "sinema:kapi" },
  { harita: "kafe", ad: "kafedeki", kapi: "kafe:kapi" },
  { harita: "market", ad: "marketteki", kapi: "market:kapi" },
  { harita: "avm", ad: "AVM'deki", kapi: "avm:kapi" },
  { harita: "disci", ad: "dişçideki", kapi: "disci:kapi" },
  { harita: "galeri", ad: "galerideki", kapi: "galeri:kapi" },
];
const KEDI_ADLARI = ["Pamuk", "Boncuk", "Fındık", "Mırmır", "Zeytin", "Tarçın"];

let sayac = 0;
const aktif = () => Durum.kayit?.yanGorev || null;

function kaydet() { durumKaydet(); Ag.kayitGonder(Durum.kayit); }

// Rastgele bir görev üret
function gorevUret(veren) {
  const r = Math.random();
  const ortam = ortamBilgisi();
  if (r < 0.3) {
    const adaylar = BALIKLAR.filter((b) => b.seviye <= 1 && balikVarMi(b, ortam));
    const b = Phaser.Utils.Array.GetRandom(adaylar.length ? adaylar : BALIKLAR.slice(0, 3));
    return { tur: "balik", veren, esya: `balik_${b.id}`, ad: b.ad, odul: b.fiyat * 2 + 40,
      laf: `Akşam misafirim var, bir ${b.ad.toLocaleLowerCase("tr")} bulabilir misin? Gölde çıkıyormuş 🎣` };
  }
  if (r < 0.55) {
    const [id, b] = Phaser.Utils.Array.GetRandom(Object.entries(BITKILER).slice(0, 4));
    const ad = b.ad.replace(/\s*\p{Extended_Pictographic}.*$/u, "");
    return { tur: "urun", veren, esya: `urun_${id}`, ad, odul: b.satis * 2 + 30,
      laf: `Pasta yapacağım ama ${ad.toLocaleLowerCase("tr")} bitmiş! Bahçenizden getirebilir misin? 🧺` };
  }
  if (r < 0.8) {
    const y = Phaser.Utils.Array.GetRandom(YERLER);
    return { tur: "paket", veren, harita: y.harita, yer: y.ad, odul: 90,
      laf: `Şu paketi ${y.ad} arkadaşıma götürür müsün? Ben yetişemiyorum 📦` };
  }
  const kedi = Phaser.Utils.Array.GetRandom(KEDI_ADLARI);
  return { tur: "kedi", veren, kedi, tip: Phaser.Utils.Array.GetRandom(["kedi_hugo", "kedi_angel", "kedi_rengy", "kedi_summer"]), odul: 120,
    laf: `Kedim ${kedi} kayboldu 😢 Şehirde bir yerlerde olmalı, görürsen dokun ona!` };
}

export function yanGorevYazi(g) {
  if (g.tur === "balik" || g.tur === "urun") return `${g.tur === "balik" ? "🎣" : "🧺"} ${g.veren} için bir ${g.ad.toLocaleLowerCase("tr")} getir`;
  if (g.tur === "paket") return `📦 Paketi ${g.yer} arkadaşa götür (${g.veren})`;
  return `🐱 Kayıp kedi ${g.kedi} · ${g.veren} arıyor`;
}

// Her karede (haritaSahnesi.update) çağrılır
export function yanGorevGuncelle(sahne, dt) {
  if (!Durum.kayit || sahne.def.ad !== "sehir") return;
  if (sahne.kayipKedi) kediGuncelle(sahne, dt);
  sayac -= dt;
  if (sayac > 0) return;
  sayac = 1200;
  if (aktif() || sahne.ben.arac || sahne.ben.eylem || sahne._yanGorevSoruluyor) return;
  const simdi = sahne.time.now;
  for (const npc of sahne.npcler) {
    if (npc.sabit || npc.konusuyor > 0) continue;
    if (Math.hypot(npc.x - sahne.ben.x, npc.y - sahne.ben.y) > 30) continue;
    if (npc._yanGorevZaman && simdi - npc._yanGorevZaman < BEKLEME) continue;
    npc._yanGorevZaman = simdi;
    if (Math.random() < SANS) return durdur(sahne, npc);
  }
}

export function durdur(sahne, npc) {
  sahne._yanGorevSoruluyor = true;
  npc.durdur();
  npc.konusuyor = 10000;
  sahne.ben.durdur();
  const dx = sahne.ben.x - npc.x, dy = sahne.ben.y - npc.y;
  npc.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
  const unlem = sahne.add.text(npc.x, npc.y - 40, "❗", { fontSize: "14px" }).setOrigin(0.5).setDepth(6000);
  sahne.tweens.add({ targets: unlem, y: unlem.y - 4, yoyo: true, repeat: 3, duration: 180, onComplete: () => unlem.destroy() });
  efekt("bildirim");
  const veren = npc.komsu?.ad || (npc.yanGorevAdi ||= Phaser.Utils.Array.GetRandom(ISIMLER));
  const g = gorevUret(veren);
  const [sx, sy] = sahne._ekrana(npc.x, npc.y - 36);
  UI.konusma(sx, sy, `${veren}: Pardon! ${g.laf}`);
  setTimeout(() => {
    UI.menuAc(`❗ ${veren} senden bir şey istiyor · Ödül: ${g.odul} ₺`, [
      { yazi: `✅ Tamam, hallederim — ${g.odul} ₺`, fn: () => kabul(sahne, npc, g) },
      { yazi: "🙅 Şimdi olmaz", fn: () => { sahne._yanGorevSoruluyor = false; npc.konusuyor = 0; } },
    ], () => { sahne._yanGorevSoruluyor = false; npc.konusuyor = 0; });
  }, 700);
}

function kabul(sahne, npc, g) {
  sahne._yanGorevSoruluyor = false;
  npc.konusuyor = 0;
  Durum.kayit.yanGorev = { ...g, baslangic: Date.now() };
  if (g.tur === "kedi") kediKur(sahne);
  kaydet();
  efekt("tamam");
  UI.bildirim(`${yanGorevYazi(g)} · 📋 panelinde görebilirsin`);
}

// Panelden ya da otomatik tamamlama
export function yanGorevBitir(mesaj) {
  const g = aktif();
  if (!g) return;
  Durum.kayit.yanGorev = null;
  paraEkle(g.odul);
  gorevIlerle("yanGorev");
  const d = (Durum.kayit.dostluk ||= {});
  d[g.veren] = (d[g.veren] || 0) + 2;
  ihtiyacEkle({ mutluluk: 10 });
  kaydet();
  efekt("para");
  UI.bildirim(`${mesaj || `${g.veren} çok sevindi!`} +${g.odul} ₺ 🎉`);
}

// 📋 panelinin üstüne eklenecek satırlar
export function yanGorevSecenekleri(geriDon) {
  const g = aktif();
  if (!g) return [];
  const s = [];
  if (g.tur === "balik" || g.tur === "urun") {
    const var_ = sayi(g.esya) > 0;
    s.push({ yazi: `${yanGorevYazi(g)} · ${g.odul} ₺${var_ ? " · ✅ çantanda var, teslim et!" : ""}`, fn: () => {
      if (!sil(g.esya)) { efekt("hata"); UI.bildirim(`Çantanda ${g.ad.toLocaleLowerCase("tr")} yok 🤔`); return geriDon?.(); }
      yanGorevBitir(`${g.ad} teslim edildi 📨 ${g.veren} çok sevindi!`);
    } });
  } else {
    s.push({ yazi: `${yanGorevYazi(g)} · ${g.odul} ₺`, fn: () => geriDon?.() });
  }
  s.push({ yazi: "🗑️ Yan görevden vazgeç", fn: () => { Durum.kayit.yanGorev = null; kaydet(); UI.bildirim("Yan görev bırakıldı"); } });
  return s;
}

// Haritaya girince: paket teslimi, kedi
export function yanGorevHaritaya(sahne) {
  const g = aktif();
  if (!g) return;
  if (g.tur === "paket" && sahne.def.ad === g.harita) setTimeout(() => yanGorevBitir(`📦 Paket teslim edildi, ${g.veren} sana teşekkür mesajı attı`), 900);
  if (g.tur === "kedi" && sahne.def.ad === "sehir") kediKur(sahne);
}

// ---------- Kayıp kedi ----------
function kediKur(sahne) {
  if (sahne.kayipKedi || !sahne.textures.exists(`evcil_${aktif().tip}`)) return;
  const plan = sahne.def.plan, adaylar = [];
  for (let r = 3; r < sahne.Y - 3; r++) for (let s = 3; s < sahne.G - 3; s++) {
    if (plan[r][s] !== "g" || !sahne.yurunebilir(s, r)) continue;
    if (Math.hypot(s * 16 - sahne.ben.x, r * 16 - sahne.ben.y) < 300) continue;
    adaylar.push([s, r]);
  }
  if (!adaylar.length) return;
  // Kedinin yeri görev boyunca sabit olsun
  const g = aktif();
  g.kare ||= Phaser.Utils.Array.GetRandom(adaylar);
  const doku = sahne.textures.get(`evcil_${g.tip}`);
  const sutun = Math.floor(doku.source[0].width / 32);
  const sp = sahne.add.sprite(g.kare[0] * 16 + 8, g.kare[1] * 16 + 15, `evcil_${g.tip}`, sutun * 3).setOrigin(0.5, 24 / 32).setDepth(g.kare[1] * 16 + 15);
  sahne.kayipKedi = { sp, sutun, t: 0 };
  sahne.events.once("shutdown", () => { sahne.kayipKedi = null; });
}

function kediGuncelle(sahne, dt) {
  const k = sahne.kayipKedi;
  k.t += dt;
  k.sp.setFrame(k.sutun * 3 + (Math.floor(k.t / 220) % 8));
}

export function kediDokunuldu(sahne, x, y) {
  const k = sahne.kayipKedi;
  if (!k || !k.sp.getBounds().contains(x, y)) return false;
  const g = aktif();
  const al = () => {
    k.sp.destroy(); sahne.kayipKedi = null;
    efekt("kalp");
    sahne.ben.ikonGoster("kalp");
    yanGorevBitir(`🐱 ${g.kedi} bulundu! ${g.veren} gelip aldı`);
  };
  const [s, r] = [Math.floor(k.sp.x / 16), Math.floor(k.sp.y / 16)];
  if (Math.hypot(sahne.ben.x - k.sp.x, sahne.ben.y - k.sp.y) < 24 || !sahne.ben.yuru([s, r + 1], al)) al();
  return true;
}

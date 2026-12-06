// ============================================================
//  EVCİL HAYVAN İŞLEMLERİ — sahiplenme (AVM pet shop), evde
//  dolaşma, sevme / mama verme / oynama, açlık ve mutluluk.
//  Hayvanlar ikinizin ortak malı (OrtakDurum.veri.evciller).
// ============================================================
import { Durum, ihtiyacEkle, paraEkle, durumKaydet, partnerAd } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { Evcil, HAYVANLAR } from "./motor/evcil.js";
import { aniKaydet } from "./anilar.js";
import { gorevIlerle } from "./gorevler.js";

const EN_FAZLA = 3;
const MAMA_PAKETI = { adet: 5, fiyat: 60 };
const AZALMA = { tokluk: 1.2, mutluluk: 0.8 }; // dakikada (sadece oyun açıkken)

// ---------- Haritadaki hayvanlar ----------
// Evde: hepsi dolaşır. Dışarıda: sadece gezmeye çıkarılan (senin ya da sevgilinin peşinde).
let partnerinEvcili = null; // sevgilinin gezdirdiği hayvanın kimliği
const gezdirilen = () => Durum.kayit.gezdirilen || null;

function burayaAitMi(sahne, veri) {
  if (sahne.def.ad === "ev") return true;
  return veri.id === gezdirilen() || (veri.id === partnerinEvcili && sahne.partner?.sprite.visible);
}

function sahibiniBagla(sahne, e) {
  if (e.veri.id === gezdirilen()) e.takipEt(sahne.ben);
  else if (e.veri.id === partnerinEvcili && sahne.partner?.sprite.visible) e.takipEt(sahne.partner);
  else e.takipEt(null);
}

function yeniEvcil(sahne, veri) {
  const takip = veri.id === gezdirilen() ? sahne.ben : veri.id === partnerinEvcili ? sahne.partner : null;
  const kare = takip?.kare || sahne._rastgeleKare(["."]);
  const e = new Evcil(sahne, veri, kare);
  sahibiniBagla(sahne, e);
  return e;
}

export function evcilleriOlustur(sahne) {
  sahne.evciller = [];
  sahne._partnerEvcil = undefined;
  if (gezdirilen() && !OrtakDurum.veri.evciller.some((v) => v.id === gezdirilen())) Durum.kayit.gezdirilen = null;
  for (const veri of OrtakDurum.veri.evciller) if (burayaAitMi(sahne, veri)) sahne.evciller.push(yeniEvcil(sahne, veri));
}

// Sevgilin hayvan sahiplendiyse, biri gezmeye çıktıysa... yeniden kur
export function evcilleriYenile(sahne) {
  if (!sahne.evciller) return;
  const eski = new Map(sahne.evciller.map((e) => [e.veri.id, e]));
  sahne.evciller = [];
  for (const veri of OrtakDurum.veri.evciller) {
    if (!burayaAitMi(sahne, veri)) continue;
    const e = eski.get(veri.id);
    if (e) { e.veri = veri; eski.delete(veri.id); sahibiniBagla(sahne, e); sahne.evciller.push(e); }
    else sahne.evciller.push(yeniEvcil(sahne, veri));
  }
  eski.forEach((e) => e.yokEt());
}

// Sevgilinin canlı verisinden: hangi hayvanı gezdiriyor?
export function partnerEvcilGuncelle(sahne, id) {
  id = id || null;
  if (sahne._partnerEvcil === id) return; // her yeni harita sahnesinde bir kez yenilenir
  sahne._partnerEvcil = id;
  partnerinEvcili = id;
  evcilleriYenile(sahne);
}

function gezmeyeCikar(sahne, e) {
  const v = e.veri;
  if (gezdirilen() === v.id) {
    Durum.kayit.gezdirilen = null;
    durumKaydet();
    UI.bildirim(sahne.def.ad === "ev" ? `${v.ad} evde kalacak 🏠` : `${v.ad} eve döndü 🏠`);
  } else {
    if (v.id === partnerinEvcili) return UI.bildirim(`${v.ad} şu an ${partnerAd()} ile geziyor 🦮`);
    Durum.kayit.gezdirilen = v.id;
    durumKaydet();
    efekt(e.tur === "kedi" ? "kalp" : "elsalla");
    UI.bildirim(`${v.ad} artık peşinden geliyor 🐾 Dışarı çıkınca da seninle`);
    ihtiyacEkle({ mutluluk: 3 });
    v.mutluluk = Math.min(100, v.mutluluk + 5);
  }
  evcilleriYenile(sahne);
}

// ---------- Her kare ----------
let kayitSayaci = 10000;
export function evcilleriGuncelle(sahne, dt) {
  for (const e of sahne.evciller || []) e.guncelle(dt);
  const liste = OrtakDurum.veri.evciller;
  if (!liste.length) return;
  for (const v of liste) {
    v.tokluk = Math.max(0, v.tokluk - (AZALMA.tokluk * dt) / 60000);
    v.mutluluk = Math.max(0, v.mutluluk - (AZALMA.mutluluk * dt) / 60000);
  }
  kayitSayaci -= dt;
  if (kayitSayaci <= 0) { kayitSayaci = 60000; ortakKaydet(); }
}

// ---------- Dokununca ----------
export function evcilDokunuldu(sahne, x, y) {
  const e = (sahne.evciller || []).find((h) => h.icindeMi(x, y));
  if (!e) return false;
  efekt("tik");
  const v = e.veri;
  const yaz = (deger) => `${Math.round(deger)}%`;
  const ruh = v.tokluk < 25 ? "😿 çok aç!" : v.mutluluk < 30 ? "🥺 ilgi istiyor" : "😊 mutlu";
  UI.menuAc(`${v.ad} ${ruh} — Tokluk ${yaz(v.tokluk)} · Mutluluk ${yaz(v.mutluluk)}`, [
    { yazi: "Sev 🤍", fn: () => yaninaGit(sahne, e, () => sev(sahne, e)) },
    { yazi: `Mama ver 🍖 (${OrtakDurum.veri.esyalar.mama} öğün var)`, fn: () => yaninaGit(sahne, e, () => mamaVer(sahne, e)) },
    { yazi: "Oyna 🎾", fn: () => yaninaGit(sahne, e, () => oyna(sahne, e)) },
    { yazi: gezdirilen() === v.id ? "Eve bırak 🏠" : "Gezmeye çıkar 🦮", fn: () => gezmeyeCikar(sahne, e) },
    { yazi: "Adını değiştir ✏️", fn: () => adDegistir(v) },
  ]);
  return true;
}

function yaninaGit(sahne, e, sonra) {
  e.yol = []; e.durum = "bekle"; e.sayac = 4000;
  const [s, r] = e.kare;
  const adaylar = [[s + 1, r], [s - 1, r], [s, r + 1], [s, r - 1]];
  for (const k of adaylar) if (sahne.yurunebilir(...k) && sahne.ben.yuru(k, () => { sahne.ben.yon = yonBul(sahne.ben, e); sonra(); })) return;
  sonra();
}
const yonBul = (a, b) => {
  const dx = b.x - a.x, dy = b.y - a.y;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
};

function sev(sahne, e) {
  e.veri.mutluluk = Math.min(100, e.veri.mutluluk + 15);
  e.tepki("sev");
  ihtiyacEkle({ mutluluk: 5 });
  efekt(e.tur === "kedi" ? "kalp" : "elsalla");
  sahne.ben.ikonGoster("kalp");
  UI.bildirim(e.tur === "kedi" ? `${e.veri.ad} mırlıyor 💕` : `${e.veri.ad} kuyruğunu sallıyor 💕`);
  ortakKaydet();
}

function mamaVer(sahne, e) {
  const es = OrtakDurum.veri.esyalar;
  if (es.mama <= 0) { efekt("hata"); return UI.bildirim("Mama bitti 😿 AVM'deki pet shop'tan alabilirsin"); }
  es.mama--;
  gorevIlerle("mama");
  e.veri.tokluk = Math.min(100, e.veri.tokluk + 45);
  e.veri.mutluluk = Math.min(100, e.veri.mutluluk + 5);
  e.tepki("mama");
  efekt("yemek");
  UI.bildirim(`${e.veri.ad} afiyetle yedi 🍖 (${es.mama} öğün kaldı)`);
  ortakKaydet();
}

function oyna(sahne, e) {
  if (Durum.kayit.ihtiyac.enerji < 8) return UI.bildirim("Oynayacak enerjin yok 😴");
  e.veri.mutluluk = Math.min(100, e.veri.mutluluk + 25);
  e.veri.tokluk = Math.max(0, e.veri.tokluk - 5);
  e.tepki("oyna");
  ihtiyacEkle({ mutluluk: 8, enerji: -3 });
  efekt("pop");
  sahne.ben.ikonGoster("yildiz");
  UI.bildirim(`${e.veri.ad} ile oynadın 🎾`);
  ortakKaydet();
}

async function adDegistir(v) {
  const ad = await UI.metinSor("Yeni isim", "", v.ad);
  if (!ad) return;
  v.ad = ad.slice(0, 16);
  ortakKaydet();
  UI.bildirim(`Artık adı ${v.ad} ✨`);
}

// ---------- AVM pet shop ----------
export function hayvanDukkani(sahne) {
  const liste = OrtakDurum.veri.evciller;
  const secenekler = [{
    yazi: `Mama paketi (${MAMA_PAKETI.adet} öğün) — ${MAMA_PAKETI.fiyat} ₺`,
    fn: () => {
      if (!paraYeter(MAMA_PAKETI.fiyat)) return;
      paraEkle(-MAMA_PAKETI.fiyat);
      OrtakDurum.veri.esyalar.mama += MAMA_PAKETI.adet;
      kaydetHepsi();
      efekt("para");
      UI.bildirim(`Mama alındı 🍖 Evde ${OrtakDurum.veri.esyalar.mama} öğün var`);
    },
  }];
  if (liste.length < EN_FAZLA) {
    for (const [tip, h] of Object.entries(HAYVANLAR)) {
      secenekler.push({ yazi: `${h.tur === "kedi" ? "🐱" : "🐶"} ${h.ad} sahiplen — ${h.fiyat} ₺`, fn: () => sahiplen(tip, h) });
    }
  }
  const baslik = liste.length >= EN_FAZLA
    ? `Pet shop 🐾 Evinizde ${liste.length} hayvan var, daha fazlasına yer yok 🙂`
    : "Pet shop 🐾 Bir dost sahiplen, eve gelince seni bekliyor olacak";
  UI.menuAc(baslik, secenekler);
}

async function sahiplen(tip, h) {
  if (!paraYeter(h.fiyat)) return;
  const oneri = h.isimler[Math.floor(Math.random() * h.isimler.length)];
  const ad = await UI.metinSor(`Yeni ${h.tur === "kedi" ? "kedinizin" : "köpeğinizin"} adı ne olsun?`, "Evde sizi bekliyor olacak 🏡", oneri);
  if (!ad) return;
  if (!paraYeter(h.fiyat)) return;
  paraEkle(-h.fiyat);
  OrtakDurum.veri.evciller.push({ id: Date.now().toString(36), tip, ad: ad.slice(0, 16), tokluk: 70, mutluluk: 80 });
  aniKaydet("evcil", ad.slice(0, 16));
  OrtakDurum.veri.esyalar.mama += 3; // yanında hediye mama
  kaydetHepsi();
  efekt("tamam");
  UI.bildirim(`${ad.slice(0, 16)} artık sizin! 🎉 Yanında 3 öğün mama hediye`);
}

function paraYeter(fiyat) {
  if (Durum.kayit.para >= fiyat) return true;
  efekt("hata");
  UI.bildirim(`Paran yetmiyor 💸 (${fiyat} ₺ lazım) Bir işte çalışıp para kazanabilirsin`);
  return false;
}

function kaydetHepsi() {
  durumKaydet();
  Ag.kayitGonder(Durum.kayit);
  ortakKaydet();
}

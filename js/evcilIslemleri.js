// ============================================================
//  EVCİL HAYVAN İŞLEMLERİ — sahiplenme (AVM pet shop), evde
//  dolaşma, sevme / mama verme / oynama, açlık ve mutluluk.
//  Hayvanlar ikinizin ortak malı (OrtakDurum.veri.evciller).
// ============================================================
import { Durum, ihtiyacEkle, paraEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { Evcil, HAYVANLAR } from "./motor/evcil.js";
import { aniKaydet } from "./anilar.js";

const EN_FAZLA = 3;
const MAMA_PAKETI = { adet: 5, fiyat: 60 };
const AZALMA = { tokluk: 1.2, mutluluk: 0.8 }; // dakikada (sadece oyun açıkken)

// ---------- Evde hayvanları oluştur ----------
export function evcilleriOlustur(sahne) {
  sahne.evciller = [];
  if (sahne.def.ad !== "ev") return;
  for (const veri of OrtakDurum.veri.evciller) {
    sahne.evciller.push(new Evcil(sahne, veri, sahne._rastgeleKare(["."])));
  }
}

// Sevgilin hayvan sahiplendiyse (ortak durum değişti) yeniden kur
export function evcilleriYenile(sahne) {
  if (!sahne.evciller) return;
  const eski = new Map(sahne.evciller.map((e) => [e.veri.id, e]));
  sahne.evciller = [];
  if (sahne.def.ad !== "ev") return eski.forEach((e) => e.yokEt());
  for (const veri of OrtakDurum.veri.evciller) {
    const e = eski.get(veri.id);
    if (e) { e.veri = veri; eski.delete(veri.id); sahne.evciller.push(e); }
    else sahne.evciller.push(new Evcil(sahne, veri, sahne._rastgeleKare(["."])));
  }
  eski.forEach((e) => e.yokEt());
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
  if (kayitSayaci <= 0) { kayitSayaci = 10000; ortakKaydet(); }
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

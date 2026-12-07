// ============================================================
//  BEBEK — Bebek sahibi olma, gerçek zamanla 3 saatte doğum,
//  mama / bez / sevgi bakımı.
//
//  OrtakDurum.veri.bebek:
//    { durum: "hamile", baslangic, dogum }            (zamanlar ms)
//    { durum: "dogdu", ad, cinsiyet, tokluk, temizlik, mutluluk, dogum }
//
//  Doğum zamanı GERÇEK saatle işler (oyun kapalıyken de).
//  Bebeğin ihtiyaçları ise sadece oyun açıkken azalır.
// ============================================================
import { Durum, ihtiyacEkle, durumKaydet, partnerAd, benimAd } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { sekillerdenDoku, kutu } from "./grafik/evCiz.js";
import { KONTUR } from "./grafik/renk.js";
import { aniKaydet } from "./anilar.js";

export const HAMILELIK_SURESI = 3 * 60 * 60 * 1000; // 3 saat
// 🧪 test modunda (?hile=1) bekleme yok: birkaç saniyede doğar. YAYINDAN ÖNCE KALDIR
const HILE = new URLSearchParams(location.search).has("hile");
const AZALMA = { tokluk: 2, temizlik: 1.5, mutluluk: 1 }; // dakikada
const BESIK = { x: 352, y: 96, alan: [21, 4, 2, 2], yer: [22, 6] }; // evde beşiğin yeri
const simdi = () => Date.now() + (Ag.saatFarki || 0);
const $ = (s) => document.querySelector(s);

// ---------- Çizimler ----------
export function bebekDokulari(sahne) {
  const S = (ad, w, h, l) => sekillerdenDoku(sahne, ad, w, h, l);
  S("besik", 32, 30, [
    ...kutu(1, 8, 30, 16, "#f4e4c8"), [3, 10, 26, 2, "#ffffff"],
    [0, 4, 2, 22, KONTUR], [30, 4, 2, 22, KONTUR], [1, 5, 1, 20, "#c89a6a"], [30, 5, 1, 20, "#c89a6a"],
    ...[6, 11, 16, 21, 26].map((x) => [x, 12, 1, 11, "#c89a6a"]),
    [2, 24, 3, 6, KONTUR], [27, 24, 3, 6, KONTUR], [3, 25, 1, 4, "#a87a4a"], [28, 25, 1, 4, "#a87a4a"],
  ]);
  for (const [cins, renk] of [["kiz", "#ff9fc0"], ["erkek", "#8fc0ff"]]) {
    S(`bebek_${cins}`, 14, 10, [
      [3, 0, 8, 7, KONTUR], [4, 1, 6, 5, "#ffd9be"], [5, 3, 1, 1, KONTUR], [8, 3, 1, 1, KONTUR], [6, 5, 2, 1, "#e88a8a"],
      [0, 5, 14, 5, KONTUR], [1, 6, 12, 3, renk], [2, 6, 10, 1, "#ffffff"],
    ]);
  }
}

// ---------- Teklif: "Bebek yapalım mı?" ----------
export function bebekTeklifEdilebilir(sahne) {
  return sahne.def.ad === "ev" && !OrtakDurum.veri.bebek;
}
export function bebekTeklifEt(sahne) {
  efekt("kalp");
  UI.bildirim(`${partnerAd()} ile konuştun… 💕`);
  if (Ag.yerel) return sahne.time.delayedCall(1200, () => hamilelikBasla(sahne, true));
  Ag.olayGonder({ tip: "bebekTeklif", harita: sahne.def.ad });
}
// Sevgilin teklif etti
export function bebekTeklifiGeldi(sahne) {
  efekt("kalp");
  UI.menuAc(`${partnerAd()} bir bebeğimiz olsun mu diye soruyor 👶💕`, [
    { yazi: "Evet! 💕", fn: () => { hamilelikBasla(sahne, true); Ag.olayGonder({ tip: "bebekEvet", harita: sahne.def.ad }); } },
    { yazi: "Biraz daha bekleyelim", fn: () => Ag.olayGonder({ tip: "bebekHayir", harita: sahne.def.ad }) },
  ]);
}
export function hamilelikBasla(sahne, kutla) {
  if (!OrtakDurum.veri.bebek) {
    const t = simdi();
    OrtakDurum.veri.bebek = { durum: "hamile", baslangic: t, dogum: t + (HILE ? 6000 : HAMILELIK_SURESI) };
    ortakKaydet();
    aniKaydet("hamilelik");
  }
  if (kutla) {
    efekt("tamam");
    sahne.kalpYagmuru(14);
    ihtiyacEkle({ sevgi: 30, mutluluk: 20 });
    UI.bildirim(HILE ? "Bebek yolda! 🤰 (test modu: hemen doğuyor)" : "Bebek yolda! 🤰 3 saat sonra doğacak (oyun kapalı olsa da)");
  }
}

// ---------- Evde beşik ve bebek ----------
export function bebekOlustur(sahne) {
  sahne.besik = null;
  if (sahne.def.ad !== "ev") return;
  const b = OrtakDurum.veri.bebek;
  if (!b || b.durum !== "dogdu") return;
  const besik = sahne.add.image(BESIK.x, BESIK.y, "besik").setOrigin(0.5, 1).setDepth(BESIK.y);
  const bebek = sahne.add.image(BESIK.x, BESIK.y - 12, `bebek_${b.cinsiyet}`).setOrigin(0.5, 1).setDepth(BESIK.y + 0.5);
  sahne._alanEngelle(BESIK.alan);
  sahne.besik = { besik, bebek, aglamaSayac: 0 };
}

export function bebekYenile(sahne) {
  if (!sahne || sahne.def.ad !== "ev") return;
  if (!sahne.besik && OrtakDurum.veri.bebek?.durum === "dogdu") bebekOlustur(sahne);
}

// Beşiğe dokunuldu mu?
export function bebekDokunuldu(sahne, x, y) {
  const bs = sahne.besik;
  if (!bs || !bs.besik.getBounds().contains(x, y)) return false;
  const b = OrtakDurum.veri.bebek;
  const es = OrtakDurum.veri.esyalar;
  efekt("tik");
  const y_ = (v) => `${Math.round(v)}%`;
  UI.menuAc(`${b.ad} ${b.cinsiyet === "kiz" ? "👧" : "👦"} — Tokluk ${y_(b.tokluk)} · Temizlik ${y_(b.temizlik)} · Mutluluk ${y_(b.mutluluk)}`, [
    { yazi: `Mama ver 🍼 (${es.bebekMamasi} öğün)`, fn: () => yanina(sahne, () => bakim(sahne, "mama")) },
    { yazi: `Bezini değiştir 🧷 (${es.bez} bez)`, fn: () => yanina(sahne, () => bakim(sahne, "bez")) },
    { yazi: "Sev, oyna 🤍", fn: () => yanina(sahne, () => bakim(sahne, "sev")) },
    { yazi: "Adını değiştir ✏️", fn: async () => { const ad = await UI.metinSor("Bebeğin adı", "", b.ad); if (ad) { b.ad = ad.slice(0, 16); ortakKaydet(); } } },
  ]);
  return true;
}

function yanina(sahne, sonra) {
  if (!sahne.ben.yuru(BESIK.yer, () => { sahne.ben.yon = "arka"; sonra(); })) sonra();
}

function bakim(sahne, tur) {
  const b = OrtakDurum.veri.bebek, es = OrtakDurum.veri.esyalar;
  if (tur === "mama") {
    if (es.bebekMamasi <= 0) { efekt("hata"); return UI.bildirim("Bebek maması bitti 🍼 Marketten alabilirsin"); }
    es.bebekMamasi--;
    b.tokluk = Math.min(100, b.tokluk + 50);
    efekt("yemek");
    UI.bildirim(`${b.ad} karnını doyurdu 🍼 (${es.bebekMamasi} öğün kaldı)`);
  } else if (tur === "bez") {
    if (es.bez <= 0) { efekt("hata"); return UI.bildirim("Bez kalmadı 🧷 Marketten alabilirsin"); }
    es.bez--;
    b.temizlik = 100;
    efekt("pop");
    UI.bildirim(`Bez değişti, ${b.ad} mis gibi ✨ (${es.bez} bez kaldı)`);
  } else {
    b.mutluluk = Math.min(100, b.mutluluk + 25);
    ihtiyacEkle({ mutluluk: 10, sevgi: 5 });
    efekt("kalp");
    sahne.kalpYagmuru(4);
    UI.bildirim(`${b.ad} kıkırdıyor 🥰`);
  }
  sahne.ben.ikonGoster("kalp");
  ortakKaydet();
}

// ---------- Her kare ----------
let kayitSayaci = 10000, rozetSayaci = 0, dogumBakildi = false;
export function bebekGuncelle(sahne, dt) {
  const b = OrtakDurum.veri.bebek;
  rozetSayaci -= dt;
  if (rozetSayaci <= 0) { rozetSayaci = 1000; rozetGuncelle(); }
  if (!b) return;

  // Doğum zamanı geldi mi?
  if (b.durum === "hamile" && simdi() >= (HILE ? Math.min(b.dogum, b.baslangic + 6000) : b.dogum) && !dogumBakildi) {
    dogumBakildi = true;
    dogumYap(sahne);
    return;
  }
  if (b.durum !== "dogdu") return;

  for (const [ad, hiz] of Object.entries(AZALMA)) b[ad] = Math.max(0, b[ad] - (hiz * dt) / 60000);
  kayitSayaci -= dt;
  if (kayitSayaci <= 0) { kayitSayaci = 60000; ortakKaydet(); }

  // Ağlama: bir ihtiyaç çok düşükse arada bir
  const bs = sahne.besik;
  const zor = b.tokluk < 25 || b.temizlik < 25 || b.mutluluk < 20;
  if (zor) {
    if (bs) bs.bebek.y = BESIK.y - 12 - (Math.floor(sahne.time.now / 120) % 2);
    const s = bs || (sahne.bebekAglama ||= { aglamaSayac: 0 });
    s.aglamaSayac -= dt;
    if (s.aglamaSayac <= 0) {
      s.aglamaSayac = 25000;
      if (bs) efekt("aglama");
      UI.bildirim(`${b.ad} ağlıyor 😢 ${b.tokluk < 25 ? "Acıkmış 🍼" : b.temizlik < 25 ? "Bezi kirlenmiş 🧷" : "İlgi istiyor 🤍"}`);
    }
  } else if (bs) bs.bebek.y = BESIK.y - 12;
}

async function dogumYap(sahne) {
  const b = OrtakDurum.veri.bebek;
  // İki taraf aynı anda açarsa ikisi de sorabilir; ilk kaydedilen kazanır
  efekt("tamam");
  sahne.kalpYagmuru(20);
  const cinsiyet = Math.random() < 0.5 ? "kiz" : "erkek";
  const ad = await UI.metinSor(`Bebeğiniz doğdu! ${cinsiyet === "kiz" ? "Bir kız 👧" : "Bir erkek 👦"}`, "Adı ne olsun? 💕", "");
  if (OrtakDurum.veri.bebek?.durum === "dogdu") return bebekYenile(sahne); // sevgilin önce isim koydu
  Object.assign(b, {
    durum: "dogdu", ad: (ad || "Bebek").slice(0, 16), cinsiyet,
    tokluk: 80, temizlik: 100, mutluluk: 90,
  });
  // Hastaneden hediye
  OrtakDurum.veri.esyalar.bez += 5;
  OrtakDurum.veri.esyalar.bebekMamasi += 3;
  ortakKaydet();
  aniKaydet("bebek", b.ad);
  ihtiyacEkle({ mutluluk: 40, sevgi: 40 });
  durumKaydet();
  UI.bildirim(`Hoş geldin ${b.ad}! 👶 Evde beşiğinde. Hastaneden 5 bez ve 3 mama hediye`);
  bebekYenile(sahne);
}

function rozetGuncelle() {
  const el = $("#bebek-rozet");
  if (!el) return;
  const b = OrtakDurum.veri.bebek;
  if (!b) { el.hidden = true; return; }
  el.hidden = false;
  if (b.durum === "hamile") {
    const kalan = Math.max(0, b.dogum - simdi());
    const dakika = Math.ceil(kalan / 60000), sa = Math.floor(dakika / 60), dk = dakika % 60;
    el.textContent = kalan > 0 ? `🤰 ${sa ? `${sa} sa ` : ""}${dk} dk` : "🤰 Doğuyor!";
    el.title = "Bebeğin doğmasına kalan süre";
  } else {
    const en = Math.min(b.tokluk, b.temizlik, b.mutluluk);
    el.textContent = `${en < 25 ? "😢" : "👶"} ${b.ad}`;
    el.title = `Tokluk ${Math.round(b.tokluk)}% · Temizlik ${Math.round(b.temizlik)}% · Mutluluk ${Math.round(b.mutluluk)}%`;
  }
}

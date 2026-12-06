// ============================================================
//  DÜKKANLAR — Market ve kafe (şehirde binaya dokununca açılır)
//  Fiyatları buradan değiştirebilirsin.
// ============================================================
import { Durum, ihtiyacEkle, paraEkle, durumKaydet, partnerAd, yonelme } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";
import { urunSatisMenusu } from "./bahce.js";

const MARKET = [
  { ad: "Yiyecek paketi (5 öğün) 🥕", fiyat: 50, ortak: ["yiyecek", 5], mesaj: (n) => `Buzdolabına kondu 🧊 (${n} öğün)` },
  { ad: "Çiçek buketi 💐", fiyat: 40, canta: "cicek", mesaj: () => "Çiçek çantanda 💐 Sevgiline dokunup verebilirsin" },
  { ad: "Çikolata 🍫", fiyat: 25, canta: "cikolata", mesaj: () => "Çikolata çantanda 🍫 Sevgiline dokunup verebilirsin" },
  { ad: "Bebek bezi (10 adet) 🧷", fiyat: 60, ortak: ["bez", 10], mesaj: (n) => `Evde ${n} bez var` },
  { ad: "Bebek maması (5 öğün) 🍼", fiyat: 70, ortak: ["bebekMamasi", 5], mesaj: (n) => `Evde ${n} öğün bebek maması var` },
];

const KAFE = [
  { ad: "Kahve ☕", fiyat: 20, etki: { enerji: 20, mutluluk: 3 }, mesaj: "Mis gibi kahve ☕", ikon: "kahve" },
  { ad: "Çilekli pasta 🍰", fiyat: 35, etki: { aclik: 20, mutluluk: 10 }, mesaj: "Çok lezzetli 🍰", ikon: "yemek" },
  { ad: "Sıcak çikolata 🍫", fiyat: 25, etki: { enerji: 10, mutluluk: 8 }, mesaj: "İçini ısıttı 🍫", ikon: "kahve" },
];

function paraYeter(fiyat) {
  if (Durum.kayit.para >= fiyat) return true;
  efekt("hata");
  UI.bildirim(`Paran yetmiyor 💸 (${fiyat} ₺ lazım) Bir işte çalışıp para kazanabilirsin`);
  return false;
}
function kaydet() { durumKaydet(); Ag.kayitGonder(Durum.kayit); }

export function marketMenusu(sahne) {
  const es = OrtakDurum.veri.esyalar;
  const secenekler = MARKET.map((u) => ({
    yazi: `${u.ad} — ${u.fiyat} ₺`,
    fn: () => {
      if (!paraYeter(u.fiyat)) return;
      paraEkle(-u.fiyat);
      let n;
      if (u.ortak) { const [ad, adet] = u.ortak; es[ad] = (es[ad] || 0) + adet; n = es[ad]; ortakKaydet(); }
      if (u.canta) { Durum.kayit.canta[u.canta] = (Durum.kayit.canta[u.canta] || 0) + 1; }
      kaydet();
      efekt("para");
      sahne.ben.ikonGoster("para");
      UI.bildirim(u.mesaj(n));
    },
  }));
  // Bahçeden toplanan ürünler
  const sepettekiler = Object.values(OrtakDurum.veri.sepet || {}).reduce((a, x) => a + x, 0);
  secenekler.unshift({ yazi: `🧺 Bahçe ürünlerini sat${sepettekiler ? ` (${sepettekiler})` : ""}`, fn: () => urunSatisMenusu(sahne) });
  // İş: çiçekçi (marketin çiçek tezgahı)
  if (Durum.kayit.meslek === "cicekci") secenekler.unshift({ yazi: "Çiçek tezgahında mesaiye başla 💐", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "cicekci" }) });
  else secenekler.push({ yazi: "Çiçekçi olarak işe başvur 📝", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "cicekci" }) });
  UI.menuAc(`Market 🛒 Buzdolabı: ${es.yiyecek} öğün · Bez: ${es.bez} · Bebek maması: ${es.bebekMamasi}`, secenekler);
}

export function kafeMenusu(sahne) {
  const secenekler = KAFE.map((u) => ({
    yazi: `${u.ad} — ${u.fiyat} ₺`,
    fn: () => {
      if (!paraYeter(u.fiyat)) return;
      paraEkle(-u.fiyat);
      ihtiyacEkle(u.etki);
      kaydet();
      efekt("yemek");
      sahne.ben.ikonGoster(u.ikon);
      UI.bildirim(u.mesaj);
    },
  }));
  secenekler.push({
    yazi: `${yonelme(partnerAd())} kahve ısmarla 💕 — 25 ₺`,
    fn: () => {
      if (!paraYeter(25)) return;
      paraEkle(-25);
      ihtiyacEkle({ sevgi: 10 });
      kaydet();
      efekt("kalp");
      sahne.ben.ikonGoster("kalp");
      Ag.olayGonder({ tip: "kahve" });
      aniKaydet("kahve"); // harita yok: nerede olursa olsun ulaşır
      UI.bildirim(`${yonelme(partnerAd())} kahve ısmarladın ☕💕`);
    },
  });
  // İşler: barista ve kurye
  if (Durum.kayit.meslek === "barista") secenekler.unshift({ yazi: "Mesaiye başla 👩‍🍳☕", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "barista" }) });
  else secenekler.push({ yazi: "Barista olarak işe başvur 📝", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "barista" }) });
  if (Durum.kayit.meslek === "kurye") secenekler.unshift({ yazi: "Sipariş al 🛵", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "kurye" }) });
  else secenekler.push({ yazi: "Kurye olarak işe başvur 📝", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "kurye" }) });
  UI.menuAc("Kafe ☕ Ne alırsın?", secenekler);
}

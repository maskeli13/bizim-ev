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
import { ekle, sayi } from "./envanter.js";

const MARKET = [
  { ad: "Yiyecek paketi (5 öğün) 🥕", reyon: "manav", fiyat: 50, ortak: ["yiyecek", 5], mesaj: (n) => `Buzdolabına kondu 🧊 (${n} öğün)` },
  { ad: "Meyve sepeti (3 öğün) 🍎", reyon: "manav", fiyat: 30, ortak: ["yiyecek", 3], mesaj: (n) => `Buzdolabına kondu 🧊 (${n} öğün)` },
  { ad: "Kahvaltılık (peynir, ekmek, yumurta) 🧀", reyon: "manav", fiyat: 45, ortak: ["yiyecek", 4], mesaj: (n) => `Buzdolabına kondu 🧊 (${n} öğün)` },
  { ad: "Sandviç (çantaya) 🥪", reyon: "manav", fiyat: 20, envanter: ["yemek_sandvic", 1] },
  { ad: "3 elma (çantaya) 🍎", reyon: "manav", fiyat: 15, envanter: ["yemek_elma", 3] },
  { ad: "2 portakal (çantaya) 🍊", reyon: "manav", fiyat: 12, envanter: ["yemek_portakal", 2] },
  { ad: "Ekmek (çantaya) 🍞", reyon: "manav", fiyat: 8, envanter: ["yemek_ekmek", 1] },
  { ad: "Peynir (çantaya) 🧀", reyon: "manav", fiyat: 15, envanter: ["yemek_peynir", 1] },
  { ad: "Meyve suyu (çantaya) 🧃", reyon: "tatli", fiyat: 10, envanter: ["yemek_meyveSuyu", 1] },
  { ad: "Kruvasan (çantaya) 🥐", reyon: "tatli", fiyat: 15, envanter: ["yemek_kruvasan", 1] },
  { ad: "Tek gül 🌹", reyon: "cicek", fiyat: 15, canta: "cicek", mesaj: () => "Gül çantanda 🌹 Sevgiline dokunup verebilirsin" },
  { ad: "Kutu çikolata (3 adet) 🎁", reyon: "tatli", fiyat: 60, canta: "cikolata", adet: 3, mesaj: () => "3 çikolata çantanda 🍫" },
  { ad: "Çiçek buketi 💐", reyon: "cicek", fiyat: 40, canta: "cicek", mesaj: () => "Çiçek çantanda 💐 Sevgiline dokunup verebilirsin" },
  { ad: "Çikolata 🍫", reyon: "tatli", fiyat: 25, canta: "cikolata", mesaj: () => "Çikolata çantanda 🍫 Sevgiline dokunup verebilirsin" },
  { ad: "Bebek bezi (10 adet) 🧷", reyon: "bebek", fiyat: 60, ortak: ["bez", 10], mesaj: (n) => `Evde ${n} bez var` },
  { ad: "Bebek maması (5 öğün) 🍼", reyon: "bebek", fiyat: 70, ortak: ["bebekMamasi", 5], mesaj: (n) => `Evde ${n} öğün bebek maması var` },
];

const KAFE = [
  { ad: "Kahve ☕", fiyat: 20, etki: { enerji: 20, mutluluk: 3 }, mesaj: "Mis gibi kahve ☕", ikon: "kahve", paket: "yemek_kahve" },
  { ad: "Çilekli pasta 🍰", fiyat: 35, etki: { aclik: 20, mutluluk: 10 }, mesaj: "Çok lezzetli 🍰", ikon: "yemek", paket: "yemek_pasta" },
  { ad: "Sıcak çikolata 🍫", fiyat: 25, etki: { enerji: 10, mutluluk: 8 }, mesaj: "İçini ısıttı 🍫", ikon: "kahve", paket: "yemek_sicakCikolata" },
  { ad: "Kruvasan 🥐", fiyat: 18, etki: { aclik: 18, mutluluk: 4 }, mesaj: "Çıtır çıtır 🥐", ikon: "yemek", paket: "yemek_kruvasan" },
  { ad: "Sandviç 🥪", fiyat: 25, etki: { aclik: 30, mutluluk: 3 }, mesaj: "Doydum 🥪", ikon: "yemek", paket: "yemek_sandvic" },
];

function paraYeter(fiyat) {
  if (Durum.kayit.para >= fiyat) return true;
  efekt("hata");
  UI.bildirim(`Paran yetmiyor 💸 (${fiyat} ₺ lazım) Bir işte çalışıp para kazanabilirsin`);
  return false;
}
function kaydet() { durumKaydet(); Ag.kayitGonder(Durum.kayit); }

export const REYONLAR = {
  manav: { ad: "Manav 🍎", laf: "Taze taze meyve sebze! Bahçenden getirdiklerini de alırım 🧺" },
  cicek: { ad: "Çiçekçi 💐", laf: "Sevgiline çiçek mi bakmıştın? 🌹" },
  tatli: { ad: "Şekerci 🍫", laf: "Çikolatalarımız çok taze! 🍫" },
  bebek: { ad: "Bebek reyonu 🍼", laf: "Minikler için her şey burada 👶" },
};

// reyon verilirse sadece o tezgahın ürünleri (market içinde NPC'lerle), verilmezse hepsi (kasa)
export function marketMenusu(sahne, reyon) {
  const es = OrtakDurum.veri.esyalar;
  const secenekler = MARKET.filter((u) => !reyon || u.reyon === reyon).map((u) => ({
    yazi: `${u.ad} — ${u.fiyat} ₺`,
    fn: () => {
      if (!paraYeter(u.fiyat)) return;
      paraEkle(-u.fiyat);
      let n;
      if (u.ortak) { const [ad, adet] = u.ortak; es[ad] = (es[ad] || 0) + adet; n = es[ad]; ortakKaydet(); }
      if (u.envanter) { ekle(...u.envanter); n = sayi(u.envanter[0]); }
      if (u.canta) { Durum.kayit.canta[u.canta] = (Durum.kayit.canta[u.canta] || 0) + (u.adet || 1); }
      kaydet();
      efekt("para");
      sahne.ben.ikonGoster("para");
      UI.bildirim(u.mesaj ? u.mesaj(n) : `Çantana kondu 🎒 (${n} tane) Çantadan istediğin zaman ye`);
    },
  }));
  // Bahçeden toplanan ürünler (manavda)
  if (!reyon || reyon === "manav") {
    const sepettekiler = Object.values(OrtakDurum.veri.sepet || {}).reduce((a, x) => a + x, 0) + Object.entries(Durum.kayit.envanter || {}).filter(([id]) => id.startsWith("urun_")).reduce((a, [, n]) => a + n, 0);
    secenekler.unshift({ yazi: `🧺 Bahçe ürünlerini sat${sepettekiler ? ` (${sepettekiler})` : ""}`, fn: () => urunSatisMenusu(sahne) });
  }
  // İş: çiçekçi (marketin çiçek tezgahı)
  if (!reyon || reyon === "cicek") {
    if (Durum.kayit.meslek === "cicekci") secenekler.unshift({ yazi: "Çiçek tezgahında mesaiye başla 💐", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "cicekci" }) });
    else secenekler.push({ yazi: "Çiçekçi olarak işe başvur 📝", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "cicekci" }) });
  }
  const r = REYONLAR[reyon];
  const stok = reyon === "bebek" ? `Evde bez: ${es.bez} · Bebek maması: ${es.bebekMamasi}` : reyon === "cicek" || reyon === "tatli" ? `Çantanda: ${Durum.kayit.canta?.cicek || 0} çiçek · ${Durum.kayit.canta?.cikolata || 0} çikolata` : `Buzdolabı: ${es.yiyecek} öğün`;
  UI.menuAc(`${r ? r.ad : "Market 🛒"} · ${stok} · Paran: ${Durum.kayit.para} ₺`, secenekler);
}

export function kafeMenusu(sahne) {
  const paketler = KAFE.map((u) => ({
    yazi: `🎒 ${u.ad} paket — ${u.fiyat} ₺`,
    fn: () => {
      if (!paraYeter(u.fiyat)) return;
      paraEkle(-u.fiyat);
      ekle(u.paket);
      kaydet();
      efekt("para");
      UI.bildirim(`${u.ad} çantana kondu 🎒 İstediğin zaman çantadan ye`);
    },
  }));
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
  secenekler.push({ yazi: "🎒 Paket al (çantaya, sonra ye)", fn: () => UI.menuAc("Paket servis 🎒 · Çantana konur, istediğin zaman yersin", paketler) });
  UI.menuAc("Kafe ☕ Ne alırsın?", secenekler);
}

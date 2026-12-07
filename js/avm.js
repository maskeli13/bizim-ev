// ============================================================
//  AVM DÜKKANLARI — kuyumcu, hediyelik, atari salonu, kuaför,
//  yemek katı, fotoğraf kabini. Harita: haritalar/binalar.js (avm)
//  Hediyeler çantaya girer (Durum.kayit.canta) ve sevgiline verilir.
// ============================================================
import { Durum, durumKaydet, ihtiyacEkle, paraEkle, partnerAd, yonelme, benimAd } from "./durum.js";
import { esyaTanimla, ekle, sil, sayi, ESYALAR } from "./envanter.js";
import { tabakKoy } from "./mekanlar.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { selfieCek } from "./selfie.js";
import { aniKaydet } from "./anilar.js";

// Sevgiline verilebilen hediyeler: ver = verenin, al = alanın kazandığı
export const HEDIYELER = {
  pelus: { ad: "Peluş ayıcık", ikon: "🧸", fiyat: 50, ver: { sevgi: 12 }, al: { sevgi: 30, mutluluk: 15 } },
  balon: { ad: "Kalpli balon", ikon: "🎈", fiyat: 15, ver: { sevgi: 6 }, al: { sevgi: 15, mutluluk: 10 } },
  kupa: { ad: "İsimli kupa", ikon: "☕", fiyat: 35, ver: { sevgi: 8 }, al: { sevgi: 20, mutluluk: 8 } },
  kolye: { ad: "Kalpli kolye", ikon: "📿", fiyat: 300, ver: { sevgi: 20 }, al: { sevgi: 50, mutluluk: 25 } },
  bileklik: { ad: "Gümüş bileklik", ikon: "⌚", fiyat: 180, ver: { sevgi: 15 }, al: { sevgi: 40, mutluluk: 20 } },
  yuzuk: { ad: "Pırlanta yüzük", ikon: "💍", fiyat: 1500, ver: { sevgi: 60, mutluluk: 30 }, al: { sevgi: 100, mutluluk: 50 } },
};
const canta = () => (Durum.kayit.canta ||= {});
const ode = (f) => {
  if (Durum.kayit.para < f) { UI.bildirim(`Paran yetmiyor 💸 (${f} ₺ lazım)`); efekt("hata"); return false; }
  paraEkle(-f); efekt("para"); return true;
};
function hediyeAl(id, adet = 1) {
  const h = HEDIYELER[id];
  if (!ode(h.fiyat * adet)) return;
  canta()[id] = (canta()[id] || 0) + adet; durumKaydet();
  UI.bildirim(`${h.ikon} ${h.ad} çantanda! ${partnerAd()} ile yan yanayken ona dokunup verebilirsin 💕`);
}

// Sevgilinin menüsüne eklenen "… ver" seçenekleri
export function hediyeSecenekleri(sahne) {
  return Object.entries(HEDIYELER).filter(([id]) => canta()[id] > 0)
    .map(([id, h]) => ({ yazi: `${id === "yuzuk" ? "💍 Evlenme teklif et" : `${h.ad} ver ${h.ikon}`} (${canta()[id]})`, fn: () => sahne.partnereGit(id) }));
}
export const hediyeMi = (tip) => !!HEDIYELER[tip];
export function hediyeVer(tip) {
  if (!(canta()[tip] > 0)) return false;
  canta()[tip]--; durumKaydet();
  return true;
}
export function hediyeEfekti(sahne, tip, benBaslattim) {
  const h = HEDIYELER[tip];
  ihtiyacEkle(benBaslattim ? h.ver : h.al);
  const alan = benBaslattim ? sahne.partner : sahne.ben;
  if (tip === "yuzuk") {
    efekt("kalp"); sahne.kalpYagmuru(24); sahne.cameras.main.flash(400, 255, 220, 235);
    aniKaydet("teklif");
    UI.bildirim(benBaslattim ? `Diz çöktün ve ${yonelme(partnerAd())} yüzüğü uzattın… “EVET!” 💍💕` : `${partnerAd()} diz çöktü: “Benimle evlenir misin?” 💍 Tabii ki EVET! 💕`);
    return;
  }
  efekt("kalp"); sahne.kalpYagmuru(tip === "kolye" || tip === "bileklik" ? 12 : 6);
  alan.ikonGoster("kalp");
  UI.bildirim(benBaslattim ? `${yonelme(partnerAd())} ${h.ad.toLocaleLowerCase("tr")} verdin ${h.ikon}` : `${partnerAd()} sana ${h.ad.toLocaleLowerCase("tr")} verdi ${h.ikon}💕`);
}

// ---------- Kuyumcu ----------
export function kuyumcuMenusu() {
  UI.menuAc(`Kuyumcu 💍 · Paran: ${Durum.kayit.para} ₺`, ["kolye", "bileklik", "yuzuk"].map((id) => {
    const h = HEDIYELER[id];
    return { yazi: `${h.ikon} ${h.ad} — ${h.fiyat} ₺`, fn: () => hediyeAl(id) };
  }));
}

// ---------- Hediyelik ----------
export function hediyelikMenusu() {
  UI.menuAc(`Hediyelik 🎁 · Paran: ${Durum.kayit.para} ₺`, [
    ...["pelus", "balon", "kupa"].map((id) => { const h = HEDIYELER[id]; return { yazi: `${h.ikon} ${h.ad} — ${h.fiyat} ₺`, fn: () => hediyeAl(id) }; }),
    { yazi: "🍫 Kutu çikolata (3 adet) — 60 ₺", fn: () => { if (!ode(60)) return; canta().cikolata = (canta().cikolata || 0) + 3; durumKaydet(); UI.bildirim("3 çikolata çantanda 🍫"); } },
    { yazi: "💐 Çiçek buketi — 40 ₺", fn: () => { if (!ode(40)) return; canta().cicek = (canta().cicek || 0) + 1; durumKaydet(); UI.bildirim("Buket çantanda 💐"); } },
  ]);
}

// ---------- Yemek katı ----------
const YK = (id, ad, ikon, ye) => ({ id, ad, ikon, ye, tur: "yemek",
  aciklama: Object.entries(ye).map(([k, v]) => `${{ aclik: "tokluk", enerji: "enerji", mutluluk: "keyif" }[k]} +${v}`).join(" ") });
const STANDLAR = {
  burger: { baslik: "Burger 🍔", urunler: [[YK("yemek_burger", "Hamburger", "🍔", { aclik: 40, mutluluk: 6 }), 35], [YK("yemek_patates", "Patates kızartması", "🍟", { aclik: 18, mutluluk: 6 }), 18], [YK("yemek_kola", "Kola", "🥤", { enerji: 10, mutluluk: 3 }), 12]] },
  durum: { baslik: "Dürümcü 🌯", urunler: [[YK("yemek_durum", "Tavuk dürüm", "🌯", { aclik: 42, mutluluk: 5 }), 32], [YK("yemek_lahmacun", "Lahmacun", "🫓", { aclik: 30, mutluluk: 5 }), 25], [YK("yemek_ayran", "Ayran", "🥛", { aclik: 5, enerji: 8 }), 8]] },
  dondurma: { baslik: "Dondurmacı 🍦", urunler: [[YK("yemek_kulah", "Külah dondurma", "🍦", { aclik: 6, mutluluk: 12 }), 15], [YK("yemek_milkshake", "Milkshake", "🥤", { aclik: 10, mutluluk: 14 }), 22], [YK("yemek_waffle", "Waffle", "🧇", { aclik: 25, mutluluk: 14 }), 40]] },
};
esyaTanimla(Object.values(STANDLAR).flatMap((s) => s.urunler.map(([e]) => e)));
export function standMenusu(sahne, n) {
  const s = STANDLAR[n.stand];
  UI.menuAc(`${s.baslik} · Paran: ${Durum.kayit.para} ₺`, [
    ...s.urunler.map(([e, f]) => ({ yazi: `${e.ikon} ${e.ad} — ${f} ₺`, fn: () => { if (!ode(f)) return; ekle(e.id); durumKaydet(); UI.bildirim(`${e.ikon} ${e.ad} çantanda 🎒 Bir masaya oturup yiyebilirsin`); } })),
  ]);
}
// Masaya oturunca: çantadaki yiyeceklerden biri, ya da garsonsuz hızlı sipariş
export function yemekKatiOtur(sahne, id, yerNo) {
  const n = sahne.nesneler[id], masa = sahne.nesneler[`ykMasa${n.masa}`];
  sahne.ben.eylemBaslat(id, yerNo);
  const ye = (e) => {
    const y = { sure: 6000, tabak: [e.id.includes("kulah") || e.id.includes("waffle") || e.id.includes("milkshake") ? "tabakTatli" : "tabakYemek"] };
    sahne.ben.eylemBaslat(id, yerNo, { ad: `${e.ad} yiyorsun`, sure: y.sure, ikon: "yemek", etki: e.ye, birlikte: { sevgi: 8 } });
    tabakKoy(sahne, masa, n, y); efekt("yemek");
  };
  const cantada = Object.entries(Durum.kayit.envanter || {}).filter(([k, v]) => v > 0 && ESYALAR[k]?.tur === "yemek").map(([k]) => ESYALAR[k]);
  UI.menuAc(`Yemek katı 🍔 · Paran: ${Durum.kayit.para} ₺`, [
    ...cantada.slice(0, 6).map((e) => ({ yazi: `🎒 ${e.ikon} ${e.ad} (çantadan, ${sayi(e.id)})`, fn: () => { sil(e.id); durumKaydet(); ye(e); } })),
    ...Object.values(STANDLAR).map((s) => s.urunler[0]).map(([e, f]) => ({ yazi: `${e.ikon} ${e.ad} sipariş et — ${f} ₺`, fn: () => { if (ode(f)) ye(e); } })),
    { yazi: "🪑 Sadece oturacağım", fn: () => {} },
  ]);
}
export function avmOzel(sahne, n) {
  if (n.avm === "kuyumcu") return kuyumcuMenusu();
  if (n.avm === "hediye") return hediyelikMenusu();
  if (n.avm === "stand") return standMenusu(sahne, n);
  if (n.avm === "atari") return atariOyna(sahne, n);
  if (n.avm === "gise") return biletGisesi();
  if (n.avm === "foto") return fotoKabini(sahne);
  if (n.avm === "kuaforBilgi") return UI.bildirim("Boş bir kuaför koltuğuna otur ✂️ Saç, bakım ve manikür orada");
}

// ---------- Atari salonu ----------
const ATARI_OYUNLARI = ["kopuk", "siparisHafiza", "buketHafiza", "sulama", "patlat", "bilet", "rontgen", "cila"];
export function atariOyna(sahne, n) {
  UI.menuAc(`${n.ad || "Atari makinesi"} 🕹️ · Jeton 10 ₺ · Biletlerin: ${Durum.kayit.atariBilet || 0} 🎟️`, [
    { yazi: "🕹️ Jeton at ve oyna — 10 ₺", fn: () => {
      if (!ode(10)) return;
      const oyun = ATARI_OYUNLARI[Math.floor(Math.random() * ATARI_OYUNLARI.length)];
      sahne.ben.durdur?.();
      sahne.scene.pause();
      sahne.scene.launch("ekOyun", { oyun, kademe: 0, tur: 0, bitince: (kazanc, yildiz = 0) => {
        sahne.scene.stop("ekOyun");
        sahne.scene.resume();
        const bilet = yildiz * 4;
        Durum.kayit.atariBilet = (Durum.kayit.atariBilet || 0) + bilet;
        ihtiyacEkle({ mutluluk: 6 + yildiz * 4 });
        durumKaydet();
        efekt(yildiz ? "tamam" : "tik");
        UI.bildirim(yildiz ? `${"⭐".repeat(yildiz)} +${bilet} bilet 🎟️ (toplam ${Durum.kayit.atariBilet})` : "Olmadı… bir jeton daha? 🕹️");
      } });
    } },
  ]);
}
const ODULLER = [["pelus", 40], ["balon", 15], ["kupa", 25], ["cikolata", 10]];
export function biletGisesi() {
  const b = Durum.kayit.atariBilet || 0;
  UI.menuAc(`Bilet gişesi 🎟️ · Biletlerin: ${b}`, ODULLER.map(([id, fiyat]) => {
    const h = HEDIYELER[id] || { ad: "Çikolata", ikon: "🍫" };
    return { yazi: `${h.ikon} ${h.ad} — ${fiyat} bilet`, fn: () => {
      if ((Durum.kayit.atariBilet || 0) < fiyat) { efekt("hata"); return UI.bildirim("Biletin yetmiyor 🎟️ Biraz daha oyna!"); }
      Durum.kayit.atariBilet -= fiyat; canta()[id] = (canta()[id] || 0) + 1; durumKaydet(); efekt("pop");
      UI.bildirim(`${h.ikon} ${h.ad} kazandın! Çantanda 🎁`);
    } };
  }));
}

// ---------- Kuaför ----------
export function kuaforMenusu(sahne, id, yerNo) {
  sahne.ben.eylemBaslat(id, yerNo);
  UI.menuAc(`Kuaför ✂️ · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "💇 Saç modeli ve renkleri (dükkan)", fn: () => UI.gardiropAc(Durum.kayit.gorunum, (g) => sahne.gorunumDegisti(g), true) },
    { yazi: "🧖 Fön ve bakım — 40 ₺", fn: () => { if (!ode(40)) return; sahne.ben.eylemBaslat(id, yerNo, { ad: "Bakım", sure: 6000, ikon: "yildiz", etki: { mutluluk: 18 } }); UI.bildirim("Saçların ipek gibi oldu ✨"); } },
    { yazi: "💅 Manikür — 30 ₺", fn: () => { if (!ode(30)) return; sahne.ben.eylemBaslat(id, yerNo, { ad: "Manikür", sure: 5000, ikon: "kalp", etki: { mutluluk: 14 } }); UI.bildirim("Tırnaklar parıl parıl 💅"); } },
  ]);
}

// ---------- Fotoğraf kabini ----------
export function fotoKabini(sahne) {
  if (!ode(10)) return;
  const p = sahne.partner, b = sahne.ben;
  if (!(p?.sprite?.visible && Math.hypot(p.x - b.x, p.y - b.y) < 60)) UI.bildirim(`${partnerAd()} yanında olsa daha güzel olurdu 📸`);
  selfieCek(sahne);
}

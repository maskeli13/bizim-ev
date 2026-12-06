// ============================================================
//  ENVANTER (ÇANTA) 🎒
//  Her oyuncunun kendi çantası: Durum.kayit.envanter = { esyaId: adet }
//  Eşya tanımları ESYALAR'da (balıklar, oltalar, yemler, aletler, tohumlar…)
//  Modüller kendi eşyalarını esyaTanimla() ile ekler.
//  tur: "balik" | "cop" | "olta" | "yem" | "alet" | "tohum" | "urun"
// ============================================================
import { Durum, paraEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";

export const ESYALAR = {};
const ozelEylemler = {}; // tur → (id) => menü seçenekleri (ör. olta: "Tak")

export function esyaTanimla(liste) { for (const e of liste) ESYALAR[e.id] = e; }
export function turEylemi(tur, fn) { ozelEylemler[tur] = fn; }

export const envanter = () => (Durum.kayit.envanter ||= {});
export const sayi = (id) => envanter()[id] || 0;

function kaydet() {
  durumKaydet();
  Ag.kayitGonder(Durum.kayit);
}

export function ekle(id, n = 1) {
  const e = envanter();
  e[id] = (e[id] || 0) + n;
  kaydet();
}

export function sil(id, n = 1) {
  const e = envanter();
  if ((e[id] || 0) < n) return false;
  e[id] -= n;
  if (e[id] <= 0) delete e[id];
  kaydet();
  return true;
}

const TUR_SIRASI = ["olta", "yem", "alet", "tohum", "balik", "urun", "cop"];
const TUR_ADI = { olta: "Oltalar", yem: "Yemler", alet: "Aletler", tohum: "Tohumlar", balik: "Balıklar", urun: "Ürünler", cop: "Çöpler" };

// Çanta menüsü (HUD'daki 🎒 düğmesi)
export function cantaAc() {
  const e = envanter();
  const idler = Object.keys(e).filter((id) => ESYALAR[id] && e[id] > 0)
    .sort((a, b) => TUR_SIRASI.indexOf(ESYALAR[a].tur) - TUR_SIRASI.indexOf(ESYALAR[b].tur) || (ESYALAR[b].satis || 0) - (ESYALAR[a].satis || 0));
  const secenekler = idler.map((id) => {
    const t = ESYALAR[id];
    const takili = (t.tur === "olta" && Durum.kayit.olta === id) || (t.tur === "yem" && Durum.kayit.yem === id);
    const adet = t.tur === "olta" || t.tur === "alet" ? "" : ` ×${e[id]}`;
    return { yazi: `${t.resim ? "" : `${t.ikon} `}${t.ad}${adet}${takili ? " ✓" : ""}`, resim: t.resim, fn: () => esyaMenusu(id) };
  });
  const c = Durum.kayit.canta || {};
  if (c.cicek) secenekler.push({ yazi: `🌹 Çiçek ×${c.cicek} (sevgiline dokunup ver)`, fn: cantaAc });
  if (c.cikolata) secenekler.push({ yazi: `🍫 Çikolata ×${c.cikolata} (sevgiline dokunup ver)`, fn: cantaAc });
  const satilik = idler.filter((id) => ["balik", "cop", "urun"].includes(ESYALAR[id].tur) && ESYALAR[id].satis);
  // tur sırası: aletler, tohumlar...
  if (satilik.length) {
    const toplam = satilik.reduce((a, id) => a + ESYALAR[id].satis * e[id], 0);
    secenekler.push({ yazi: `💰 Balık ve ürünlerin hepsini sat — ${toplam} ₺`, fn: () => { for (const id of satilik) sat(id, e[id], true); efekt("para"); UI.bildirim(`Hepsi satıldı +${toplam} ₺ 💰`); kaydet(); } });
  }
  if (!secenekler.length) secenekler.push({ yazi: "🎒 Çantan boş. Balık tut, Necla'dan tohum ve alet al!", fn: () => {} });
  UI.menuAc(`Çantam 🎒 · ${idler.length} çeşit eşya`, secenekler);
}

function sat(id, n, sessiz = false) {
  const t = ESYALAR[id];
  if (!sil(id, n)) return;
  paraEkle(t.satis * n);
  if (!sessiz) { efekt("para"); UI.bildirim(`${t.ad} satıldı +${t.satis * n} ₺ 💰`); }
}

function esyaMenusu(id) {
  const t = ESYALAR[id], n = sayi(id);
  if (!n) return cantaAc();
  const s = [];
  if (ozelEylemler[t.tur]) s.push(...ozelEylemler[t.tur](id));
  if (t.yenir) s.push({ yazi: "🧊 Buzdolabına koy (+1 öğün)", fn: () => { if (!sil(id)) return; OrtakDurum.veri.esyalar.yiyecek = (OrtakDurum.veri.esyalar.yiyecek || 0) + 1; ortakKaydet(); efekt("pop"); UI.bildirim(`${t.ad} buzdolabına kondu 🧊`); esyaMenusu(id); } });
  if (t.satis && t.tur !== "olta" && t.tur !== "alet") {
    s.push({ yazi: `💰 1 tane sat — ${t.satis} ₺`, fn: () => { sat(id, 1); esyaMenusu(id); } });
    if (n > 1) s.push({ yazi: `💰 Hepsini sat (${n}) — ${t.satis * n} ₺`, fn: () => { sat(id, n); cantaAc(); } });
  }
  s.push({ yazi: "◀ Çantaya dön", fn: cantaAc });
  UI.menuAc(`${t.ikon} ${t.ad} · ${t.aciklama || `Çantanda ${n} tane`}`, s);
}

// HUD'a 🎒 düğmesi
export function cantaDugmesiKur() {
  if (document.getElementById("canta-dugmesi")) return;
  const b = document.createElement("button");
  b.id = "canta-dugmesi";
  b.setAttribute("aria-label", "Çanta");
  b.textContent = "🎒";
  b.onclick = (e) => { e.stopPropagation(); efekt("tik"); cantaAc(); };
  const ayar = document.getElementById("gorev-dugmesi");
  ayar.parentNode.insertBefore(b, ayar);
}

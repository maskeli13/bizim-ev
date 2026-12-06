// ============================================================
//  14 ŞUBAT 💝 — Sevgililer Günü'ne özel
//  O gün: her yerde kalpler uçuşur, evde yatağın yanında bir
//  hediye kutusu belirir (içindeki mesaj ayarlar.js'te).
//  Denemek için adrese ?tarih=02-14 ekle.
// ============================================================
import { AYARLAR } from "./ayarlar.js";
import { Durum, partnerAd, ayrilma, ihtiyacEkle, durumKaydet, depo } from "./durum.js";
import { efekt } from "./ses.js";
import { sekillerdenDoku, kutu } from "./grafik/evCiz.js";
import { aniKaydet } from "./anilar.js";

const TARIH_PARAM = new URLSearchParams(location.search).get("tarih");

export function sevgililerGunuMu() {
  if (TARIH_PARAM) return TARIH_PARAM === "02-14";
  const t = new Date();
  return t.getMonth() === 1 && t.getDate() === 14;
}

export function sevgililerDokulari(sahne) {
  sekillerdenDoku(sahne, "hediyeKutusu", 16, 16, [
    ...kutu(1, 5, 14, 11, "#e0304a"),
    ...kutu(0, 3, 16, 4, "#ff4d6d"),
    [7, 3, 2, 13, "#ffd23f"],
    [3, 0, 4, 3, "#ffd23f"], [9, 0, 4, 3, "#ffd23f"], [6, 1, 4, 2, "#2b2a3d"],
  ]);
}

// Kalp yağmuru (ekrana sabit, yavaşça süzülür)
export function sevgililerKur(sahne) {
  if (!sevgililerGunuMu()) return;
  const W = sahne.scale.width;
  sahne.add.particles(0, 0, "ikon_kalp", {
    x: { min: -W * 0.3, max: W * 1.3 }, y: -10,
    lifespan: 10000, speedY: { min: 12, max: 24 }, speedX: { min: -8, max: 8 },
    scale: { min: 0.5, max: 1 }, alpha: { start: 0.9, end: 0.3 }, rotate: { min: -20, max: 20 },
    frequency: 450,
  }).setScrollFactor(0).setDepth(4500);
  aniKaydet("sevgililer", String(new Date().getFullYear()));
}

const $ = (s) => document.querySelector(s);
export function hediyeAc(sahne) {
  const mesaj = (AYARLAR.sevgililerSurprizi || {})[Durum.benimId]?.trim();
  const metin = mesaj || `Sevgililer Günün kutlu olsun! 💝\nBu evi, bu şehri, bu oyunu seninle paylaşmak çok güzel.\nİyi ki varsın.`;
  $("#mektup-kimden").textContent = `🎁 ${ayrilma(partnerAd())} sürpriz`;
  $("#mektup-tarih").textContent = "14 Şubat";
  $("#mektup-metin").textContent = metin;
  $("#mektup-imza").textContent = `— ${partnerAd()} 💕`;
  for (const id of ["mektup-onceki", "mektup-sonraki", "mektup-cevap"]) $("#" + id).hidden = true;
  $("#mektup-kapat").onclick = () => {
    efekt("tik");
    $("#mektup").hidden = true;
    for (const id of ["mektup-onceki", "mektup-sonraki", "mektup-cevap"]) $("#" + id).hidden = false;
  };
  $("#mektup").hidden = false;
  efekt("tamam");
  sahne.kalpYagmuru(16);
  const yil = String(new Date().getFullYear());
  if (depo.al("hediyeAcildi") !== yil) {
    depo.yaz("hediyeAcildi", yil);
    ihtiyacEkle({ sevgi: 50, mutluluk: 40 });
    durumKaydet();
  }
}

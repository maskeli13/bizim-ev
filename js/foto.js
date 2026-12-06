// ============================================================
//  FOTOĞRAF ÇERÇEVESİ — Evin duvarındaki çerçeveye gerçek
//  bir fotoğrafınızı koyun 📷
//
//  Fotoğraf iPad'den seçilir, oyunda piksel piksel (24x18)
//  görünür; çerçeveye dokunup "Fotoğrafa bak" deyince büyük
//  hali açılır. İkinizde de aynı fotoğraf görünür (Firebase /foto).
// ============================================================
import { Durum, depo, benimAd, partnerAd, ihtiyacEkle, durumKaydet } from "./durum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { sekillerdenDoku, kutu } from "./grafik/evCiz.js";
import { aniKaydet } from "./anilar.js";

const PW = 24, PH = 18; // oyundaki piksel fotoğraf
const CW = PW + 4, CH = PH + 4; // çerçeve
const $ = (s) => document.querySelector(s);

export const Foto = { veri: null };

export function fotoYukle() {
  try { Foto.veri = JSON.parse(depo.al("foto") || "null"); } catch { Foto.veri = null; }
}

// Sevgilinden (Firebase'den) gelen fotoğraf
export function fotoGeldi(v, sahne) {
  if (v === null && Foto.veri) { Foto.veri = null; depo.sil("foto"); cerceveGuncelle(sahne); return; } // sıfırlandı
  if (!v || (Foto.veri && (v.zaman || 0) <= (Foto.veri.zaman || 0))) return;
  const yeniMi = v.kim !== Durum.benimId;
  Foto.veri = v;
  depo.yaz("foto", JSON.stringify(v));
  cerceveGuncelle(sahne);
  if (yeniMi) UI.bildirim(`📷 ${partnerAd()} evdeki çerçeveye yeni bir fotoğraf koydu`);
}

// ---------- Boş çerçeve (fotoğraf yokken) ----------
export function fotoDokulari(sahne) {
  sekillerdenDoku(sahne, "fotoCerceve", CW, CH, [
    ...kutu(0, 0, CW, CH, "#8b5a3c", false),
    [2, 2, PW, PH, "#bfe3ff"],
    [2, 14, PW, 6, "#a8d8a8"],
    // iki küçük sevgili
    [8, 8, 3, 3, "#f6d0aa"], [8, 6, 3, 2, "#3b2a20"], [7, 11, 5, 5, "#e0607e"],
    [16, 8, 3, 3, "#f2c79b"], [16, 6, 3, 2, "#6b3a26"], [15, 11, 5, 5, "#5a8ad8"],
    [12, 6, 3, 1, "#ff4d6d"], [13, 7, 1, 1, "#ff4d6d"],
  ]);
}

let sonSahne = null;
export function cerceveGuncelle(sahne) {
  sahne ||= sonSahne;
  sonSahne = sahne;
  const sp = sahne?.nesneSpritelari?.fotoCerceve;
  if (!sp || !sp.scene) return;
  const v = Foto.veri;
  if (!v?.piksel) return sp.setTexture("fotoCerceve");
  const anahtar = "fotoCerceve_" + v.zaman;
  if (sahne.textures.exists(anahtar)) return sp.setTexture(anahtar);
  const img = new Image();
  img.onload = () => {
    if (!sp.scene || sahne.textures.exists(anahtar)) return;
    const c = document.createElement("canvas");
    c.width = CW; c.height = CH;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#2b2a3d"; ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = "#d4a64a"; ctx.fillRect(1, 1, CW - 2, CH - 2);
    ctx.fillStyle = "#f0c86a"; ctx.fillRect(1, 1, CW - 2, 1);
    ctx.drawImage(img, 2, 2, PW, PH);
    // camın parıltısı
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(3, 3, 1, 4); ctx.fillRect(4, 3, 2, 1);
    sahne.textures.addCanvas(anahtar, c);
    sp.setTexture(anahtar);
  };
  img.src = v.piksel;
}

// ---------- Fotoğraf seçme ve küçültme ----------
function dosyaSec() {
  return new Promise((coz) => {
    const girdi = document.createElement("input");
    girdi.type = "file";
    girdi.accept = "image/*";
    girdi.onchange = () => coz(girdi.files?.[0] || null);
    girdi.click();
  });
}

async function resimAc(dosya) {
  const url = URL.createObjectURL(dosya);
  try {
    const img = new Image();
    await new Promise((tamam, hata) => { img.onload = tamam; img.onerror = hata; img.src = url; });
    return img;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

// Ortadan 4:3 kırpıp w x h'ye küçült
function kirpKucult(img, w, h) {
  const oran = w / h, iw = img.naturalWidth, ih = img.naturalHeight;
  let sw = iw, sh = iw / oran;
  if (sh > ih) { sh = ih; sw = ih * oran; }
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
  return c;
}

// Piksel sanat görünümü: önce orta boya, sonra 24x18'e iner; renkler biraz canlanır ve sınırlanır
function piksellestir(img) {
  const ara = kirpKucult(img, PW * 4, PH * 4);
  const c = document.createElement("canvas");
  c.width = PW; c.height = PH;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(ara, 0, 0, PW, PH);
  const veri = ctx.getImageData(0, 0, PW, PH);
  const d = veri.data, adim = 24;
  for (let i = 0; i < d.length; i += 4) {
    for (let k = 0; k < 3; k++) {
      let v = d[i + k];
      v = (v - 128) * 1.12 + 128; // biraz kontrast
      d[i + k] = Math.max(0, Math.min(255, Math.round(v / adim) * adim));
    }
    d[i + 3] = 255;
  }
  ctx.putImageData(veri, 0, 0);
  return c.toDataURL("image/png");
}

export async function fotografKoy(sahne) {
  const dosya = await dosyaSec();
  if (!dosya) return;
  try {
    UI.bildirim("Fotoğraf hazırlanıyor… 📷");
    resmiCerceveyeKoy(sahne, await resimAc(dosya));
  } catch (e) {
    console.warn(e);
    efekt("hata");
    UI.bildirim("Bu fotoğraf açılamadı 😕 Başka bir tane dene");
  }
}

// Bir resmi (dosyadan ya da oyun içi fotoğraftan) çerçeveye koyar
export function resmiCerceveyeKoy(sahne, img) {
  {
    const v = {
      piksel: piksellestir(img),
      buyuk: kirpKucult(img, 480, 360).toDataURL("image/jpeg", 0.72),
      kim: Durum.benimId,
      zaman: Date.now(),
    };
    Foto.veri = v;
    depo.yaz("foto", JSON.stringify(v));
    Ag.fotoGonder(v);
    cerceveGuncelle(sahne);
    aniKaydet("foto");
    ihtiyacEkle({ mutluluk: 8, sevgi: 5 });
    durumKaydet();
    efekt("kalp");
    sahne?.ben?.ikonGoster("kalp");
    UI.bildirim(`Fotoğraf çerçevede 🖼️ ${partnerAd()} da görecek`);
  }
}

export function fotografaBak() {
  const v = Foto.veri;
  if (!v?.buyuk) return;
  $("#foto-resim").src = v.buyuk;
  const kim = v.kim === Durum.benimId ? benimAd() : partnerAd();
  $("#foto-alt").textContent = `${kim} koydu · ${new Date(v.zaman).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}`;
  $("#foto").hidden = false;
  $("#foto").onclick = () => { efekt("tik"); $("#foto").hidden = true; };
  efekt("pop");
}

export function cerceveMenusu(sahne) {
  const v = Foto.veri;
  const secenekler = [];
  if (v?.buyuk) secenekler.push({ yazi: "🔍 Fotoğrafa bak", fn: () => fotografaBak() });
  secenekler.push({ yazi: v ? "📷 Fotoğrafı değiştir" : "📷 Çerçeveye fotoğrafımızı koy", fn: () => fotografKoy(sahne) });
  UI.menuAc(v ? "Fotoğrafımız 🖼️💕" : "Boş çerçeve 🖼️ Buraya gerçek bir fotoğrafınızı koyabilirsin", secenekler);
}

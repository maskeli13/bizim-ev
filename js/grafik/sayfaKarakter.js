// ============================================================
//  KARAKTERLER — LimeZu karakter sayfaları (16x32 kareler)
//  varliklar/karakterler/<id>.png  (LimeZu Character Generator çıktısı)
//
//  Sayfa düzeni: 56 sütun x 11 satır, her kare 16x32.
//    satır 0: duruş (sağ, arka, sol, ön)  — 4 kare
//    satır 1: boşta bekleme animasyonu     — her yön 6 kare (sağ, arka, sol, ön)
//    satır 2: yürüme animasyonu            — her yön 6 kare
//
//  Gardıroptaki renk değişimi: sayfadaki saç / üst / ten renkleri
//  aşağıdaki PALETLER listesinden bulunup yeni renge boyanıyor.
// ============================================================

export const SUTUN = 56;
const KULLANILAN_SATIR = 3;
export const YON_SIRASI = { sag: 0, arka: 1, sol: 2, on: 3 };

// Her sayfadaki orijinal renkler (hex, # olmadan)
const PALETLER = {
  oyuncu1: {
    sac: ["724a40", "805449", "866150"],
    ust: ["367f82", "539b8f"],
    ten: ["ffcbb0", "f6ae9f", "f69784", "d3a38d"],
  },
  oyuncu2: {
    sac: ["8a6552", "957350", "ba8d5e"],
    ust: ["738ca8", "8fa1c8"],
    ten: ["ffcbb0", "f6ae9f", "f69784", "e0b39b", "d3a38d"],
  },
};
export const SAYFALAR = Object.keys(PALETLER);

// ---------- Renk yardımcıları ----------
const hexRgb = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
function rgbHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslRgb([h, s, l]) {
  if (!s) return [l, l, l].map((v) => Math.round(v * 255));
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255));
}

// Bir renk grubunu hedef renge taşır: açık/koyu tonlar korunur
function grupHaritasi(kaynaklar, hedefHex, harita) {
  const hsl = kaynaklar.map((h) => rgbHsl(hexRgb(h)));
  const ortL = hsl.reduce((a, x) => a + x[2], 0) / hsl.length;
  const [th, ts, tl] = rgbHsl(hexRgb(hedefHex));
  kaynaklar.forEach((h, i) => {
    const l = Math.min(0.95, Math.max(0.06, tl + (hsl[i][2] - ortL)));
    harita.set(parseInt(h, 16), hslRgb([th, ts, l]));
  });
}

// ---------- Sayfa resimlerini yükleme (oyun başlamadan önce) ----------
const resimler = {};
export function sayfalariYukle() {
  return Promise.all(SAYFALAR.map((id) => new Promise((coz, red) => {
    const img = new Image();
    img.onload = () => { resimler[id] = img; coz(); };
    img.onerror = () => red(new Error(`Karakter sayfası yüklenemedi: ${id}`));
    img.src = `varliklar/karakterler/${id}.png`;
  })));
}

// Görünüme göre boyanmış sayfayı canvas olarak döndürür
// gorunum: { sayfa: "oyuncu1", sac: "#hex"|null, ust: "#hex"|null, ten: "#hex"|null }
function boyanmisSayfa(gorunum) {
  const img = resimler[gorunum.sayfa] || resimler[SAYFALAR[0]];
  const c = document.createElement("canvas");
  // Sadece kullanılan ilk 3 satır alınır (bellek dostu)
  c.width = img.width; c.height = Math.min(img.height, KULLANILAN_SATIR * 32);
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const palet = PALETLER[gorunum.sayfa] || PALETLER[SAYFALAR[0]];
  const harita = new Map();
  for (const grup of ["sac", "ust", "ten"]) if (gorunum[grup]) grupHaritasi(palet[grup], gorunum[grup], harita);
  if (!harita.size) return c;
  const veri = ctx.getImageData(0, 0, c.width, c.height), p = veri.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const yeni = harita.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]);
    if (yeni) [p[i], p[i + 1], p[i + 2]] = yeni;
  }
  ctx.putImageData(veri, 0, 0);
  return c;
}

// Phaser dokusu üretir: "<anahtar>_sayfa", kareleri 0..(56*11-1)
// Aynı anahtar varsa önce silinir (kıyafet değişimi için).
export function karakterDokusuUret(sahneVeyaOyun, anahtar, gorunum) {
  const textures = sahneVeyaOyun.textures;
  const ad = `${anahtar}_sayfa`;
  if (textures.exists(ad)) textures.remove(ad);
  const c = boyanmisSayfa(gorunumDuzelt(gorunum));
  const doku = textures.addCanvas(ad, c);
  const satir = Math.floor(c.height / 32);
  for (let r = 0; r < satir; r++) for (let s = 0; s < SUTUN; s++) doku.add(r * SUTUN + s, 0, s * 16, r * 32, 16, 32);
}

// Kare numarası: yürüyor mu, yön, zaman (ms)
export function kareNo(yon, yuruyor, zaman) {
  const y = YON_SIRASI[yon] ?? 3;
  return yuruyor
    ? 2 * SUTUN + y * 6 + (Math.floor(zaman / 100) % 6)
    : 1 * SUTUN + y * 6 + (Math.floor(zaman / 160) % 6);
}

// Eski kayıtlardaki (kodla çizilen karakter) görünümü yeni biçime çevirir
export function gorunumDuzelt(g, varsayilanSayfa = "oyuncu1") {
  if (g && typeof g.sayfa === "string") return g;
  return { sayfa: varsayilanSayfa, sac: null, ust: null, ten: null };
}

// Rastgele görünüm (NPC'ler için)
const TENLER = [null, null, "#f2c79b", "#e0ac7e", "#c68a5c", "#8d5a3b"];
const SACLAR = ["#2a2230", "#4a3226", "#7a4a2a", "#c98b3a", "#e8d27a", "#9a9a9a", "#b0412e", "#3d2a1f"];
const RENKLER = ["#3f7fd9", "#e0607e", "#5fb35f", "#e8c03f", "#8a5fd0", "#ff8f40", "#4ab3a8", "#e8e8e8", "#444455", "#b03a48"];
export function rastgeleGorunum(rnd = Math.random) {
  const sec = (a) => a[Math.floor(rnd() * a.length)];
  return { sayfa: sec(SAYFALAR), sac: sec(SACLAR), ust: sec(RENKLER), ten: sec(TENLER) };
}

// HTML canvas'a önizleme çizer (karakter seçimi ve gardırop için)
const onizlemeOnbellek = { json: "", c: null };
export function onizlemeCiz(canvas, gorunum, yon = "on") {
  const g = gorunumDuzelt(gorunum);
  const json = JSON.stringify(g);
  if (onizlemeOnbellek.json !== json) { onizlemeOnbellek.json = json; onizlemeOnbellek.c = boyanmisSayfa(g); }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(onizlemeOnbellek.c, YON_SIRASI[yon] * 16, 0, 16, 32, 0, 0, 16, 32);
}

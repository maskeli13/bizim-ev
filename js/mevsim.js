// ============================================================
//  MEVSİMLER 🌸☀️🍂❄️ — Gerçek takvime göre (ikinizde aynı).
//  İlkbahar: Mart–Mayıs · Yaz: Haziran–Ağustos
//  Sonbahar: Eylül–Kasım · Kış: Aralık–Şubat
//  Test için adrese ?mevsim=ilkbahar|yaz|sonbahar|kis ekle.
//
//  Performans: Her şey harita açılırken BİR KEZ yapılır
//  (zemin dokusu boyanır, ağaçların dokusu/rengi değişir).
//  Her karede iş yapan tek şey küçük bir parçacık yayıcı
//  (en fazla ~30 yaprak/yaprakçık, ekrana sabit).
// ============================================================

const PARAM = new URLSearchParams(location.search).get("mevsim");

export const MEVSIMLER = {
  ilkbahar: { ad: "İlkbahar", ikon: "🌸", buyume: 1.25 },
  yaz: { ad: "Yaz", ikon: "☀️", buyume: 1.1 },
  sonbahar: { ad: "Sonbahar", ikon: "🍂", buyume: 0.85 },
  kis: { ad: "Kış", ikon: "❄️", buyume: 0.5 },
};

export function mevsim(tarih = new Date()) {
  if (PARAM && MEVSIMLER[PARAM]) return PARAM;
  const ay = tarih.getMonth() + 1;
  return ay >= 3 && ay <= 5 ? "ilkbahar" : ay >= 6 && ay <= 8 ? "yaz" : ay >= 9 && ay <= 11 ? "sonbahar" : "kis";
}
export const mevsimBilgi = () => MEVSIMLER[mevsim()];

// Zemin dokusunu (çimen kareleri) mevsime göre boyar. Harita açılırken bir kez çağrılır.
// ctx: zemin canvas'ı, cimMi(s, r): o kare çimen mi
export function zeminiBoya(ctx, G, Y, KARE, cimMi) {
  const m = mevsim();
  if (m === "ilkbahar") return;
  ctx.save();
  const boya = (islem, renk, alfa) => {
    ctx.globalCompositeOperation = islem;
    ctx.globalAlpha = alfa;
    ctx.fillStyle = renk;
    for (let r = 0; r < Y; r++) {
      // aynı satırdaki ardışık çimenleri tek dikdörtgende boya (daha az çizim çağrısı)
      let bas = -1;
      for (let s = 0; s <= G; s++) {
        const c = s < G && cimMi(s, r);
        if (c && bas < 0) bas = s;
        if (!c && bas >= 0) { ctx.fillRect(bas * KARE, r * KARE, (s - bas) * KARE, KARE); bas = -1; }
      }
    }
  };
  if (m === "yaz") boya("multiply", "#fff2a0", 0.25);
  if (m === "sonbahar") { boya("multiply", "#ffd070", 0.6); boya("source-over", "#c8a048", 0.32); }
  if (m === "kis") { boya("source-over", "#eef4ff", 0.72); boya("multiply", "#dfe8ff", 0.5); }
  ctx.restore();
}

// ---------- Ağaçlar ----------
// Mevsimlik ağaç dokuları bir kez üretilir ve önbellekte kalır (agac_kis, agac_sonbahar...)
function rgbHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}
function mevsimDokusu(sahne, doku, m, ton = 0) {
  const ad = `${doku}_${m}${ton}`;
  if (sahne.textures.exists(ad)) return ad;
  const kaynak = sahne.textures.get(doku).getSourceImage();
  const w = kaynak.width, h = kaynak.height;
  const t = sahne.textures.createCanvas(ad, w, h);
  const c = t.context;
  c.drawImage(kaynak, 0, 0);
  const veri = c.getImageData(0, 0, w, h), d = veri.data;
  const yeni = new Uint8ClampedArray(d);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    let [hu, sa, li] = rgbHsl(d[i], d[i + 1], d[i + 2]);
    const yesil = hu > 55 && hu < 175 && sa > 0.15;
    if (m === "sonbahar" && yesil) { hu = [24, 36, 14][ton] + (li - 0.4) * 30; sa = Math.min(1, sa * 1.25); }
    if (m === "kis") {
      if (yesil) { sa *= 0.22; li = Math.min(0.92, li * 1.08 + 0.08); }
      // Üstü boş olan piksellere kar
      const y = (i / 4 / w) | 0;
      const ust = y > 0 ? d[i - w * 4 + 3] : 0, ust2 = y > 1 ? d[i - w * 8 + 3] : 0;
      if (!ust) { yeni.set([246, 250, 255], i); continue; }
      if (!ust2 && yesil) { yeni.set([222, 232, 246], i); continue; }
    }
    yeni.set(hslRgb(hu, sa, li), i);
  }
  veri.data.set(yeni);
  c.putImageData(veri, 0, 0);
  t.refresh();
  return ad;
}

const AGACLAR = new Set(["agac", "agacBuyuk", "agacKucuk", "cam", "husSari", "cicekAgaci"]);
export function agacMevsimi(sahne, doku, x, y) {
  if (!AGACLAR.has(doku)) return { doku };
  const m = mevsim();
  const zar = ((x * 73856093) ^ (y * 19349663)) >>> 0;
  if (m === "sonbahar") {
    if (doku === "cam") return { doku }; // çam her mevsim yeşil
    if (doku === "cicekAgaci") return { doku: "husSari" };
    if (doku === "agac" && zar % 2) return { doku: "agacTuruncu" };
    return { doku: mevsimDokusu(sahne, doku, m, zar % 3) };
  }
  if (m === "kis") return { doku: mevsimDokusu(sahne, doku === "cicekAgaci" ? "husSari" : doku, m) };
  if (m === "yaz" && doku === "cicekAgaci") return { doku: "agac" }; // çiçekler döküldü
  return { doku };
}

function dokular(sahne) {
  if (sahne.textures.exists("yaprak")) return;
  const ciz = (ad, renkler) => {
    const d = sahne.textures.createCanvas(ad, 4, 3);
    const c = d.context;
    c.fillStyle = renkler[0]; c.fillRect(1, 0, 2, 3); c.fillRect(0, 1, 4, 1);
    c.fillStyle = renkler[1]; c.fillRect(1, 1, 1, 1);
    d.refresh();
  };
  ciz("yaprak", ["#ffffff", "#bbbbbb"]); // renk tint ile verilir
  ciz("petal", ["#ffb8d0", "#ff8fb1"]);
}

// Şehirde süzülen yapraklar (sonbahar) / çiçek yaprakları (ilkbahar)
export function mevsimKur(sahne) {
  if (sahne.def.ad !== "sehir") return;
  const m = mevsim();
  if (m !== "sonbahar" && m !== "ilkbahar") return;
  dokular(sahne);
  const W = sahne.scale.width;
  const yayici = sahne.add.particles(0, 0, m === "sonbahar" ? "yaprak" : "petal", {
    ...(m === "sonbahar" ? { tint: [0xe07a2a, 0xe8b030, 0xc8502a, 0xd89a30] } : {}),
    x: { min: -W * 0.2, max: W * 1.1 }, y: -8,
    lifespan: 11000, speedY: { min: 18, max: 34 }, speedX: { min: 6, max: 26 },
    rotate: { start: 0, end: 540 }, scale: { min: 1.2, max: 2 },
    alpha: { start: 1, end: 0.6 },
    frequency: 380, quantity: 1, maxParticles: 30,
  });
  yayici.setScrollFactor(0).setDepth(4500);
  return yayici;
}

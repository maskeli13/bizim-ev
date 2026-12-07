// ============================================================
//  HAVA DURUMU — Şehirde bazen kar, bazen yağmur yağar
//
//  Hava, tarihe ve saate göre hesaplanır (3 saatlik dilimler);
//  böylece ikinizde de aynı anda aynı hava olur.
//  Kışın (Aralık–Şubat) kar ihtimali yüksek ❄️
//  Test için adrese ?hava=kar veya ?hava=yagmur ekle.
// ============================================================
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";
import { mevsim } from "./mevsim.js";

const HAVA_PARAM = new URLSearchParams(location.search).get("hava");

// Basit, tekrarlanabilir rastgele sayı (aynı gün + dilim → aynı sonuç)
function tohumla(metin) {
  let h = 2166136261;
  for (const c of metin) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}

export function havaDurumu(tarih = new Date()) {
  if (HAVA_PARAM) return HAVA_PARAM;
  const ay = tarih.getMonth() + 1;
  const dilim = Math.floor(tarih.getHours() / 2); // 2 saatlik dilimler: hava daha sık değişir
  const r = tohumla(`${tarih.getFullYear()}-${ay}-${tarih.getDate()}-${dilim}`);
  const m = mevsim(tarih), kis = m === "kis", yaz = m === "yaz";
  if (kis) return r < 0.5 ? "kar" : r < 0.65 ? "yagmur" : "acik";
  if (yaz) return r < 0.12 ? "yagmur" : "acik";
  if (m === "sonbahar") return r < 0.4 ? "yagmur" : "acik";
  return r < 0.33 ? "yagmur" : "acik";
}

function dokular(sahne) {
  if (!sahne.textures.exists("karTanesi")) {
    const d = sahne.textures.createCanvas("karTanesi", 3, 3);
    const c = d.context;
    c.fillStyle = "#ffffff"; c.fillRect(1, 0, 1, 3); c.fillRect(0, 1, 3, 1);
    d.refresh();
  }
  if (!sahne.textures.exists("yagmurDamlasi")) {
    const d = sahne.textures.createCanvas("yagmurDamlasi", 1, 6);
    const c = d.context;
    c.fillStyle = "rgba(190,215,255,0.8)"; c.fillRect(0, 0, 1, 6);
    d.refresh();
  }
}

// İç mekanda: pencerelerin camından dışarıdaki kar/yağmur görünür
function pencereHavasi(sahne) {
  const pencereler = (sahne.def.susler || []).filter((s) => s.pencere || s.doku === "pencere");
  if (!pencereler.length) return;
  let simdiki = null, parcalar = [];
  const kur = () => {
    const hava = havaDurumu();
    if (hava === simdiki) return;
    simdiki = hava;
    parcalar.forEach((p) => p.destroy());
    parcalar = [];
    if (hava === "acik") return;
    for (const p of pencereler) {
      const [cx, cy, cw, ch] = p.cam || [p.x + 8, p.y + 3, 24, 25]; // camın perdeler arası
      const maske = sahne.make.graphics({ add: false }).fillRect(cx, cy, cw, ch);
      const kar = hava === "kar";
      const ton = sahne.add.rectangle(cx, cy, cw, ch, kar ? 0xc8d4e4 : 0x3a4a6a, kar ? 0.55 : 0.55).setOrigin(0).setDepth(1);
      const yayici = sahne.add.particles(0, 0, kar ? "karTanesi" : "yagmurDamlasi", kar
        ? { x: { min: cx - 4, max: cx + cw + 4 }, y: cy - 3, lifespan: 2600, speedY: { min: 9, max: 16 }, speedX: { min: -4, max: 4 }, scale: { min: 0.5, max: 0.9 }, frequency: 140 }
        : { x: { min: cx - 6, max: cx + cw }, y: cy - 6, lifespan: 260, speedY: { min: 110, max: 140 }, speedX: -14, alpha: { min: 0.7, max: 1 }, frequency: 22 });
      yayici.setDepth(2).setMask(maske.createGeometryMask());
      // denizlikte biriken kar
      if (kar) parcalar.push(sahne.add.rectangle(cx, cy + ch - 2, cw, 2, 0xffffff, 0.9).setOrigin(0).setDepth(3));
      parcalar.push(ton, yayici, maske);
    }
  };
  kur();
  sahne.time.addEvent({ delay: 60000, loop: true, callback: kur });
}

let sonBildirilen = null;
export function havaKur(sahne) {
  if (sahne.def.ad !== "sehir") {
    dokular(sahne);
    pencereHavasi(sahne);
    const hava = havaDurumu();
    if (hava !== "acik" && sonBildirilen !== hava) {
      sonBildirilen = hava;
      setTimeout(() => UI.bildirim(hava === "kar" ? "❄️ Dışarıda kar yağıyor! Pencereden bak" : "🌧️ Dışarıda yağmur var, içerisi sıcacık"), 1200);
    }
    return;
  }
  dokular(sahne);
  let yayici = null, sisi = null, simdiki = null;
  const W = sahne.scale.width, H = sahne.scale.height;
  const kur = () => {
    const hava = havaDurumu();
    if (hava === simdiki) return;
    simdiki = hava;
    yayici?.destroy(); sisi?.destroy();
    yayici = sisi = null;
    sahne.hava = hava;
    if (hava === "kar") {
      yayici = sahne.add.particles(0, 0, "karTanesi", {
        x: { min: -W * 0.3, max: W * 1.3 }, y: -10,
        lifespan: 9000, speedY: { min: 14, max: 30 }, speedX: { min: -10, max: 10 },
        scale: { min: 0.6, max: 1.2 }, alpha: { min: 0.6, max: 1 },
        frequency: 40, quantity: 1,
      });
      // yere hafif beyaz bir örtü
      sisi = sahne.add.rectangle(-64, -64, sahne.G * 16 + 128, sahne.Y * 16 + 128, 0xe8f0ff, 0.12).setOrigin(0).setDepth(3999);
    } else if (hava === "yagmur") {
      yayici = sahne.add.particles(0, 0, "yagmurDamlasi", {
        x: { min: -W * 0.3, max: W * 1.3 }, y: -10,
        lifespan: 1400, speedY: { min: 260, max: 340 }, speedX: -40, rotate: 8,
        alpha: { min: 0.4, max: 0.8 }, frequency: 12, quantity: 2,
      });
      sisi = sahne.add.rectangle(-64, -64, sahne.G * 16 + 128, sahne.Y * 16 + 128, 0x3a4a6a, 0.16).setOrigin(0).setDepth(3999);
    }
    // Ekrana sabit, gece örtüsünün de üstünde (kar geceleyin de parlasın)
    yayici?.setScrollFactor(0).setDepth(4500);
    if (hava === "kar") aniKaydet("kar");
    if (hava !== "acik" && sonBildirilen !== hava) {
      sonBildirilen = hava;
      setTimeout(() => UI.bildirim(hava === "kar" ? "❄️ Kar yağıyor! Şehir bembeyaz oluyor" : "🌧️ Yağmur yağıyor, ıslanmadan eve koş!"), 1200);
    }
  };
  kur();
  sahne.time.addEvent({ delay: 60000, loop: true, callback: kur });
}

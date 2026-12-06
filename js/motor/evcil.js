// ============================================================
//  EVCİL HAYVAN — Evde dolaşan kedi / köpek
//  Görseller: varliklar/evcil/<tip>.png (LimeZu Modern Farm)
//    satır 0: boşta (sağ, arka, sol, ön — 6'şar kare)
//    satır 1: yürüme (aynı düzen)
//    satır 2: uyku (8 kare)
//    satır 3: kedi: oturma (8 kare) / köpek: havlama (her yön 3 kare)
// ============================================================
import { yolBul } from "./yolBul.js";
import { KARE, kareMerkezi } from "./karakter.js";

// Sahiplenilebilecek hayvanlar
export const HAYVANLAR = {
  kedi_hugo: { tur: "kedi", ad: "Turuncu kedi", fiyat: 400, isimler: ["Tarçın", "Hugo", "Portakal", "Karamel"] },
  kedi_angel: { tur: "kedi", ad: "Üç renkli kedi", fiyat: 400, isimler: ["Boncuk", "Melek", "Pamuk", "Minnoş"] },
  kedi_rengy: { tur: "kedi", ad: "Gri kedi", fiyat: 400, isimler: ["Duman", "Füme", "Gri", "Bulut"] },
  kedi_summer: { tur: "kedi", ad: "Siyah kedi", fiyat: 400, isimler: ["Zeytin", "Gece", "Kömür", "Leo"] },
  kopek_labrador: { tur: "kopek", ad: "Labrador", fiyat: 650, isimler: ["Fındık", "Karamel", "Bal", "Max"] },
  kopek_beyaz: { tur: "kopek", ad: "Beyaz labrador", fiyat: 650, isimler: ["Pamuk", "Kar", "Süt", "Bulut"] },
  kopek_kurt: { tur: "kopek", ad: "Alman kurdu", fiyat: 700, isimler: ["Paşa", "Rex", "Kont", "Zeus"] },
};
const KARE_GENISLIGI = { kedi: 32, kopek: 48 };
const AYAK = { kedi: 24, kopek: 30 }; // karenin içinde ayakların olduğu satır

export function evcilDokulariniYukle(sahne) {
  for (const [tip, h] of Object.entries(HAYVANLAR)) {
    sahne.load.spritesheet(`evcil_${tip}`, `varliklar/evcil/${tip}.png`, { frameWidth: KARE_GENISLIGI[h.tur], frameHeight: 32 });
  }
}

const YON = { sag: 0, arka: 1, sol: 2, on: 3 };

export class Evcil {
  // veri: OrtakDurum.veri.evciller içindeki kayıt (canlı nesne; değişiklikler oraya yazılır)
  constructor(sahne, veri, kare) {
    this.sahne = sahne;
    this.veri = veri;
    this.tur = HAYVANLAR[veri.tip]?.tur || "kedi";
    [this.x, this.y] = kareMerkezi(kare);
    this.sprite = sahne.add.sprite(this.x, this.y, `evcil_${veri.tip}`, 0)
      .setOrigin(0.5, AYAK[this.tur] / 32);
    this.golge = sahne.add.ellipse(this.x, this.y, this.tur === "kedi" ? 12 : 18, 4, 0x000000, 0.18);
    this.yon = "on";
    this.yol = [];
    this.durum = "bekle"; // bekle | yuru | uyu | otur | havla
    this.sayac = 1000 + Math.random() * 2000;
    this.anim = Math.random() * 1000;
    this.hiz = this.tur === "kedi" ? 38 : 46;
  }

  get kare() { return [Math.floor(this.x / KARE), Math.floor(this.y / KARE)]; }

  git(hedef) {
    const yol = yolBul((s, r) => this.sahne.yurunebilir(s, r), this.kare, hedef, 1500);
    if (!yol || yol.length < 2) return false;
    yol.shift();
    this.yol = yol;
    this.durum = "yuru";
    return true;
  }

  // Sevince / oynayınca kısa bir tepki
  tepki(tur) {
    this.yol = [];
    this.durum = tur === "oyna" && this.tur === "kopek" ? "havla" : this.tur === "kedi" ? "otur" : "bekle";
    this.sayac = 2500;
    const ben = this.sahne.ben;
    const dx = ben.x - this.x, dy = ben.y - this.y;
    this.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
  }

  // Ne yapacağına karar verir (sayaç bitince)
  _karar() {
    const v = this.veri;
    const z = Math.random();
    if (v.tokluk < 25 || z < 0.18) { this.durum = "uyu"; this.sayac = 6000 + Math.random() * 8000; return; }
    if (z < 0.3) { this.durum = this.tur === "kedi" ? "otur" : "bekle"; this.sayac = 3000 + Math.random() * 3000; return; }
    // Sahibine doğru git ya da rastgele dolaş
    const ben = this.sahne.ben;
    let hedef;
    if (z < 0.55 && ben) {
      const [bs, br] = ben.kare;
      hedef = [bs + Phaser.Math.Between(-2, 2), br + Phaser.Math.Between(1, 2)];
    } else hedef = this.sahne._rastgeleKare(["."], this.kare, 6);
    if (!this.git(hedef)) { this.durum = "bekle"; this.sayac = 1500; }
  }

  guncelle(dt) {
    this.anim += dt;
    this.oturma = this.durum === "otur" ? (this.oturma || 0) + dt : 0;
    if (this.durum === "yuru") {
      const hedef = this.yol[0];
      if (!hedef) { this.durum = "bekle"; this.sayac = 1500 + Math.random() * 3000; }
      else {
        const [hx, hy] = kareMerkezi(hedef);
        const dx = hx - this.x, dy = hy - this.y, d = Math.hypot(dx, dy);
        const adim = (this.hiz * dt) / 1000;
        if (d <= adim) { this.x = hx; this.y = hy; this.yol.shift(); }
        else { this.x += (dx / d) * adim; this.y += (dy / d) * adim; }
        if (d > 0.5) this.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
      }
    } else {
      this.sayac -= dt;
      if (this.sayac <= 0) this._karar();
    }
    this._ciz();
  }

  _ciz() {
    const y = YON[this.yon];
    let kare;
    if (this.durum === "yuru") kare = 24 + y * 6 + (Math.floor(this.anim / 110) % 6);
    else if (this.durum === "uyu") kare = 48 + (Math.floor(this.anim / 300) % 8);
    else if (this.durum === "otur") kare = 72 + Math.min(7, Math.floor(this.oturma / 140));
    else if (this.durum === "havla") kare = 72 + y * 3 + (Math.floor(this.anim / 150) % 3);
    else kare = y * 6 + (Math.floor(this.anim / 180) % 6);
    this.sprite.setFrame(kare);
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(this.y - 1);
    this.golge.setPosition(Math.round(this.x), Math.round(this.y)).setDepth(this.y - 1.5);
  }

  icindeMi(x, y) { return this.sprite.getBounds().contains(x, y); }

  yokEt() { this.sprite.destroy(); this.golge.destroy(); }
}

// ============================================================
//  BALIK TUTMA 🎣 — Şehirdeki göletin kenarında
//
//  1) Olta atılır, şamandıra suda bekler. "!" çıkınca hemen "Çek!"e bas.
//  2) Balık kaçmaya çalışır: "Çek" düğmesini BASILI TUT, yeşil kutu
//     yukarı çıkar; bırakınca düşer. Balığı kutunun içinde tut,
//     çubuk dolunca balık senin!
// ============================================================
import { efekt } from "../ses.js";

export const BALIKLAR = [
  { id: "sazan", ad: "Sazan", ikon: "🐟", sans: 34, zorluk: 0.8, fiyat: 25 },
  { id: "levrek", ad: "Levrek", ikon: "🐠", sans: 26, zorluk: 1.0, fiyat: 40 },
  { id: "alabalik", ad: "Alabalık", ikon: "🐟", sans: 20, zorluk: 1.2, fiyat: 55 },
  { id: "yayin", ad: "Yayın balığı", ikon: "🐡", sans: 12, zorluk: 1.5, fiyat: 90 },
  { id: "altin", ad: "Altın balık", ikon: "✨🐠", sans: 6, zorluk: 1.8, fiyat: 180 },
  { id: "kalpli", ad: "Kalpli balık", ikon: "💗🐟", sans: 2, zorluk: 2.0, fiyat: 300 },
];

function balikSec() {
  let r = Math.random() * BALIKLAR.reduce((a, b) => a + b.sans, 0);
  for (const b of BALIKLAR) { r -= b.sans; if (r <= 0) return b; }
  return BALIKLAR[0];
}

export class BalikOyunu extends Phaser.Scene {
  constructor() { super("balikOyunu"); }

  init(veri) {
    this.bitti = false; // sahne yeniden kullanılıyor
    this.geriDon = veri.bitince;
    this.balik = balikSec();
    this.asama = "bekle"; // bekle | isirdi | cek | bitti
    this.tutuyor = false;
  }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.olcek = Math.max(1, Math.floor(Math.min(W / 100, H / 110)));
    const o = this.olcek;
    this.cameras.main.setBackgroundColor("#5aa8d8");
    // Su dalgaları
    this.dalgalar = [];
    for (let i = 0; i < 14; i++) {
      const d = this.add.rectangle(Math.random() * W, H * 0.25 + Math.random() * H * 0.6, (6 + Math.random() * 10) * o, o, 0xbfe6ff, 0.6);
      this.dalgalar.push(d);
    }
    // Kıyı (altta çimen ve iskele)
    this.add.rectangle(0, H * 0.86, W, H * 0.14, 0x5fb35f).setOrigin(0);
    this.add.rectangle(W * 0.35, H * 0.8, W * 0.3, H * 0.2, 0x9a6a4a).setOrigin(0);
    for (let x = W * 0.35; x < W * 0.65; x += 8 * o) this.add.rectangle(x, H * 0.8, o, H * 0.2, 0x6a4028).setOrigin(0);
    // Olta ipi ve şamandıra
    this.ip = this.add.graphics();
    this.samandira = { x: W * 0.5 + Phaser.Math.Between(-30, 30) * o / 2, y: H * 0.45 };
    this.sam = this.add.graphics();
    this.unlem = this.add.text(this.samandira.x, this.samandira.y - 14 * o, "!", { fontFamily: "monospace", fontSize: `${14 * o}px`, color: "#ffd23f", stroke: "#2b2a3d", strokeThickness: 3 * o }).setOrigin(0.5).setVisible(false);
    this.zaman = 0;
    this.isirmaZamani = 1500 + Math.random() * 3500;
    this._arayuzKur();
    efekt("su");
  }

  _arayuzKur() {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta">🎣 Gölette balık tutuyorsun</span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev">Şamandırayı izle… "!" çıkınca hemen Çek!</div>
      <div class="mini-araclar"><button class="secili" data-s="cek">🎣 Çek!</button></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    const cek = this.$('[data-s="cek"]');
    cek.addEventListener("pointerdown", (e) => { e.preventDefault(); this.tutuyor = true; this._bas(); });
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) cek.addEventListener(ev, () => (this.tutuyor = false));
  }

  _bas() {
    if (this.asama === "bekle") {
      // Erken çektin: balık ürktü, baştan bekle
      efekt("hata");
      this.$(".mini-gorev").textContent = "Çok erken! Balık ürktü 🐟💨 Biraz daha bekle…";
      this.zaman = 0;
      this.isirmaZamani = 2000 + Math.random() * 3000;
    } else if (this.asama === "isirdi") {
      efekt("cizirti");
      this._cekmeBasla();
    }
  }

  // ---------- Çekme: balığı yeşil kutuda tut ----------
  _cekmeBasla() {
    this.asama = "cek";
    this.unlem.setVisible(false);
    const W = this.scale.width, H = this.scale.height, o = this.olcek;
    const x = W * 0.86, y = H * 0.18, h = H * 0.6, w = 14 * o;
    this.cubuk = { x, y, h, w };
    this.cubukG = this.add.graphics().setDepth(10);
    const boy = h * Math.max(0.22, 0.36 - this.balik.zorluk * 0.06);
    this.kutu = { y: h * 0.5 - boy / 2, boy, hiz: 0 };
    this.balikPoz = { y: h * 0.5, hedef: h * 0.5, sayac: 600 };
    this.ilerleme = 0.3;
    this.balikYazi = this.add.text(x, y, "🐟", { fontSize: `${9 * o}px` }).setOrigin(0.5).setDepth(11);
    this.$(".mini-gorev").textContent = `Bir şey takıldı! Çek'i BASILI TUT, balığı yeşil kutuda tut`;
  }

  update(_, dt) {
    dt = Math.min(dt, 50);
    const W = this.scale.width;
    for (const d of this.dalgalar) { d.x += dt * 0.01; if (d.x > W + 20) d.x = -20; }
    this.zaman += dt;
    const o = this.olcek, s = this.samandira;
    let sy = s.y + Math.sin(this.zaman / 400) * o;
    if (this.asama === "bekle" && this.zaman > this.isirmaZamani) {
      this.asama = "isirdi";
      this.isirmaBitis = this.zaman + 900;
      this.unlem.setVisible(true);
      efekt("pop");
      this.$(".mini-gorev").textContent = "❗ ŞİMDİ! Çek!";
    }
    if (this.asama === "isirdi") {
      sy += 3 * o;
      if (this.zaman > this.isirmaBitis) {
        this.asama = "bekle";
        this.unlem.setVisible(false);
        this.zaman = 0;
        this.isirmaZamani = 2000 + Math.random() * 3000;
        this.$(".mini-gorev").textContent = "Kaçırdın, yemi yedi gitti 😅 Tekrar bekle…";
      }
    }
    // Olta ipi ve şamandıra
    const H = this.scale.height;
    this.ip.clear().lineStyle(o, 0xffffff, 0.7).lineBetween(W * 0.5, H * 0.82, s.x, sy);
    this.sam.clear();
    this.sam.fillStyle(0x2b2a3d).fillRect(s.x - 3 * o, sy - 4 * o, 6 * o, 6 * o);
    this.sam.fillStyle(0xe0304a).fillRect(s.x - 2 * o, sy - 3 * o, 4 * o, 2 * o);
    this.sam.fillStyle(0xffffff).fillRect(s.x - 2 * o, sy - 1 * o, 4 * o, 2 * o);
    this.unlem.setPosition(s.x, sy - 14 * o);
    if (this.asama === "cek") this._cekGuncelle(dt);
  }

  _cekGuncelle(dt) {
    const c = this.cubuk, k = this.kutu, b = this.balikPoz, o = this.olcek;
    // Kutu: basılıyken yukarı, değilken aşağı ivmelenir
    k.hiz += (this.tutuyor ? -0.0024 : 0.0022) * dt * c.h / 100;
    k.hiz = Phaser.Math.Clamp(k.hiz, -0.8 * c.h / 100, 0.8 * c.h / 100);
    k.y += k.hiz * dt / 10;
    if (k.y < 0) { k.y = 0; k.hiz = 0; }
    if (k.y > c.h - k.boy) { k.y = c.h - k.boy; k.hiz = 0; }
    // Balık: zorluğa göre rastgele hedeflere atılır
    b.sayac -= dt;
    if (b.sayac <= 0) { b.sayac = 500 + Math.random() * 900 / this.balik.zorluk; b.hedef = Math.random() * c.h; }
    b.y += (b.hedef - b.y) * Math.min(1, dt * 0.0011 * this.balik.zorluk);
    const icinde = b.y >= k.y && b.y <= k.y + k.boy;
    this.ilerleme = Phaser.Math.Clamp(this.ilerleme + (icinde ? 0.00026 : -0.00011 * this.balik.zorluk) * dt, 0, 1);
    // Çizim
    const g = this.cubukG;
    g.clear();
    g.fillStyle(0x2b2a3d).fillRect(c.x - c.w / 2 - 2, c.y - 2, c.w + 4, c.h + 4);
    g.fillStyle(0x1d3a5a).fillRect(c.x - c.w / 2, c.y, c.w, c.h);
    g.fillStyle(icinde ? 0x7ae07a : 0x5fb35f, 0.9).fillRect(c.x - c.w / 2, c.y + k.y, c.w, k.boy);
    // İlerleme çubuğu (yanında)
    const px = c.x + c.w / 2 + 4 * o;
    g.fillStyle(0x2b2a3d).fillRect(px - 1, c.y - 1, 4 * o + 2, c.h + 2);
    g.fillStyle(this.ilerleme > 0.7 ? 0x5fb35f : this.ilerleme > 0.3 ? 0xffd23f : 0xe0304a).fillRect(px, c.y + c.h * (1 - this.ilerleme), 4 * o, c.h * this.ilerleme);
    this.balikYazi.setPosition(c.x, c.y + b.y);
    if (this.ilerleme >= 1) this._bitir(true);
    else if (this.ilerleme <= 0) this._bitir(false);
  }

  _bitir(tuttu) {
    if (this.asama === "bitti") return;
    this.asama = "bitti";
    this.tutuyor = false;
    efekt(tuttu ? "tamam" : "hata");
    const b = this.balik;
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${tuttu ? b.ikon : "💨"}</div>
        <div>${tuttu ? `${b.ad} tuttun! ${b.id === "kalpli" ? "Çok nadir! 💗" : b.id === "altin" ? "Vay, altın balık! ✨" : "🎉"}` : "Balık kaçtı 😢"}</div>
        ${tuttu ? `<div class="dugmeler"><button data-s="sat">Sat (+${b.fiyat} ₺)</button><button data-s="ye">Buzdolabına koy (+1 öğün)</button></div>` : ""}
        <div class="dugmeler"><button data-s="bitir">Gölden ayrıl</button><button data-s="devam">Tekrar at 🎣</button></div>
      </div>`;
    let secim = tuttu ? "sat" : null;
    const secimYaz = () => kok.querySelectorAll('[data-s="sat"],[data-s="ye"]').forEach((x) => x.classList.toggle("secili", x.dataset.s === secim));
    kok.querySelectorAll('[data-s="sat"],[data-s="ye"]').forEach((x) => (x.onclick = () => { efekt("tik"); secim = x.dataset.s; secimYaz(); }));
    secimYaz();
    kok.querySelector('[data-s="bitir"]').onclick = () => { efekt("tik"); this._cik(tuttu ? b : null, secim, false); };
    kok.querySelector('[data-s="devam"]').onclick = () => { efekt("tik"); this._cik(tuttu ? b : null, secim, true); };
  }

  _cik(balik, secim, devam) {
    document.getElementById("mini").hidden = true;
    this.geriDon?.(balik, secim, devam);
  }

  vazgec() { document.getElementById("mini").hidden = true; this.geriDon?.(null, null, false); }
}

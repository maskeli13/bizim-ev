// ============================================================
//  BALIK TUTMA 🎣 — Şehirdeki göletin kenarında
//
//  1) Olta atılır, şamandıra suda bekler. "!" çıkınca hemen "Çek!"e bas.
//     İyi yem balığın daha çabuk ısırmasını sağlar.
//  2) Balık kaçmaya çalışır: "Çek" düğmesini BASILI TUT, yeşil kutu
//     yukarı çıkar; bırakınca düşer. Balığı kutunun içinde tut,
//     çubuk dolunca balık senin! İyi olta = büyük kutu.
//     Her balığın kaçış huyu farklı (sakin, atlayan, batan, yüzen…)
//  3) Bazen bir hazine sandığı çıkar: onu da kutuda tutarsan açılır 🎁
// ============================================================
import { efekt } from "../ses.js";
import { paraEkle } from "../durum.js";
import { ekle } from "../envanter.js";
import { SEVIYE_ADI } from "../baliklar.js";

const SEVIYE_RENK = ["#cfd8dc", "#7ee08a", "#6ab8ff", "#c88aff", "#ffcf4a"];

export function balikDokusu(sahne) {
  if (sahne.textures.exists("balikPiksel")) return;
  const d = sahne.textures.createCanvas("balikPiksel", 14, 8);
  const c = d.context;
  const p = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
  p(3, 2, 7, 4, "#ffffff"); p(2, 3, 1, 2, "#ffffff"); p(10, 3, 1, 2, "#ffffff");
  p(4, 1, 4, 1, "#e6e6e6"); p(4, 6, 5, 1, "#cfcfcf"); p(5, 0, 2, 1, "#d8d8d8");
  p(11, 1, 1, 6, "#d8d8d8"); p(12, 0, 2, 2, "#d8d8d8"); p(12, 6, 2, 2, "#d8d8d8"); p(11, 3, 2, 2, "#e6e6e6");
  p(4, 3, 1, 1, "#1d1626"); p(3, 5, 6, 1, "#bdbdbd");
  d.refresh();
}

export class BalikOyunu extends Phaser.Scene {
  constructor() { super("balikOyunu"); }

  init(veri) {
    this.bitti = false; // sahne yeniden kullanılıyor
    this.geriDon = veri.bitince;
    this.balik = veri.balik;
    this.olta = veri.olta || { kutu: 1, hiz: 1, kalite: 0, ad: "Olta" };
    this.yem = veri.yem || { isirma: 1, kalite: -1 };
    this.asama = "bekle"; // bekle | isirdi | cek | bitti
    this.tutuyor = false;
    this.hazine = null;
    this.hazineOdul = null;
    this.mukemmel = true;
  }

  _isirmaSuresi() { return (1800 + Math.random() * 3800) * this.yem.isirma; }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.olcek = Math.max(1, Math.floor(Math.min(W / 100, H / 110)));
    const o = this.olcek;
    balikDokusu(this);
    // Gökyüzü ve karşı kıyı
    const g = this.add.graphics();
    g.fillGradientStyle(0x9fd8ff, 0x9fd8ff, 0xcdeaff, 0xcdeaff, 1).fillRect(0, 0, W, H * 0.2);
    g.fillStyle(0x3f8a4a).fillRect(0, H * 0.17, W, H * 0.04);
    for (let x = 0; x < W; x += 18 * o) {
      const h = (10 + ((x * 7) % 13)) * o;
      g.fillStyle(0x2f6a3a).fillRect(x, H * 0.17 - h, 14 * o, h);
      g.fillStyle(0x3f8a4a).fillRect(x + 2 * o, H * 0.17 - h - 3 * o, 10 * o, 4 * o);
    }
    // Su (koyulaşan şeritler)
    const SU = [0x6ab8e0, 0x5aa8d8, 0x4a98c8, 0x3f88b8, 0x367aa8];
    SU.forEach((r, i) => g.fillStyle(r).fillRect(0, H * (0.21 + i * 0.13), W, H * 0.13 + 1));
    // Su altında gezen gölge balıklar
    this.golgeler = [];
    for (let i = 0; i < 5; i++) {
      const b = this.add.image(Math.random() * W, H * (0.35 + Math.random() * 0.4), "balikPiksel").setScale(o * 1.2).setTint(0x1d3a5a).setAlpha(0.25);
      b.hiz = (8 + Math.random() * 14) * (Math.random() < 0.5 ? -1 : 1);
      b.setFlipX(b.hiz > 0);
      this.golgeler.push(b);
    }
    // Dalgalar
    this.dalgalar = [];
    for (let i = 0; i < 18; i++) {
      const d = this.add.rectangle(Math.random() * W, H * 0.23 + Math.random() * H * 0.58, (6 + Math.random() * 10) * o, o, 0xbfe6ff, 0.6);
      this.dalgalar.push(d);
    }
    // Kıyı (altta çimen ve iskele)
    this.add.rectangle(0, H * 0.86, W, H * 0.14, 0x5fb35f).setOrigin(0);
    this.add.rectangle(W * 0.35, H * 0.8, W * 0.3, H * 0.2, 0x9a6a4a).setOrigin(0);
    for (let x = W * 0.35; x < W * 0.65; x += 8 * o) this.add.rectangle(x, H * 0.8, o, H * 0.2, 0x6a4028).setOrigin(0);
    // Olta ipi ve şamandıra
    this.ip = this.add.graphics();
    this.samandira = { x: W * 0.5 + Phaser.Math.Between(-30, 30) * o / 2, y: H * 0.45 };
    this.halka = this.add.graphics();
    this.sam = this.add.graphics();
    this.unlem = this.add.text(this.samandira.x, this.samandira.y - 14 * o, "!", { fontFamily: "monospace", fontSize: `${14 * o}px`, color: "#ffd23f", stroke: "#2b2a3d", strokeThickness: 3 * o }).setOrigin(0.5).setVisible(false);
    this.zaman = 0;
    this.isirmaZamani = this._isirmaSuresi();
    this.kipir = 0;
    this._arayuzKur();
    efekt("su");
  }

  _arayuzKur() {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta">🎣 ${this.olta.ad} · ${this.yem.id ? `${this.yem.ikon} ${this.yem.ad}` : "🪝 yemsiz"}</span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev">Şamandırayı izle… "!" çıkınca hemen Çek!</div>
      <div class="mini-araclar"><button class="secili" data-s="cek">🎣 Çek!</button></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    const cek = this.$('[data-s="cek"]');
    cek.addEventListener("pointerdown", (e) => { e.preventDefault(); this.tutuyor = true; this._bas(); });
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) cek.addEventListener(ev, () => (this.tutuyor = false));
    this._tus = (e) => { if (e.code === "Space") { e.preventDefault(); if (e.type === "keydown") { if (!this.tutuyor) { this.tutuyor = true; this._bas(); } } else this.tutuyor = false; } };
    window.addEventListener("keydown", this._tus);
    window.addEventListener("keyup", this._tus);
    this.events.once("shutdown", () => { window.removeEventListener("keydown", this._tus); window.removeEventListener("keyup", this._tus); });
  }

  _bas() {
    if (this.asama === "bekle") {
      // Erken çektin: balık ürktü, baştan bekle
      efekt("hata");
      this.$(".mini-gorev").textContent = "Çok erken! Balık ürktü 🐟💨 Biraz daha bekle…";
      this.zaman = 0;
      this.isirmaZamani = this._isirmaSuresi();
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
    const x = W * 0.84, y = H * 0.16, h = H * 0.62, w = 16 * o;
    this.cubuk = { x, y, h, w };
    this.cubukG = this.add.graphics().setDepth(10);
    const z = this.balik.zorluk;
    const boy = h * Math.min(0.5, Math.max(0.16, 0.36 - z * 0.06) * this.olta.kutu);
    this.kutu = { y: h * 0.5 - boy / 2, boy, hiz: 0 };
    this.balikPoz = { y: h * 0.5, hedef: h * 0.5, sayac: 600, hiz: 0 };
    this.ilerleme = 0.3;
    this.balikImg = this.add.image(x, y, "balikPiksel").setScale(o * 0.9).setTint(this.balik.renk ?? 0x9a8a50).setDepth(11);
    if (this.balik.cop) this.balikImg.setTint(0x6a6a5a);
    // %15 hazine sandığı
    if (Math.random() < 0.15 + this.olta.kalite * 0.04) {
      this.hazine = { y: h * (0.15 + Math.random() * 0.7), dolum: 0, cikis: 1500 + Math.random() * 2500, alindi: false };
      this.hazineYazi = this.add.text(x, y, "🎁", { fontSize: `${9 * o}px` }).setOrigin(0.5).setDepth(11).setVisible(false);
    }
    this.$(".mini-gorev").textContent = `Bir şey takıldı! Çek'i BASILI TUT, balığı yeşil kutuda tut`;
  }

  update(_, dt) {
    dt = Math.min(dt, 50);
    const W = this.scale.width, H = this.scale.height;
    for (const d of this.dalgalar) { d.x += dt * 0.01; if (d.x > W + 20) d.x = -20; }
    for (const b of this.golgeler) { b.x += (b.hiz * dt) / 1000 * this.olcek; if (b.x > W + 30) b.x = -30; if (b.x < -30) b.x = W + 30; }
    this.zaman += dt;
    const o = this.olcek, s = this.samandira;
    let sy = s.y + Math.sin(this.zaman / 400) * o;
    // Isırmadan önce şamandıra kıpırdar (yalancı vuruş)
    if (this.asama === "bekle" && this.isirmaZamani - this.zaman < 900 && this.isirmaZamani - this.zaman > 0) sy += Math.sin(this.zaman / 60) * o;
    if (this.asama === "bekle" && this.zaman > this.isirmaZamani) {
      this.asama = "isirdi";
      this.isirmaBitis = this.zaman + 950;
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
        this.isirmaZamani = this._isirmaSuresi();
        this.$(".mini-gorev").textContent = "Kaçırdın, yemi yedi gitti 😅 Tekrar bekle…";
      }
    }
    // Olta ipi, şamandıra ve su halkaları
    this.ip.clear().lineStyle(o, 0xffffff, 0.7).lineBetween(W * 0.5, H * 0.82, s.x, sy);
    const hk = (this.zaman % 1600) / 1600;
    this.halka.clear().lineStyle(o, 0xffffff, 0.5 * (1 - hk)).strokeEllipse(s.x, s.y + 2 * o, (8 + hk * 26) * o, (3 + hk * 8) * o);
    this.sam.clear();
    this.sam.fillStyle(0x2b2a3d).fillRect(s.x - 3 * o, sy - 4 * o, 6 * o, 6 * o);
    this.sam.fillStyle(0xe0304a).fillRect(s.x - 2 * o, sy - 3 * o, 4 * o, 2 * o);
    this.sam.fillStyle(0xffffff).fillRect(s.x - 2 * o, sy - 1 * o, 4 * o, 2 * o);
    this.unlem.setPosition(s.x, sy - 14 * o);
    if (this.asama === "cek") this._cekGuncelle(dt);
  }

  // Balığın bir sonraki hedefi (huyuna göre)
  _yeniHedef() {
    const c = this.cubuk, b = this.balikPoz, z = this.balik.zorluk;
    const r = Math.random();
    switch (this.balik.hareket) {
      case "atlayan": b.hedef = r < 0.6 ? Math.random() * c.h : b.y + (Math.random() - 0.5) * c.h * 0.3; b.sayac = 300 + Math.random() * 700 / z; break;
      case "batan": b.hedef = c.h * (0.45 + Math.random() * 0.55); b.sayac = 500 + Math.random() * 900 / z; break;
      case "yuzen": b.hedef = c.h * Math.random() * 0.55; b.sayac = 500 + Math.random() * 900 / z; break;
      case "sakin": b.hedef = b.y + (Math.random() - 0.5) * c.h * 0.5; b.sayac = 800 + Math.random() * 1200 / z; break;
      default: b.hedef = Math.random() * c.h; b.sayac = 400 + Math.random() * 900 / z;
    }
    b.hedef = Phaser.Math.Clamp(b.hedef, 0, c.h);
  }

  _cekGuncelle(dt) {
    const c = this.cubuk, k = this.kutu, b = this.balikPoz, o = this.olcek;
    // Kutu: basılıyken yukarı, değilken aşağı ivmelenir
    k.hiz += (this.tutuyor ? -0.0024 : 0.0022) * dt * c.h / 100;
    k.hiz = Phaser.Math.Clamp(k.hiz, -0.8 * c.h / 100, 0.8 * c.h / 100);
    k.y += k.hiz * dt / 10;
    if (k.y < 0) { k.y = 0; k.hiz = 0; }
    if (k.y > c.h - k.boy) { k.y = c.h - k.boy; k.hiz = 0.0; }
    // Balık: huyuna ve zorluğuna göre hareket eder
    b.sayac -= dt;
    if (b.sayac <= 0) this._yeniHedef();
    const ceviklik = this.balik.hareket === "atlayan" ? 0.0018 : this.balik.hareket === "sakin" ? 0.0008 : 0.0011;
    b.y += (b.hedef - b.y) * Math.min(1, dt * ceviklik * this.balik.zorluk);
    const icinde = b.y >= k.y && b.y <= k.y + k.boy;
    if (!icinde) this.mukemmel = false;
    const hazineIcinde = this.hazine?.gorunur && !this.hazine.alindi && this.hazine.y >= k.y && this.hazine.y <= k.y + k.boy;
    this.ilerleme = Phaser.Math.Clamp(this.ilerleme + (icinde ? 0.00026 * this.olta.hiz : -0.00011 * this.balik.zorluk) * dt, 0, 1);
    // Hazine
    const hz = this.hazine;
    if (hz && !hz.alindi) {
      hz.cikis -= dt;
      if (hz.cikis <= 0 && !hz.gorunur) { hz.gorunur = true; this.hazineYazi.setVisible(true); efekt("pop"); }
      if (hz.gorunur) {
        hz.dolum = Phaser.Math.Clamp(hz.dolum + (hazineIcinde ? 0.0007 : -0.0003) * dt, 0, 1);
        this.hazineYazi.setPosition(c.x, c.y + hz.y);
        if (hz.dolum >= 1) { hz.alindi = true; this.hazineYazi.setVisible(false); efekt("tamam"); this._hazineAc(); }
      }
    }
    // Çizim
    const g = this.cubukG;
    g.clear();
    g.fillStyle(0x6a4028).fillRect(c.x - c.w / 2 - 3 * o, c.y - 3 * o, c.w + 6 * o, c.h + 6 * o);
    g.fillStyle(0x2b2a3d).fillRect(c.x - c.w / 2 - o, c.y - o, c.w + 2 * o, c.h + 2 * o);
    g.fillStyle(0x1d3a5a).fillRect(c.x - c.w / 2, c.y, c.w, c.h);
    g.fillStyle(icinde ? 0x7ae07a : 0x5fb35f, 0.9).fillRect(c.x - c.w / 2, c.y + k.y, c.w, k.boy);
    g.fillStyle(0xffffff, 0.35).fillRect(c.x - c.w / 2, c.y + k.y, c.w, o);
    if (hz?.gorunur && !hz.alindi) g.fillStyle(0xffd23f).fillRect(c.x - c.w / 2 - 3 * o, c.y + c.h * (1 - hz.dolum), 2 * o, c.h * hz.dolum);
    // İlerleme çubuğu (yanında)
    const px = c.x + c.w / 2 + 5 * o;
    g.fillStyle(0x2b2a3d).fillRect(px - 1, c.y - 1, 4 * o + 2, c.h + 2);
    g.fillStyle(this.ilerleme > 0.7 ? 0x5fb35f : this.ilerleme > 0.3 ? 0xffd23f : 0xe0304a).fillRect(px, c.y + c.h * (1 - this.ilerleme), 4 * o, c.h * this.ilerleme);
    this.balikImg.setPosition(c.x, c.y + b.y).setFlipX(Math.floor(this.zaman / 300) % 2 === 0);
    if (this.ilerleme >= 1) this._bitir(true);
    else if (this.ilerleme <= 0) this._bitir(false);
  }

  _hazineAc() {
    const r = Math.random();
    let yazi;
    if (r < 0.45) { const p = 40 + Math.floor(Math.random() * 120); paraEkle(p); yazi = `+${p} ₺`; }
    else if (r < 0.8) { ekle("yem_solucan", 5); yazi = "5 solucan 🪱"; }
    else if (r < 0.95) { ekle("yem_karides", 3); yazi = "3 karides 🦐"; }
    else { ekle("yem_sihirli", 2); yazi = "2 sihirli yem ✨"; }
    this.hazineOdul = yazi;
    this.$(".mini-gorev").textContent = `🎁 Hazine açıldı: ${yazi}! Şimdi balığa odaklan`;
  }

  _bitir(tuttu) {
    if (this.asama === "bitti") return;
    this.asama = "bitti";
    this.tutuyor = false;
    efekt(tuttu ? "tamam" : "hata");
    const b = this.balik;
    const kok = document.getElementById("mini");
    const etiket = b.cop ? "Çöp 😅" : SEVIYE_ADI[b.seviye];
    const renk = b.cop ? "#aaa" : SEVIYE_RENK[b.seviye];
    const cm = b.cop ? "" : ` · ${Math.round((15 + b.seviye * 18) * (0.7 + Math.random() * 0.6))} cm`;
    const laf = b.cop ? "Olsun, gölü temizledin 😄" : b.seviye === 4 ? "EFSANEVİ! İnanılmaz! 🤩" : b.seviye === 3 ? "Vay be, çok nadir! ✨" : this.mukemmel ? "Mükemmel çekiş! ⭐" : "🎉";
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${tuttu ? b.ikon : "💨"}</div>
        <div>${tuttu ? `${b.ad} tuttun! ${laf}` : "Balık kaçtı 😢"}</div>
        ${tuttu ? `<div style="color:${renk};font-weight:bold">${etiket}${cm}</div>` : ""}
        ${this.hazineOdul ? `<div>🎁 Hazineden: ${this.hazineOdul}</div>` : ""}
        ${tuttu ? `<div class="dugmeler"><button data-s="canta">🎒 Çantaya koy</button><button data-s="sat">Hemen sat (+${b.fiyat} ₺)</button></div>` : ""}
        <div class="dugmeler"><button data-s="bitir">Gölden ayrıl</button><button data-s="devam">Tekrar at 🎣</button></div>
      </div>`;
    let secim = tuttu ? "canta" : null;
    const secimYaz = () => kok.querySelectorAll('[data-s="sat"],[data-s="canta"]').forEach((x) => x.classList.toggle("secili", x.dataset.s === secim));
    // "Hemen sat" seçilince hemen satılsın (göle geri dönmeden): düğmeler onay yazısına dönüşür
    kok.querySelectorAll('[data-s="sat"],[data-s="canta"]').forEach((x) => (x.onclick = () => {
      secim = x.dataset.s;
      efekt(secim === "sat" ? "para" : "pop");
      if (secim === "sat") { paraEkle(b.fiyat); secim = "satildi"; } // para hemen gelsin
      x.parentElement.outerHTML = `<div class="mini-onay">${secim === "satildi" ? `💰 Satıldı! +${b.fiyat} ₺` : "🎒 Çantaya kondu"}</div>`;
      const bitir = kok.querySelector('[data-s="bitir"]'), devam = kok.querySelector('[data-s="devam"]');
      bitir.onclick = () => { efekt("tik"); this._cik(b, secim, false); };
      devam.onclick = () => { efekt("tik"); this._cik(b, secim, true); };
    }));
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

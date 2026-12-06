// ============================================================
//  MISIRCI MİNİ OYUNU — Sinemanın mısır tezgahı
//
//  1) Kova boyunu seç (küçük/orta/büyük)
//  2) "🍿 Doldur"a basılı tut: kova dolar. Çizgiye gelince bırak!
//  3) Sosu ve içeceği seç, "Teslim et".
//  Dolum çizgiye ne kadar yakınsa o kadar çok yıldız.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";
import { karakterDokusuUret, rastgeleGorunum, kareNo } from "../grafik/sayfaKarakter.js";

const BOYLAR = { kucuk: { ad: "Küçük", hedef: 0.45, boy: 0.7 }, orta: { ad: "Orta", hedef: 0.65, boy: 0.85 }, buyuk: { ad: "Büyük", hedef: 0.85, boy: 1 } };
const SOSLAR = { tuzlu: "🧂 Tuzlu", tatli: "🍬 Tatlı", karamel: "🍯 Karamelli" };
const ICECEKLER = { kola: "🥤 Kola", limonata: "🍋 Limonata", su: "💧 Su", yok: "🚫 İçecek yok" };
const SOS_RENK = { tuzlu: 0xfff6d8, tatli: 0xffd1e8, karamel: 0xe8a040 };
const MUSTERI_LAFLARI = ["Film başlamak üzere, çabuk! 🎬", "Korku filmine gidiyoruz 👻", "Sevgilimle ilk sinemamız 💕", "Çocuklar için 🧒", "Animasyon izleyeceğiz 🐭"];
const rastgele = (d) => d[Math.floor(Math.random() * d.length)];

export class MisirciOyunu extends Phaser.Scene {
  constructor() { super("misirciOyunu"); }

  init(veri) {
    this.bitti = false; // sahne yeniden kullanılıyor
    this.geriDon = veri.bitince;
    this.kademe = veri.kademe;
    this.tur = veri.tur || 0;
    this.siparis = { boy: rastgele(Object.keys(BOYLAR)), sos: rastgele(Object.keys(SOSLAR)), icecek: rastgele(Object.keys(ICECEKLER)) };
    this.secim = { boy: null, sos: null, icecek: null };
    this.dolum = 0;
    this.doluyor = false;
    this.hata = 0;
    this.hiz = 0.32 + Math.min(0.2, this.tur * 0.03); // ilerledikçe makine hızlanır
  }

  create() {
    this.baslangic = this.time.now;
    const W = this.scale.width, H = this.scale.height;
    this.olcek = Math.max(1, Math.floor(Math.min(W / 100, H / 110)));
    const o = this.olcek;
    this.cameras.main.setBackgroundColor("#3a1a20");
    this.add.rectangle(0, 0, W, H * 0.62, 0x7a1f2e).setOrigin(0);
    for (let x = 0; x < W; x += 12 * o) this.add.rectangle(x, 0, 4 * o, H * 0.62, 0x8a2a3a).setOrigin(0);
    this.add.rectangle(0, H * 0.62, W, H, 0x5a3a22).setOrigin(0);
    this.add.rectangle(0, H * 0.62, W, 4, 0xffd23f).setOrigin(0);
    // Mısır makinesi (solda)
    const g = this.add.graphics();
    const mx = W * 0.2, my = H * 0.62;
    g.fillStyle(0x2b2a3d).fillRect(mx - 22 * o, my - 52 * o, 44 * o, 52 * o);
    g.fillStyle(0xe8453c).fillRect(mx - 21 * o, my - 51 * o, 42 * o, 10 * o);
    g.fillStyle(0xdff4ff).fillRect(mx - 19 * o, my - 40 * o, 38 * o, 30 * o);
    for (let i = 0; i < 40; i++) g.fillStyle(i % 3 ? 0xfff6d8 : 0xffe680).fillRect(mx - 18 * o + Math.random() * 34 * o, my - 22 * o + Math.random() * 11 * o, 3 * o, 3 * o);
    g.fillStyle(0xe8453c).fillRect(mx - 21 * o, my - 10 * o, 42 * o, 9 * o);
    this.add.text(mx, my - 46 * o, "POPCORN", { fontFamily: "monospace", fontSize: `${5 * o}px`, color: "#ffd23f", fontStyle: "bold" }).setOrigin(0.5);
    // Kova (ortada)
    this.kova = { x: W * 0.5, y: H * 0.62 + 2 * o, w: 26 * o, h: 40 * o };
    this.cizim = this.add.graphics().setDepth(5);
    // Müşteri
    karakterDokusuUret(this, "musteri", rastgeleGorunum());
    this.musteri = this.add.sprite(W * 0.82, H * 0.62 + 6 * o, "musteri_sayfa", kareNo("on", false, 0)).setOrigin(0.5, 1).setScale(o * 1.5).setDepth(-1);
    this.musteriSayac = 0;
    this._kovaCiz();
    this._arayuzKur();
  }

  _kovaCiz() {
    const g = this.cizim, o = this.olcek;
    g.clear();
    if (!this.secim.boy) return;
    const b = BOYLAR[this.secim.boy];
    const w = this.kova.w * (0.75 + b.boy * 0.25), h = this.kova.h * b.boy;
    const x = this.kova.x - w / 2, y = this.kova.y - h;
    // Mısırlar (kovanın içi, alttan dolar; %100'de tepeden taşar)
    const dolu = Math.min(1.1, this.dolum);
    const mh = h * dolu;
    const renk = this.secim.sos ? SOS_RENK[this.secim.sos] : 0xfff6d8;
    let t = 7;
    const rnd = () => ((t = (t * 9301 + 49297) % 233280) / 233280);
    for (let yy = 0; yy < mh; yy += 3 * o) {
      for (let xx = 0; xx < w - 3 * o; xx += 3 * o) {
        g.fillStyle(rnd() < 0.3 ? 0xffe680 : renk).fillRect(x + xx + rnd() * o, this.kova.y - yy - 4 * o - rnd() * o, 3.5 * o, 3.5 * o);
      }
    }
    // Kova: kırmızı beyaz çizgili, önünde
    g.fillStyle(0x2b2a3d).fillRect(x - o, y, o, h).fillRect(x + w, y, o, h).fillRect(x - o, this.kova.y, w + 2 * o, o);
    for (let i = 0; i * 5 * o < w; i++) g.fillStyle(i % 2 ? 0xffffff : 0xe8453c, 0.55).fillRect(x + i * 5 * o, y + h * 0.35, Math.min(5 * o, w - i * 5 * o), h * 0.65);
    // Hedef çizgisi (siparişin boyu için)
    const hedef = BOYLAR[this.siparis.boy].hedef;
    if (this.secim.boy === this.siparis.boy) {
      const hy = this.kova.y - h * hedef - 4 * o;
      for (let xx = -4 * o; xx < w + 4 * o; xx += 4 * o) g.fillStyle(0x5fd068).fillRect(x + xx, hy, 2.5 * o, o);
    }
  }

  _arayuzKur() {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    const s = this.siparis;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta"></span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev kart">🍿 Sipariş: <b>${BOYLAR[s.boy].ad}</b> boy, ${SOSLAR[s.sos]}, ${ICECEKLER[s.icecek]}</div>
      <div class="mini-araclar" data-grup="boy"></div>
      <div class="mini-araclar mini-kurdeleler"><button class="misir-doldur">🍿 Basılı tut: Doldur</button></div>
      <div class="mini-araclar mini-kurdeleler" data-grup="sos"></div>
      <div class="mini-araclar mini-kurdeleler" data-grup="icecek"></div>`;
    this.$ = (q) => kok.querySelector(q);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    this.$(".mini-hasta").textContent = "Müşteri: " + rastgele(MUSTERI_LAFLARI);
    const grup = (ad, liste) => {
      const kap = this.$(`[data-grup="${ad}"]`);
      for (const [k, yazi] of Object.entries(liste)) {
        const b = document.createElement("button");
        b.textContent = typeof yazi === "string" ? yazi : `🪣 ${yazi.ad}`;
        b.onclick = () => {
          if (this.bitti) return;
          if (ad === "boy" && this.secim.boy && this.secim.boy !== k) this.dolum = 0; // kova değişince boşalır
          efekt("cit");
          this.secim[ad] = k;
          kap.querySelectorAll("button").forEach((x) => x.classList.toggle("secili", x === b));
          this._kovaCiz();
        };
        kap.appendChild(b);
      }
    };
    grup("boy", BOYLAR);
    grup("sos", SOSLAR);
    grup("icecek", ICECEKLER);
    const teslim = document.createElement("button");
    teslim.textContent = "✅ Teslim et";
    teslim.className = "secili";
    teslim.dataset.s = "teslim";
    teslim.onclick = () => this._teslim();
    this.$('[data-grup="icecek"]').appendChild(teslim);
    const dol = this.$(".misir-doldur");
    const basla = (e) => {
      e.preventDefault();
      if (this.bitti) return;
      if (!this.secim.boy) { efekt("hata"); this.$(".mini-gorev").textContent = "Önce kova boyunu seç 🪣"; return; }
      this.doluyor = true; dol.classList.add("secili");
    };
    const dur = () => { this.doluyor = false; dol.classList.remove("secili"); };
    dol.addEventListener("pointerdown", basla);
    dol.addEventListener("pointerup", dur);
    dol.addEventListener("pointerleave", dur);
    dol.addEventListener("pointercancel", dur);
    this.sureZamanlayici = setInterval(() => {
      const sn = Math.floor((this.time.now - this.baslangic) / 1000);
      this.$(".mini-sure").textContent = `⏱ ${sn} sn  ✖ ${this.hata}`;
    }, 250);
  }

  update(_, dt) {
    this.musteriSayac += dt;
    this.musteri?.setFrame(kareNo("on", false, this.musteriSayac));
    if (this.doluyor && !this.bitti) {
      this.dolum = Math.min(1.1, this.dolum + (this.hiz * dt) / 1000);
      this.popSayac = (this.popSayac || 0) + dt;
      if (this.popSayac > 140) { this.popSayac = 0; efekt("pop"); }
      this._kovaCiz();
    }
  }

  _teslim() {
    if (this.bitti) return;
    const s = this.siparis, c = this.secim;
    const eksik = [];
    if (c.boy !== s.boy) eksik.push("boyu yanlış");
    if (c.sos !== s.sos) eksik.push("sosu yanlış");
    if (c.icecek !== s.icecek) eksik.push("içeceği yanlış");
    if (this.dolum < 0.15) eksik.push("kova boş");
    if (eksik.length) {
      this.hata++;
      efekt("hata");
      this.cameras.main.shake(150, 0.004);
      this.$(".mini-gorev").innerHTML = `🤔 "${eksik.join(", ")}!"<br>🍿 Sipariş: <b>${BOYLAR[s.boy].ad}</b> boy, ${SOSLAR[s.sos]}, ${ICECEKLER[s.icecek]}`;
      if (this.hata >= 3) this.time.delayedCall(900, () => this._bitir(false));
      return;
    }
    this._bitir(true);
  }

  _bitir(basarili) {
    if (this.bitti) return;
    this.bitti = true;
    this.doluyor = false;
    clearInterval(this.sureZamanlayici);
    const sn = (this.time.now - this.baslangic) / 1000;
    const fark = Math.abs(this.dolum - BOYLAR[this.siparis.boy].hedef);
    let yildiz = 0, kazanc = 0;
    if (basarili) {
      yildiz = fark < 0.06 ? 3 : fark < 0.15 ? 2 : 1;
      if (this.hata >= 1 || sn > 20) yildiz = Math.max(1, yildiz - 1);
      kazanc = Math.round(45 + 25 * yildiz + (yildiz === 3 ? 20 : 0));
      efekt("para");
      this.tweens.add({ targets: this.musteri, y: this.musteri.y - 6 * this.olcek, yoyo: true, duration: 160, repeat: 1 });
    } else efekt("hata");
    const dolumYazi = this.dolum > 1 ? "taştı 😅" : `%${Math.round(this.dolum * 100)} (hedef %${Math.round(BOYLAR[this.siparis.boy].hedef * 100)})`;
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${basarili ? "⭐".repeat(yildiz) + "☆".repeat(3 - yildiz) : "💔"}</div>
        <div>${!basarili ? "Müşteri filmi kaçırmamak için mısırsız gitti 😢" : yildiz === 3 ? "Tam kararında! Müşteri bayıldı 😍" : yildiz === 2 ? "Güzel olmuş, afiyet olsun 😊" : "Biraz az/çok oldu ama idare eder 🙂"}</div>
        <div>Dolum: ${dolumYazi} · Süre: ${Math.round(sn)} sn</div>
        <div class="mini-kazanc">${kazancYazisi(kazanc, this.kademe)}</div>
        <div class="dugmeler"><button data-s="bitir">Mesaiyi bitir</button><button data-s="devam">Sonraki müşteri ➜</button></div>
      </div>`;
    kok.querySelector('[data-s="bitir"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, false); };
    kok.querySelector('[data-s="devam"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, true); };
  }

  _cik(kazanc, yildiz, devam) {
    document.getElementById("mini").hidden = true;
    this.geriDon?.(kazanc, yildiz, devam, this.tur + 1);
  }

  vazgec() {
    clearInterval(this.sureZamanlayici);
    document.getElementById("mini").hidden = true;
    this.geriDon?.(0, 0, false);
  }
}

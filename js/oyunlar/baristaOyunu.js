// ============================================================
//  BARİSTA MİNİ OYUNU — Kafede sipariş hazırla
//
//  Müşteri bir içecek ister. Tarifteki malzemeleri DOĞRU SIRAYLA
//  ekle. "Süt köpürt" adımında ibre yeşil bölgedeyken "Durdur"a bas.
//  Hız ve dikkat yıldız kazandırır.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";
import { karakterDokusuUret, rastgeleGorunum, kareNo } from "../grafik/sayfaKarakter.js";

const MALZEMELER = {
  espresso: { ad: "☕ Espresso", renk: 0x4a2a1a, ses: "su" },
  sut: { ad: "🥛 Süt köpürt", renk: 0xf4ead8, ses: "cizirti", ayar: true },
  kopuk: { ad: "☁️ Köpük", renk: 0xfffaf0, ses: "pop" },
  kakao: { ad: "🟤 Kakao", renk: 0x7a4a2a, ses: "cit", serpme: true },
  cikolata: { ad: "🍫 Çikolata sosu", renk: 0x5a2a1a, ses: "su" },
  krema: { ad: "🍦 Krema", renk: 0xffffff, ses: "pop" },
  buz: { ad: "🧊 Buz", renk: 0xd8f4ff, ses: "cit" },
  karamel: { ad: "🍯 Karamel", renk: 0xd8902a, ses: "su" },
};

const TARIFLER = [
  { ad: "Latte", adimlar: ["espresso", "sut", "kopuk"], taban: 70 },
  { ad: "Cappuccino", adimlar: ["espresso", "sut", "kopuk", "kakao"], taban: 85 },
  { ad: "Mocha", adimlar: ["cikolata", "espresso", "sut", "krema"], taban: 95 },
  { ad: "Sıcak çikolata", adimlar: ["cikolata", "sut", "krema"], taban: 70 },
  { ad: "Karamel macchiato", adimlar: ["karamel", "sut", "espresso", "kopuk"], taban: 95 },
  { ad: "Buzlu latte", adimlar: ["buz", "espresso", "sut"], taban: 75 },
];

const MUSTERI_LAFLARI = ["Bir {} alabilir miyim? 😊", "{} lütfen, çok yorgunum 😴", "Bugün canım {} çekti!", "Sevgilime bir {} 💕", "En güzel {} sizde yapılıyormuş!"];

export class BaristaOyunu extends Phaser.Scene {
  constructor() { super("baristaOyunu"); }

  init(veri) {
    this.geriDon = veri.bitince;
    this.kademe = veri.kademe; // kariyer kademesi (maaş çarpanı)
    this.tarif = veri.tarif ? TARIFLER.find((t) => t.ad === veri.tarif) : Phaser.Utils.Array.GetRandom(TARIFLER);
    this.adim = 0;
    this.hata = 0;
    this.katmanlar = [];
    this.ayar = null; // süt köpürtme ibresi
  }

  create() {
    this.baslangic = this.time.now;
    const W = this.scale.width, H = this.scale.height;
    this.cameras.main.setBackgroundColor("#f3e0c8");
    // Arka plan: duvar, raf, tezgah
    this.add.rectangle(0, 0, W, H * 0.62, 0xe8c9a0).setOrigin(0).setDepth(-3);
    for (let x = 0; x < W; x += 24) this.add.rectangle(x, 0, 2, H * 0.62, 0xdcb88a).setOrigin(0).setDepth(-3);
    this.add.rectangle(0, H * 0.62, W, H, 0x8a5a3a).setOrigin(0);
    this.add.rectangle(0, H * 0.62, W, 4, 0xb07a50).setOrigin(0);
    this.add.rectangle(W * 0.08, H * 0.27, W * 0.84, 4, 0x6a4028).setOrigin(0).setDepth(-2);

    this.olcek = Math.max(1, Math.floor(Math.min(W / 100, H / 110)));
    const o = this.olcek;

    // Müşteri (tezgahın arkasında, sağda)
    karakterDokusuUret(this, "musteri", rastgeleGorunum());
    this.musteri = this.add.sprite(W * 0.78, H * 0.62 + 6 * o, "musteri_sayfa", kareNo("on", false, 0)).setOrigin(0.5, 1).setScale(o * 1.5).setDepth(-1);
    this.musteriSayac = 0;

    // Espresso makinesi (solda)
    const mx = W * 0.2, my = H * 0.62;
    const m = this.add.graphics().setDepth(-2);
    m.fillStyle(0x2b2a3d).fillRect(mx - 22 * o, my - 44 * o, 44 * o, 44 * o);
    m.fillStyle(0xc0c4d0).fillRect(mx - 20 * o, my - 42 * o, 40 * o, 40 * o);
    m.fillStyle(0xe8eaf0).fillRect(mx - 20 * o, my - 42 * o, 40 * o, 6 * o);
    m.fillStyle(0x2b2a3d).fillRect(mx - 10 * o, my - 30 * o, 20 * o, 4 * o);
    m.fillStyle(0x2b2a3d).fillRect(mx - 2 * o, my - 26 * o, 4 * o, 8 * o);
    m.fillStyle(0xe0304a).fillRect(mx + 10 * o, my - 38 * o, 4 * o, 4 * o);
    m.fillStyle(0x5fb35f).fillRect(mx + 4 * o, my - 38 * o, 4 * o, 4 * o);
    // Raftaki kavanozlar
    for (let i = 0; i < 6; i++) {
      const kx = W * 0.12 + i * W * 0.13, ky = H * 0.27;
      m.fillStyle(0x2b2a3d).fillRect(kx - 6 * o, ky - 14 * o, 12 * o, 14 * o);
      m.fillStyle([0x8a5a3a, 0xd8902a, 0x5a2a1a, 0xf4ead8, 0x7a4a2a, 0xd8f4ff][i]).fillRect(kx - 5 * o, ky - 10 * o, 10 * o, 9 * o);
      m.fillStyle(0xffffff, 0.5).fillRect(kx - 5 * o, ky - 13 * o, 10 * o, 3 * o);
    }

    // Bardak
    this.bardak = { x: W / 2, y: H * 0.62 + 6 * o, w: 30 * o, h: 36 * o };
    this.cizim = this.add.graphics().setDepth(5);
    this._bardakCiz();

    this._arayuzKur();
    this._adimGoster();
  }

  // ---------- Bardak çizimi (katmanlar alttan üste) ----------
  _bardakCiz() {
    const g = this.cizim, { x, y, w, h } = this.bardak, o = this.olcek;
    g.clear();
    // Tabak
    g.fillStyle(0x2b2a3d).fillRect(x - w / 2 - 8 * o, y - 2 * o, w + 16 * o, 4 * o);
    g.fillStyle(0xffffff).fillRect(x - w / 2 - 7 * o, y - 1 * o, w + 14 * o, 2 * o);
    // İçerik
    const katYuk = (h - 6 * o) / Math.max(3, this.tarif.adimlar.length);
    let ust = y - 3 * o;
    for (const k of this.katmanlar) {
      const m = MALZEMELER[k];
      if (m.serpme) {
        g.fillStyle(m.renk);
        for (let i = 0; i < 14; i++) g.fillRect(x - w / 2 + 4 * o + ((i * 37) % (w - 8 * o)), ust - 2 * o + ((i * 13) % 3) * o, o, o);
        continue;
      }
      g.fillStyle(m.renk).fillRect(x - w / 2 + 2 * o, ust - katYuk, w - 4 * o, katYuk);
      ust -= katYuk;
    }
    // Cam bardak kenarları
    g.lineStyle(2 * o, 0x2b2a3d, 1).strokeRect(x - w / 2, y - h, w, h - 2 * o);
    g.fillStyle(0xffffff, 0.25).fillRect(x - w / 2 + 3 * o, y - h + 3 * o, 3 * o, h - 10 * o);
    // Kulp
    g.lineStyle(2 * o, 0x2b2a3d, 1).strokeRect(x + w / 2, y - h * 0.7, 8 * o, h * 0.4);
  }

  // ---------- HTML arayüz ----------
  _arayuzKur() {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta"></span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev"></div>
      <div class="mini-araclar"></div>
      <div class="mini-ilerleme"><div></div></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    this.$(".mini-hasta").textContent = "Müşteri: " + Phaser.Utils.Array.GetRandom(MUSTERI_LAFLARI).replace("{}", this.tarif.ad);
    // Tarifteki malzemeler + 2 şaşırtmaca
    const diger = Object.keys(MALZEMELER).filter((m) => !this.tarif.adimlar.includes(m));
    const hepsi = Phaser.Utils.Array.Shuffle([...new Set([...this.tarif.adimlar, ...Phaser.Utils.Array.Shuffle(diger).slice(0, 2)])]);
    const araclar = this.$(".mini-araclar");
    for (const m of hepsi) {
      const b = document.createElement("button");
      b.textContent = MALZEMELER[m].ad;
      b.dataset.malzeme = m;
      b.onclick = () => this._malzeme(m, b);
      araclar.appendChild(b);
    }
    this.sureZamanlayici = setInterval(() => {
      const sn = Math.floor((this.time.now - this.baslangic) / 1000);
      this.$(".mini-sure").textContent = `⏱ ${sn} sn  ✖ ${this.hata}`;
    }, 250);
  }

  _adimGoster() {
    const t = this.tarif;
    const tarif = t.adimlar.map((m, i) => (i < this.adim ? "✅" : i === this.adim ? "👉" : "▫️") + MALZEMELER[m].ad.split(" ").slice(1).join(" ")).join("  ");
    this.$(".mini-gorev").textContent = `${t.ad}: ${tarif}`;
    this.$(".mini-ilerleme > div").style.width = `${(this.adim / t.adimlar.length) * 100}%`;
  }

  _malzeme(m, dugme) {
    if (this.ayar || this.bitti) return;
    const dogru = this.tarif.adimlar[this.adim];
    if (m !== dogru) {
      this.hata++;
      efekt("hata");
      dugme.classList.add("yanlis");
      setTimeout(() => dugme.classList.remove("yanlis"), 400);
      this.cameras.main.shake(150, 0.004);
      return;
    }
    if (MALZEMELER[m].ayar) return this._sutAyari();
    this._ekle(m);
  }

  _ekle(m) {
    efekt(MALZEMELER[m].ses);
    this.katmanlar.push(m);
    this._bardakCiz();
    this.adim++;
    this._adimGoster();
    if (this.adim >= this.tarif.adimlar.length) this.time.delayedCall(350, () => this._bitir());
  }

  // ---------- Süt köpürtme: ibre yeşilde durdur ----------
  _sutAyari() {
    efekt("cizirti");
    const W = this.scale.width, o = this.olcek;
    const x = W / 2 - 50 * o, y = this.bardak.y - this.bardak.h - 20 * o, w = 100 * o, h = 8 * o;
    const yesilBas = 0.55 + Math.random() * 0.2, yesilGen = 0.16;
    const g = this.add.graphics().setDepth(10);
    g.fillStyle(0x2b2a3d).fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle(0xf4ead8).fillRect(x, y, w, h);
    g.fillStyle(0x5fb35f).fillRect(x + w * yesilBas, y, w * yesilGen, h);
    const ibre = this.add.rectangle(x, y + h / 2, 2 * o, h + 6 * o, 0xe0304a).setDepth(11);
    this.ayar = { g, ibre, x, w, yesilBas, yesilGen, t: 0 };
    const dugmeler = this.$(".mini-araclar");
    this.eskiDugmeler = [...dugmeler.children];
    this.eskiDugmeler.forEach((b) => (b.hidden = true));
    const dur = document.createElement("button");
    dur.textContent = "✋ Durdur!";
    dur.className = "secili";
    dur.onclick = () => this._sutDurdur();
    dugmeler.appendChild(dur);
    this.ayar.dugme = dur;
    this.$(".mini-gorev").textContent = "🥛 Süt köpürüyor… ibre YEŞİLDEYKEN Durdur'a bas!";
  }

  _sutDurdur() {
    const a = this.ayar;
    if (!a) return;
    const oran = (a.ibre.x - a.x) / a.w;
    if (oran >= a.yesilBas && oran <= a.yesilBas + a.yesilGen) {
      efekt("tamam");
      this._sutKapat();
      this._ekle("sut");
    } else {
      this.hata++;
      efekt("hata");
      this.cameras.main.shake(150, 0.004);
      a.t = 0; // baştan
    }
  }

  _sutKapat() {
    const a = this.ayar;
    a.g.destroy(); a.ibre.destroy(); a.dugme.remove();
    this.eskiDugmeler.forEach((b) => (b.hidden = false));
    this.ayar = null;
  }

  update(_, dt) {
    this.musteriSayac += dt;
    if (this.musteri) this.musteri.setFrame(kareNo("on", false, this.musteriSayac));
    const a = this.ayar;
    if (!a) return;
    a.t += dt;
    // İbre gidip gelir, her turda biraz hızlanır
    const hiz = 1100 - Math.min(500, a.t / 8);
    const faz = (a.t % (hiz * 2)) / hiz;
    const oran = faz <= 1 ? faz : 2 - faz;
    a.ibre.x = a.x + oran * a.w;
  }

  // ---------- Sonuç ----------
  _bitir() {
    if (this.bitti) return;
    this.bitti = true;
    clearInterval(this.sureZamanlayici);
    const sn = (this.time.now - this.baslangic) / 1000;
    const hedef = this.tarif.adimlar.length * 3.5 + 3;
    let yildiz = 3;
    if (sn > hedef) yildiz--;
    if (sn > hedef * 2) yildiz--;
    if (this.hata >= 2) yildiz--;
    yildiz = Math.max(1, yildiz);
    const bahsis = yildiz === 3 ? 20 : 0;
    const kazanc = Math.round(this.tarif.taban * (0.5 + yildiz / 6) + bahsis);
    efekt("para");
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${"⭐".repeat(yildiz)}${"☆".repeat(3 - yildiz)}</div>
        <div>${yildiz === 3 ? "Müşteri bayıldı, bahşiş bıraktı! 😍" : yildiz === 2 ? "Müşteri memnun 😊" : "Biraz geç oldu ama içti 🙂"}</div>
        <div>Süre: ${Math.round(sn)} sn · Hata: ${this.hata}</div>
        <div class="mini-kazanc">${kazancYazisi(kazanc, this.kademe)}</div>
        <div class="dugmeler"><button data-s="bitir">Mesaiyi bitir</button><button data-s="devam">Sonraki müşteri ➜</button></div>
      </div>`;
    kok.querySelector('[data-s="bitir"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, false); };
    kok.querySelector('[data-s="devam"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, true); };
  }

  _cik(kazanc, yildiz, devam) {
    document.getElementById("mini").hidden = true;
    this.geriDon?.(kazanc, yildiz, devam);
  }

  vazgec() { clearInterval(this.sureZamanlayici); document.getElementById("mini").hidden = true; this.geriDon?.(0, 0, false); }
}

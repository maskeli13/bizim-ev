// ============================================================
//  ÇİÇEKÇİ MİNİ OYUNU — Marketin çiçek tezgahında buket hazırla
//
//  Müşteri bir buket ister (ör. 3 gül, 2 lale, 1 papatya + pembe kurdele).
//  Sipariş kartı birkaç saniye görünür, sonra kapanır: aklında tut!
//  Çiçekleri ekle, kurdeleyi seç, "Paketle"ye bas.
//  "👀 Siparişe bak" kartı tekrar açar ama küçük bir ceza yazar.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";
import { karakterDokusuUret, rastgeleGorunum, kareNo } from "../grafik/sayfaKarakter.js";

const CICEKLER = {
  gul: { ad: "🌹 Gül", tac: 0xd8304a, koyu: 0x8a1a2a },
  lale: { ad: "🌷 Lale", tac: 0xf070a8, koyu: 0xa83a6a },
  papatya: { ad: "🌼 Papatya", tac: 0xffffff, koyu: 0xf0c020, papatya: true },
  aycicegi: { ad: "🌻 Ayçiçeği", tac: 0xf8c820, koyu: 0x6a3a1a, papatya: true },
  lavanta: { ad: "💜 Lavanta", tac: 0x9a7ad8, koyu: 0x5a3a98, basak: true },
  zambak: { ad: "🤍 Zambak", tac: 0xfff4e8, koyu: 0xe8a0b0 },
};

const KURDELELER = {
  kirmizi: { ad: "Kırmızı", renk: 0xe0304a, css: "#e0304a" },
  pembe: { ad: "Pembe", renk: 0xf890c0, css: "#f890c0" },
  mavi: { ad: "Mavi", renk: 0x5a9ae0, css: "#5a9ae0" },
  sari: { ad: "Sarı", renk: 0xf8d040, css: "#f8d040" },
};

const MUSTERI_LAFLARI = [
  "Sevgilime sürpriz yapacağım 💕",
  "Annemin doğum günü 🎂",
  "Bugün yıldönümümüz! 💍",
  "Özür dilemem lazım 😅",
  "İlk buluşmamız var, heyecanlıyım 🙈",
  "Hastanedeki arkadaşıma 🌤",
];

function siparisUret(tur) {
  const turler = Phaser.Utils.Array.Shuffle(Object.keys(CICEKLER));
  const cesit = Math.min(3, 1 + Math.floor(tur / 2) + (Math.random() < 0.4 ? 1 : 0));
  const istek = {};
  for (const c of turler.slice(0, cesit)) istek[c] = Phaser.Math.Between(1, 3);
  return { istek, kurdele: Phaser.Utils.Array.GetRandom(Object.keys(KURDELELER)) };
}

export class CicekciOyunu extends Phaser.Scene {
  constructor() { super("cicekciOyunu"); }

  init(veri) {
    this.bitti = false; // sahne yeniden kullanılıyor
    this.geriDon = veri.bitince;
    this.kademe = veri.kademe; // kariyer kademesi (maaş çarpanı)
    this.tur = (veri.tur || 0);
    this.siparis = siparisUret(this.tur);
    this.buket = {}; // eklenen çiçekler
    this.sira = []; // çizim sırası
    this.kurdele = null;
    this.hata = 0;
    this.bakma = 0;
  }

  create() {
    this.baslangic = this.time.now;
    const W = this.scale.width, H = this.scale.height;
    this.olcek = Math.max(1, Math.floor(Math.min(W / 100, H / 110)));
    const o = this.olcek;
    this.cameras.main.setBackgroundColor("#e8f4e0");
    // Duvar: yeşil çizgili, raflarda saksılar
    this.add.rectangle(0, 0, W, H * 0.62, 0xd8ecc8).setOrigin(0).setDepth(-3);
    for (let x = 0; x < W; x += 20) this.add.rectangle(x, 0, 8, H * 0.62, 0xcce4b8).setOrigin(0).setDepth(-3);
    this.add.rectangle(0, H * 0.62, W, H, 0x9a6a4a).setOrigin(0);
    this.add.rectangle(0, H * 0.62, W, 4, 0xc08a60).setOrigin(0);
    const g = this.add.graphics().setDepth(-2);
    g.fillStyle(0x6a4028).fillRect(W * 0.04, H * 0.32, W * 0.92, 4);
    const kovalar = Object.values(CICEKLER);
    for (let i = 0; i < 6; i++) {
      const kx = W * 0.1 + i * W * 0.16, ky = H * 0.32;
      const c = kovalar[i];
      // çiçek başları kovanın üstünde
      for (let j = 0; j < 5; j++) {
        const cx = kx + (j - 2) * 3 * o, cy = ky - 14 * o - (j % 2) * 3 * o;
        g.fillStyle(0x3a8a3a).fillRect(cx - o / 2, cy, o, 6 * o);
        g.fillStyle(c.tac).fillRect(cx - 2 * o, cy - 2 * o, 4 * o, 4 * o);
        g.fillStyle(c.koyu).fillRect(cx - o / 2, cy - o / 2, o, o);
      }
      g.fillStyle(0x2b2a3d).fillRect(kx - 8 * o, ky - 9 * o, 16 * o, 9 * o);
      g.fillStyle(0x8aa0b8).fillRect(kx - 7 * o, ky - 8 * o, 14 * o, 7 * o);
      g.fillStyle(0xffffff, 0.4).fillRect(kx - 6 * o, ky - 8 * o, 3 * o, 7 * o);
    }

    // Müşteri
    karakterDokusuUret(this, "musteri", rastgeleGorunum());
    this.musteri = this.add.sprite(W * 0.82, H * 0.62 + 6 * o, "musteri_sayfa", kareNo("on", false, 0)).setOrigin(0.5, 1).setScale(o * 1.5).setDepth(-1);
    this.musteriSayac = 0;

    // Buket kağıdı tezgahın üstünde
    this.buketYeri = { x: W / 2, y: H * 0.62 + 8 * o };
    this.cizim = this.add.graphics().setDepth(5);
    this._buketCiz();

    this._arayuzKur();
    this._kartGoster(true);
  }

  // ---------- Buket çizimi ----------
  _buketCiz() {
    const g = this.cizim, o = this.olcek, { x, y } = this.buketYeri;
    g.clear();
    const n = this.sira.length;
    // Saplar ve çiçekler (yelpaze gibi açılır)
    this.sira.forEach((ad, i) => {
      const c = CICEKLER[ad];
      const aci = n <= 1 ? 0 : (i / (n - 1) - 0.5) * 1.4;
      const boy = 18 * o + ((i * 7) % 3) * 2 * o;
      const ux = x + Math.sin(aci) * boy, uy = y - 14 * o - Math.cos(aci) * boy;
      // sap: birkaç kare
      for (let t = 0; t <= 1; t += 0.03) g.fillStyle(0x3a8a3a).fillRect(x + (ux - x) * t - o / 2, y - 14 * o + (uy - y + 14 * o) * t, o, 2 * o);
      if (c.basak) {
        for (let k = 0; k < 5; k++) g.fillStyle(k % 2 ? c.tac : c.koyu).fillRect(ux - o, uy - k * 2 * o, 2 * o, 2 * o);
      } else if (c.papatya) {
        g.fillStyle(0x2b2a3d).fillRect(ux - 4 * o, uy - 4 * o, 8 * o, 8 * o);
        g.fillStyle(c.tac).fillRect(ux - 3 * o, uy - 4 * o, 6 * o, 8 * o).fillRect(ux - 4 * o, uy - 3 * o, 8 * o, 6 * o);
        g.fillStyle(c.koyu).fillRect(ux - 1.5 * o, uy - 1.5 * o, 3 * o, 3 * o);
      } else {
        g.fillStyle(0x2b2a3d).fillRect(ux - 3.5 * o, uy - 4 * o, 7 * o, 7 * o);
        g.fillStyle(c.tac).fillRect(ux - 3 * o, uy - 3.5 * o, 6 * o, 6 * o);
        g.fillStyle(c.koyu).fillRect(ux - 1 * o, uy - 2.5 * o, 2 * o, 3 * o);
        g.fillStyle(0xffffff, 0.35).fillRect(ux - 2.5 * o, uy - 3 * o, o, 2 * o);
      }
    });
    // Ambalaj kağıdı (koni)
    g.fillStyle(0x2b2a3d);
    g.fillTriangle(x - 22 * o, y - 22 * o, x + 22 * o, y - 22 * o, x, y + 2 * o);
    g.fillStyle(0xf6ead2);
    g.fillTriangle(x - 20 * o, y - 21 * o, x + 20 * o, y - 21 * o, x, y);
    g.fillStyle(0xe8d4b0);
    g.fillTriangle(x, y - 21 * o, x + 20 * o, y - 21 * o, x, y);
    // Kurdele
    if (this.kurdele) {
      const r = KURDELELER[this.kurdele].renk;
      g.fillStyle(r).fillRect(x - 8 * o, y - 11 * o, 16 * o, 3 * o);
      g.fillTriangle(x, y - 10 * o, x - 8 * o, y - 15 * o, x - 8 * o, y - 5 * o);
      g.fillTriangle(x, y - 10 * o, x + 8 * o, y - 15 * o, x + 8 * o, y - 5 * o);
      g.fillStyle(0x2b2a3d).fillRect(x - 1.5 * o, y - 11.5 * o, 3 * o, 4 * o);
    }
  }

  // ---------- HTML arayüz ----------
  _arayuzKur() {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta"></span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev"></div>
      <div class="mini-araclar"></div>
      <div class="mini-araclar mini-kurdeleler"></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    this.$(".mini-hasta").textContent = "Müşteri: " + Phaser.Utils.Array.GetRandom(MUSTERI_LAFLARI);
    const araclar = this.$(".mini-araclar");
    for (const ad of Object.keys(CICEKLER)) {
      const b = document.createElement("button");
      b.textContent = CICEKLER[ad].ad;
      b.dataset.cicek = ad;
      b.onclick = () => this._cicekEkle(ad, b);
      araclar.appendChild(b);
    }
    const geri = document.createElement("button");
    geri.textContent = "↩️ Geri al";
    geri.onclick = () => this._geriAl();
    araclar.appendChild(geri);
    const kd = this.$(".mini-kurdeleler");
    for (const ad of Object.keys(KURDELELER)) {
      const b = document.createElement("button");
      b.innerHTML = `<span style="color:${KURDELELER[ad].css}">🎀</span> ${KURDELELER[ad].ad}`;
      b.dataset.kurdele = ad;
      b.onclick = () => { efekt("cit"); this.kurdele = ad; this._buketCiz(); this._durumYaz(); kd.querySelectorAll("button").forEach((x) => x.classList.toggle("secili", x === b)); };
      kd.appendChild(b);
    }
    const bak = document.createElement("button");
    bak.textContent = "👀 Siparişe bak";
    bak.dataset.s = "bak";
    bak.onclick = () => { efekt("tik"); this.bakma++; this._kartGoster(false); };
    kd.appendChild(bak);
    const paket = document.createElement("button");
    paket.textContent = "🎁 Paketle";
    paket.dataset.s = "paketle";
    paket.className = "secili";
    paket.onclick = () => this._paketle();
    kd.appendChild(paket);
    this.sureZamanlayici = setInterval(() => {
      const sn = Math.floor((this.time.now - this.baslangic) / 1000);
      this.$(".mini-sure").textContent = `⏱ ${sn} sn  ✖ ${this.hata}`;
    }, 250);
  }

  _siparisYazi() {
    const s = this.siparis;
    return Object.entries(s.istek).map(([c, n]) => `${n} ${CICEKLER[c].ad}`).join(", ") + ` + ${KURDELELER[s.kurdele].ad.toLowerCase()} kurdele`;
  }

  // Sipariş kartı: ilk seferde 5 sn, sonra 2.5 sn görünür
  _kartGoster(ilk) {
    clearTimeout(this.kartZamani);
    const sure = ilk ? Math.max(3500, 6000 - this.tur * 400) : 2500;
    this.$(".mini-gorev").textContent = `📝 Sipariş: ${this._siparisYazi()}`;
    this.$(".mini-gorev").classList.add("kart");
    this.kartZamani = setTimeout(() => { this.$(".mini-gorev")?.classList.remove("kart"); this._durumYaz(); }, sure);
  }

  _durumYaz() {
    const el = this.$(".mini-gorev");
    if (!el || el.classList.contains("kart")) return;
    const parca = Object.entries(this.buket).filter(([, n]) => n > 0).map(([c, n]) => `${n} ${CICEKLER[c].ad.split(" ")[0]}`);
    el.textContent = `💐 Buketin: ${parca.length ? parca.join(" ") : "boş"}${this.kurdele ? " 🎀 " + KURDELELER[this.kurdele].ad : ""}  (aklındaki siparişi yap!)`;
  }

  _cicekEkle(ad) {
    if (this.bitti) return;
    if (this.sira.length >= 12) { efekt("hata"); return; }
    efekt("pop");
    this.buket[ad] = (this.buket[ad] || 0) + 1;
    this.sira.push(ad);
    this._buketCiz();
    this._durumYaz();
  }

  _geriAl() {
    if (this.bitti || !this.sira.length) return;
    efekt("tik");
    const ad = this.sira.pop();
    this.buket[ad]--;
    this._buketCiz();
    this._durumYaz();
  }

  _paketle() {
    if (this.bitti) return;
    const s = this.siparis;
    const tum = new Set([...Object.keys(s.istek), ...Object.keys(this.buket)]);
    let yanlis = 0;
    for (const c of tum) yanlis += Math.abs((s.istek[c] || 0) - (this.buket[c] || 0));
    if (this.kurdele !== s.kurdele) yanlis++;
    if (yanlis > 0) {
      this.hata++;
      efekt("hata");
      this.cameras.main.shake(150, 0.004);
      this.$(".mini-gorev").classList.remove("kart");
      this.$(".mini-gorev").textContent = `🤔 Müşteri: "Hmm, ben böyle istememiştim…" (${yanlis} şey eksik/fazla)`;
      if (this.hata >= 3) this.time.delayedCall(900, () => this._bitir(false));
      return;
    }
    this._bitir(true);
  }

  update(_, dt) {
    this.musteriSayac += dt;
    if (this.musteri) this.musteri.setFrame(kareNo("on", false, this.musteriSayac));
  }

  // ---------- Sonuç ----------
  _bitir(basarili) {
    if (this.bitti) return;
    this.bitti = true;
    clearInterval(this.sureZamanlayici);
    clearTimeout(this.kartZamani);
    const sn = (this.time.now - this.baslangic) / 1000;
    const adet = Object.values(this.siparis.istek).reduce((a, b) => a + b, 0);
    const taban = 50 + adet * 12;
    let yildiz = 0, kazanc = 0;
    if (basarili) {
      const hedef = adet * 2 + 8;
      yildiz = 3;
      if (sn > hedef) yildiz--;
      if (this.hata + this.bakma >= 2) yildiz--;
      yildiz = Math.max(1, yildiz);
      kazanc = Math.round(taban * (0.5 + yildiz / 6) + (yildiz === 3 ? 25 : 0));
      efekt("para");
      this.tweens.add({ targets: this.musteri, y: this.musteri.y - 6 * this.olcek, yoyo: true, duration: 160, repeat: 1 });
    } else efekt("hata");
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${basarili ? "⭐".repeat(yildiz) + "☆".repeat(3 - yildiz) : "💔"}</div>
        <div>${!basarili ? "Müşteri buketi beğenmedi, gitti 😢" : yildiz === 3 ? "Müşteri bayıldı, bahşiş bıraktı! 😍" : yildiz === 2 ? "Çok güzel olmuş, teşekkürler 😊" : "Biraz uğraştırdı ama oldu 🙂"}</div>
        <div>Sipariş: ${this._siparisYazi()}</div>
        <div>Süre: ${Math.round(sn)} sn · Hata: ${this.hata} · Bakış: ${this.bakma}</div>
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
    clearTimeout(this.kartZamani);
    document.getElementById("mini").hidden = true;
    this.geriDon?.(0, 0, false);
  }
}

// ============================================================
//  KASİYER MİNİ OYUNU — AVM'deki mobilya dükkanının kasası
//
//  1) Müşterinin getirdiği ürünlere dokunup okut (her biri bir kez!)
//  2) Müşteri banknotla öder: para üstünü paralara dokunarak hazırla
//  3) "Para üstünü ver" — doğruysa müşteri mutlu.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";
import { karakterDokusuUret, rastgeleGorunum, kareNo } from "../grafik/sayfaKarakter.js";

const URUNLER = [
  ["🕯️ Mum", 15], ["🖼️ Çerçeve", 35], ["🪴 Saksı", 28], ["🧸 Ayıcık", 45], ["☕ Kupa", 18],
  ["🛏️ Yastık", 40], ["💡 Lamba", 65], ["🧺 Sepet", 22], ["⏰ Saat", 55], ["🪞 Ayna", 70],
  ["🌸 Vazo", 32], ["🎀 Kurdele", 6], ["🧦 Çorap", 12], ["📚 Kitap", 27],
];
const PARALAR = [50, 20, 10, 5, 1];
const MUSTERI_LAFLARI = ["Bunları alacağım 😊", "Hepsi bu kadar, teşekkürler!", "Evime yeni eşyalar 🏡", "Hediye paketi de olur mu? 🎁", "Çabuk olur musunuz, otobüsü kaçıracağım 😅"];

export class KasiyerOyunu extends Phaser.Scene {
  constructor() { super("kasiyerOyunu"); }

  init(veri) {
    this.bitti = false; // sahne yeniden kullanılıyor
    this.geriDon = veri.bitince;
    this.kademe = veri.kademe; // kariyer kademesi (maaş çarpanı)
    this.tur = veri.tur || 0;
    const adet = Math.min(5, 2 + Math.floor(this.tur / 2) + (Math.random() < 0.5 ? 1 : 0));
    this.sepet = Phaser.Utils.Array.Shuffle([...URUNLER]).slice(0, adet).map(([ad, fiyat], i) => ({ id: i, ad, fiyat, okundu: false }));
    this.toplam = this.sepet.reduce((a, u) => a + u.fiyat, 0);
    const banknotlar = [50, 100, 200, 500].filter((b) => b > this.toplam);
    this.odenen = banknotlar[Math.random() < 0.7 || banknotlar.length < 2 ? 0 : 1];
    this.ustu = 0;
    this.hata = 0;
    this.asama = "okut";
  }

  create() {
    this.baslangic = this.time.now;
    const W = this.scale.width, H = this.scale.height;
    this.olcek = Math.max(1, Math.floor(Math.min(W / 100, H / 110)));
    const o = this.olcek;
    this.cameras.main.setBackgroundColor("#e8e4f4");
    this.add.rectangle(0, 0, W, H * 0.62, 0xdcd6ee).setOrigin(0).setDepth(-3);
    for (let x = 0; x < W; x += 32) this.add.rectangle(x, 0, 2, H * 0.62, 0xcfc8e6).setOrigin(0).setDepth(-3);
    // Tezgah ve bant
    this.add.rectangle(0, H * 0.62, W, H, 0x6a6a8a).setOrigin(0);
    this.add.rectangle(0, H * 0.62, W, 4, 0x9a9aba).setOrigin(0);
    this.add.rectangle(W * 0.05, H * 0.62 - 6 * o, W * 0.55, 6 * o, 0x2b2a3d).setOrigin(0);
    for (let x = W * 0.05; x < W * 0.6; x += 6 * o) this.add.rectangle(x, H * 0.62 - 5 * o, o, 4 * o, 0x4a4a6a).setOrigin(0);
    // Kasa makinesi
    const g = this.add.graphics();
    const kx = W * 0.72, ky = H * 0.62;
    g.fillStyle(0x2b2a3d).fillRect(kx - 18 * o, ky - 26 * o, 36 * o, 26 * o);
    g.fillStyle(0xc0c4d0).fillRect(kx - 17 * o, ky - 25 * o, 34 * o, 24 * o);
    g.fillStyle(0x2b2a3d).fillRect(kx - 14 * o, ky - 22 * o, 28 * o, 9 * o);
    this.ekran = this.add.text(kx, ky - 17.5 * o, "0 ₺", { fontFamily: "monospace", fontSize: `${7 * o}px`, color: "#7aff9a" }).setOrigin(0.5);
    // Okutucu ışığı
    this.lazer = this.add.rectangle(W * 0.58, H * 0.62 - 8 * o, 2 * o, 10 * o, 0xff3050).setAlpha(0.6);
    this.tweens.add({ targets: this.lazer, alpha: 0.15, yoyo: true, repeat: -1, duration: 300 });
    // Müşteri
    karakterDokusuUret(this, "musteri", rastgeleGorunum());
    this.musteri = this.add.sprite(W * 0.88, H * 0.62 + 6 * o, "musteri_sayfa", kareNo("on", false, 0)).setOrigin(0.5, 1).setScale(o * 1.5).setDepth(-1);
    this.musteriSayac = 0;
    // Banttaki ürünler (emoji)
    this.urunYazilari = this.sepet.map((u, i) => this.add.text(W * 0.1 + i * W * 0.1, H * 0.62 - 8 * o, u.ad.split(" ")[0], { fontSize: `${10 * o}px` }).setOrigin(0.5, 1));
    this._arayuzKur();
  }

  _arayuzKur() {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta"></span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev"></div>
      <div class="mini-araclar"></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    this.$(".mini-hasta").textContent = "Müşteri: " + Phaser.Utils.Array.GetRandom(MUSTERI_LAFLARI);
    this._okutmaDugmeleri();
    this.sureZamanlayici = setInterval(() => {
      const sn = Math.floor((this.time.now - this.baslangic) / 1000);
      this.$(".mini-sure").textContent = `⏱ ${sn} sn  ✖ ${this.hata}`;
    }, 250);
  }

  _hataYap(dugme, yazi) {
    this.hata++;
    efekt("hata");
    this.cameras.main.shake(150, 0.004);
    if (dugme) { dugme.classList.add("yanlis"); setTimeout(() => dugme.classList.remove("yanlis"), 400); }
    if (yazi) this.$(".mini-gorev").textContent = yazi;
  }

  // ---------- 1) Okutma ----------
  _okutmaDugmeleri() {
    const kutu = this.$(".mini-araclar");
    kutu.innerHTML = "";
    this.$(".mini-gorev").textContent = "🛒 Ürünlere dokunup okut (her birini bir kez!)";
    for (const u of this.sepet) {
      const b = document.createElement("button");
      b.textContent = `${u.ad} · ${u.fiyat} ₺`;
      b.dataset.urun = u.id;
      b.onclick = () => this._okut(u, b);
      kutu.appendChild(b);
    }
  }

  _okut(u, b) {
    if (this.asama !== "okut") return;
    if (u.okundu) return this._hataYap(b, "😬 Bunu zaten okuttun! Müşteri iki kere ödemek istemiyor");
    u.okundu = true;
    efekt("cit");
    b.classList.add("secili");
    const okunan = this.sepet.filter((x) => x.okundu);
    this.ekran.setText(`${okunan.reduce((a, x) => a + x.fiyat, 0)} ₺`);
    const yazi = this.urunYazilari[u.id];
    this.tweens.add({ targets: yazi, x: this.scale.width * 0.66, alpha: 0, duration: 350 });
    if (okunan.length === this.sepet.length) this.time.delayedCall(450, () => this._odeme());
    else this.$(".mini-gorev").textContent = `🛒 ${this.sepet.length - okunan.length} ürün kaldı`;
  }

  // ---------- 2) Para üstü ----------
  _odeme() {
    this.asama = "ustu";
    efekt("para");
    this.gereken = this.odenen - this.toplam;
    this._ustuYaz();
    const kutu = this.$(".mini-araclar");
    kutu.innerHTML = "";
    for (const p of PARALAR) {
      const b = document.createElement("button");
      b.textContent = `+${p} ₺`;
      b.dataset.para = p;
      b.onclick = () => { efekt("cit"); this.ustu += p; this._ustuYaz(); };
      kutu.appendChild(b);
    }
    const sifirla = document.createElement("button");
    sifirla.textContent = "↩️ Sıfırla";
    sifirla.onclick = () => { efekt("tik"); this.ustu = 0; this._ustuYaz(); };
    kutu.appendChild(sifirla);
    const ver = document.createElement("button");
    ver.textContent = "💵 Para üstünü ver";
    ver.className = "secili";
    ver.dataset.s = "ver";
    ver.onclick = () => this._ver(ver);
    kutu.appendChild(ver);
  }

  _ustuYaz() {
    this.$(".mini-gorev").textContent = `Toplam ${this.toplam} ₺ · Müşteri ${this.odenen} ₺ verdi 💵 · Hazırladığın para üstü: ${this.ustu} ₺`;
  }

  _ver(b) {
    if (this.asama !== "ustu") return;
    if (this.ustu !== this.gereken) {
      const fark = this.ustu > this.gereken ? "fazla 😅" : "eksik 🤨";
      this.ustu = 0;
      this._hataYap(b, `Müşteri: "Bu ${fark}!" Tekrar say. (Toplam ${this.toplam} ₺, verilen ${this.odenen} ₺)`);
      if (this.hata >= 4) this.time.delayedCall(900, () => this._bitir(false));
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
    const sn = (this.time.now - this.baslangic) / 1000;
    let yildiz = 0, kazanc = 0;
    if (basarili) {
      const hedef = this.sepet.length * 1.5 + 9;
      yildiz = 3;
      if (sn > hedef) yildiz--;
      if (this.hata >= 2) yildiz--;
      yildiz = Math.max(1, yildiz);
      kazanc = Math.round((40 + this.sepet.length * 12) * (0.5 + yildiz / 6) + (yildiz === 3 ? 15 : 0));
      efekt("para");
    } else efekt("hata");
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${basarili ? "⭐".repeat(yildiz) + "☆".repeat(3 - yildiz) : "💔"}</div>
        <div>${!basarili ? "Müdür kasayı başkasına verdi 😢" : yildiz === 3 ? "Hızlı ve kusursuz! Müdür seni övdü 😍" : yildiz === 2 ? "Güzel iş 😊" : "Biraz yavaştı ama oldu 🙂"}</div>
        <div>${this.sepet.length} ürün · Toplam ${this.toplam} ₺ · Para üstü ${this.odenen - this.toplam} ₺</div>
        <div>Süre: ${Math.round(sn)} sn · Hata: ${this.hata}</div>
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

  vazgec() { clearInterval(this.sureZamanlayici); document.getElementById("mini").hidden = true; this.geriDon?.(0, 0, false); }
}

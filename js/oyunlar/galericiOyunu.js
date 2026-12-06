// ============================================================
//  GALERİCİ MİNİ OYUNU — Araba galerisinde satış danışmanı
//
//  Müşteri ne istediğini ipuçlarıyla söyler (bütçe, renk, kaç kişilik,
//  elektrikli mi…). Vitrindeki arabalardan uyanı bul, "Bunu öner"e bas.
//  Yanlış arabada müşteri neden olmadığını söyler; 3 yanlışta gider.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";
import { karakterDokusuUret, rastgeleGorunum, kareNo } from "../grafik/sayfaKarakter.js";

const RENKLER = {
  kirmizi: { ad: "Kırmızı", css: "#e8453c" }, mavi: { ad: "Mavi", css: "#3f7fd9" }, sari: { ad: "Sarı", css: "#ffd23f" },
  pembe: { ad: "Pembe", css: "#ff8fb1" }, yesil: { ad: "Yeşil", css: "#3fa86a" }, beyaz: { ad: "Beyaz", css: "#f4f4f4" },
};
const TIPLER = { sedan: "Sedan 🚗", cip: "Cip 🚙", kabrio: "Kabrio 🏎️", minivan: "Minivan 🚐" };
const KOLTUK = { sedan: [4, 5], cip: [5, 7], kabrio: [2, 4], minivan: [7, 8] };
const MUSTERI_LAFLARI = ["Yeni araba bakıyorum 😊", "Ailemiz büyüdü, araba lazım 👶", "Hayalimdeki arabayı arıyorum ✨", "Eski arabam bozuldu 😩", "İlk arabam olacak! 🙈"];

const rastgele = (d) => d[Math.floor(Math.random() * d.length)];

function arabaUret(i) {
  const tip = rastgele(Object.keys(TIPLER));
  return {
    id: i, tip, renk: rastgele(Object.keys(RENKLER)), koltuk: rastgele(KOLTUK[tip]),
    elektrik: Math.random() < 0.35, fiyat: Math.round((1500 + Math.random() * 3000) / 50) * 50,
  };
}

// İpucu adayları: her biri hedefe uyar; diğer arabaları eler
function ipuclari(h) {
  const digerRenk = rastgele(Object.keys(RENKLER).filter((r) => r !== h.renk));
  const butce = h.fiyat + rastgele([0, 50, 100, 150]);
  return [
    { yazi: `💰 Bütçem en fazla ${butce} ₺`, uyar: (a) => a.fiyat <= butce, neden: (a) => `Bu ${a.fiyat} ₺, bütçemi aşıyor 💸` },
    { yazi: `🎨 ${RENKLER[h.renk].ad} olsun`, uyar: (a) => a.renk === h.renk, neden: () => "Rengi istediğim gibi değil 🎨" },
    { yazi: `🙅 ${RENKLER[digerRenk].ad} olmasın`, uyar: (a) => a.renk !== digerRenk, neden: () => `${RENKLER[digerRenk].ad} sevmiyorum demiştim 😣` },
    { yazi: `👨‍👩‍👧 En az ${h.koltuk} kişilik`, uyar: (a) => a.koltuk >= h.koltuk, neden: (a) => `${a.koltuk} kişilik bize yetmez 👨‍👩‍👧` },
    { yazi: `🏷️ ${TIPLER[h.tip].split(" ")[0]} olsun`, uyar: (a) => a.tip === h.tip, neden: () => "Bu tip araba istemiyorum 🤔" },
    { yazi: h.elektrik ? "⚡ Elektrikli olsun" : "⛽ Benzinli olsun", uyar: (a) => a.elektrik === h.elektrik, neden: () => (h.elektrik ? "Elektrikli değil ki ⚡" : "Elektrikli istemiyorum, benzinli olsun ⛽") },
  ];
}

function siparisUret(tur) {
  for (;;) {
    const adet = Math.min(6, 4 + Math.floor(tur / 2));
    const arabalar = Array.from({ length: adet }, (_, i) => arabaUret(i));
    const hedef = rastgele(arabalar);
    let kalan = arabalar.filter((a) => a !== hedef);
    const secilen = [];
    for (const ip of Phaser.Utils.Array.Shuffle(ipuclari(hedef))) {
      if (!kalan.length) break;
      const sonra = kalan.filter(ip.uyar);
      if (sonra.length < kalan.length) { secilen.push(ip); kalan = sonra; }
    }
    if (!kalan.length && secilen.length >= 2) return { arabalar, hedef, ipuclari: secilen };
  }
}

export class GalericiOyunu extends Phaser.Scene {
  constructor() { super("galericiOyunu"); }

  init(veri) {
    this.bitti = false; // sahne yeniden kullanılıyor
    this.geriDon = veri.bitince;
    this.kademe = veri.kademe;
    this.tur = veri.tur || 0;
    this.siparis = siparisUret(this.tur);
    this.hata = 0;
    this.denenen = new Set();
  }

  create() {
    this.baslangic = this.time.now;
    const W = this.scale.width, H = this.scale.height;
    this.olcek = Math.max(1, Math.floor(Math.min(W / 100, H / 110)));
    const o = this.olcek;
    this.cameras.main.setBackgroundColor("#d8dce6");
    this.add.rectangle(0, 0, W, H * 0.5, 0x2e3a5c).setOrigin(0);
    this.add.rectangle(0, H * 0.5 - 6, W, 6, 0x3f7fd9).setOrigin(0);
    for (let x = 0; x < W; x += 16 * o) this.add.rectangle(x, H * 0.5, 1, H, 0xbfc4d0).setOrigin(0);
    // Spot ışıkları
    for (let i = 0; i < 4; i++) this.add.triangle(W * (0.15 + i * 0.23), H * 0.05, 0, 0, -30 * o, 120 * o, 30 * o, 120 * o, 0xffffff, 0.06).setOrigin(0);
    karakterDokusuUret(this, "musteri", rastgeleGorunum());
    this.musteri = this.add.sprite(W * 0.5, H * 0.5 + 4 * o, "musteri_sayfa", kareNo("on", false, 0)).setOrigin(0.5, 1).setScale(o * 1.5);
    this.musteriSayac = 0;
    this._arayuzKur();
  }

  _arayuzKur() {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta"></span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev kart"></div>
      <div class="mini-araclar galeri-kartlari"></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    this.$(".mini-hasta").textContent = "Müşteri: " + rastgele(MUSTERI_LAFLARI);
    this._istekYaz();
    const kartlar = this.$(".galeri-kartlari");
    for (const a of this.siparis.arabalar) {
      const b = document.createElement("button");
      b.className = "galeri-kart";
      b.innerHTML = `<span class="galeri-renk" style="background:${RENKLER[a.renk].css}"></span>
        <b>${TIPLER[a.tip]}</b><span>${RENKLER[a.renk].ad} · ${a.koltuk} kişilik</span><span>${a.elektrik ? "⚡ Elektrikli" : "⛽ Benzinli"}</span><span class="galeri-fiyat">${a.fiyat} ₺</span>`;
      b.onclick = () => this._oner(a, b);
      kartlar.appendChild(b);
    }
    this.sureZamanlayici = setInterval(() => {
      const sn = Math.floor((this.time.now - this.baslangic) / 1000);
      this.$(".mini-sure").textContent = `⏱ ${sn} sn  ✖ ${this.hata}`;
    }, 250);
  }

  _istekYaz(ek = "") {
    this.$(".mini-gorev").innerHTML = `🗣️ İsteklerim:<br>${this.siparis.ipuclari.map((i) => i.yazi).join("<br>")}${ek ? `<br><i>${ek}</i>` : ""}`;
  }

  _oner(a, b) {
    if (this.bitti || this.denenen.has(a.id)) return;
    if (a === this.siparis.hedef) return this._bitir(true);
    this.denenen.add(a.id);
    this.hata++;
    efekt("hata");
    b.classList.add("yanlis");
    this.cameras.main.shake(150, 0.004);
    const neden = this.siparis.ipuclari.find((i) => !i.uyar(a));
    this._istekYaz(`"${neden ? neden.neden(a) : "Hmm, olmadı"}"`);
    if (this.hata >= 3) this.time.delayedCall(900, () => this._bitir(false));
  }

  update(_, dt) {
    this.musteriSayac += dt;
    this.musteri?.setFrame(kareNo("on", false, this.musteriSayac));
  }

  _bitir(basarili) {
    if (this.bitti) return;
    this.bitti = true;
    clearInterval(this.sureZamanlayici);
    const sn = (this.time.now - this.baslangic) / 1000;
    const h = this.siparis.hedef;
    let yildiz = 0, kazanc = 0;
    if (basarili) {
      yildiz = 3;
      if (sn > 12 + this.siparis.ipuclari.length * 4) yildiz--;
      if (this.hata >= 1) yildiz--;
      yildiz = Math.max(1, yildiz);
      // Satış primi: arabanın fiyatının %3'ü + taban
      kazanc = Math.round(60 + h.fiyat * 0.03 * (0.5 + yildiz / 6) + (yildiz === 3 ? 30 : 0));
      efekt("para");
      this.tweens.add({ targets: this.musteri, y: this.musteri.y - 6 * this.olcek, yoyo: true, duration: 160, repeat: 2 });
    } else efekt("hata");
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${basarili ? "⭐".repeat(yildiz) + "☆".repeat(3 - yildiz) : "💔"}</div>
        <div>${!basarili ? "Müşteri aradığını bulamadı, gitti 😢" : yildiz === 3 ? "Anahtarı aldı, sevinçten zıplıyor! 🔑😍" : yildiz === 2 ? "Satış tamam, müşteri memnun 😊" : "Biraz uğraştırdı ama sattın 🙂"}</div>
        <div>Doğru araba: ${RENKLER[h.renk].ad} ${TIPLER[h.tip]} · ${h.fiyat} ₺</div>
        <div>Süre: ${Math.round(sn)} sn · Yanlış öneri: ${this.hata}</div>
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

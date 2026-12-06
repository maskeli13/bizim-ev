// ============================================================
//  DİŞÇİ MİNİ OYUNU
//  Üç çeşit hasta gelir:
//   1) Diş çekme : iğne yap → kerpetenle sallayarak çek → pamuk koy
//   2) Tel takma : dişlere braket yapıştır → teli geçir → lastik tak
//   3) Temizlik  : fırçayla plakları ov → suyla çalkala
//  Hızlı ve hatasız bitirirsen daha çok para (ve yıldız) kazanırsın.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";
import { KONTUR, tonla } from "../grafik/renk.js";

const GOREVLER = ["cekme", "tel", "temizlik"];
const HASTA_LAFLARI = {
  cekme: ["Dişim çok ağrıyor 😣", "Bu diş beni öldürüyor doktor!", "Gece uyuyamadım 😭"],
  tel: ["Dişlerim çarpık, tel istiyorum 😬", "Gülüşüm güzel olsun ✨", "Pembe lastik olsun lütfen!"],
  temizlik: ["Kahveyi biraz fazla içiyorum ☕", "Dişlerim sararmış 😅", "Parlasın istiyorum ✨"],
};
const ADIMLAR = {
  cekme: [
    { arac: "igne", yazi: "💉 Çürük dişin yanındaki dişetine iğne yap" },
    { arac: "kerpeten", yazi: "🗜️ Kerpetenle çürük dişi tut, yukarı aşağı sallayarak çek" },
    { arac: "pamuk", yazi: "⚪ Boşluğa pamuk koy" },
  ],
  tel: [
    { arac: "braket", yazi: "🔩 Üst sıradaki her dişe braket yapıştır" },
    { arac: "tel", yazi: "〰️ Parmağınla soldan sağa tüm braketlerin üstünden geç" },
    { arac: "lastik", yazi: "🎀 Lastik rengini seç" },
  ],
  temizlik: [
    { arac: "firca", yazi: "🪥 Sarı plakların üstünü fırçayla ov" },
    { arac: "su", yazi: "💧 Ağza su sık (ağzın içine dokun)" },
  ],
};
const ARACLAR = {
  igne: "💉 İğne", kerpeten: "🗜️ Kerpeten", pamuk: "⚪ Pamuk", braket: "🔩 Braket",
  tel: "〰️ Tel", lastik: "🎀 Lastik", firca: "🪥 Fırça", su: "💧 Su",
};
const LASTIK_RENKLERI = ["#ff6b8b", "#5fb8ff", "#8a5fd0", "#5fd068", "#ffd23f"];

// ---------- Çizimler ----------
function dokulariUret(sahne) {
  if (sahne.textures.exists("dis_b")) return;
  const tuval = (ad, w, h, fn) => { const d = sahne.textures.createCanvas(ad, w, h); fn((x, y, gw, gh, c) => { d.context.fillStyle = c; d.context.fillRect(x, y, gw, gh); }); d.refresh(); };
  // Diş: üstte kök (dişete gömülü), altta parlak taç
  const dis = (ad, w, h, curuk) => tuval(ad, w, h, (r) => {
    r(1, 0, w - 2, h - 1, KONTUR); r(0, 2, w, h - 4, KONTUR);
    r(1, 1, w - 2, h - 3, "#fffaf0"); r(1, 2, 2, h - 6, "#ffffff"); r(w - 3, 3, 2, h - 6, "#e8dcc8");
    r(2, h - 3, w - 4, 1, "#e8dcc8");
    if (curuk) { r(3, 4, 4, 4, "#6a4a2a"); r(4, 5, 2, 2, "#3a2a1a"); r(w - 5, h - 7, 3, 3, "#8a6a3a"); r(2, 3, w - 4, 1, "#d8c8a0"); }
  });
  dis("dis_b", 14, 18, false); dis("dis_k", 11, 14, false);
  dis("disCuruk_b", 14, 18, true); dis("disCuruk_k", 11, 14, true);
  tuval("plak", 8, 6, (r) => { r(1, 0, 6, 6, "#d8b840"); r(0, 1, 8, 4, "#d8b840"); r(2, 1, 3, 2, "#f0d860"); });
  tuval("braket", 6, 6, (r) => { r(0, 0, 6, 6, KONTUR); r(1, 1, 4, 4, "#c8c8d8"); r(1, 1, 2, 1, "#ffffff"); });
  tuval("pamuk", 12, 10, (r) => { r(2, 0, 8, 10, "#e8e8f0"); r(0, 2, 12, 6, "#e8e8f0"); r(2, 1, 8, 8, "#ffffff"); r(3, 2, 3, 2, "#f8f8ff"); });
  tuval("damla", 6, 8, (r) => { r(2, 0, 2, 2, "#5fb8ff"); r(1, 2, 4, 4, "#5fb8ff"); r(2, 6, 2, 1, "#5fb8ff"); r(2, 2, 1, 2, "#d6efff"); });
  tuval("yildizParca", 5, 5, (r) => { r(2, 0, 1, 5, "#fff6c0"); r(0, 2, 5, 1, "#fff6c0"); r(2, 2, 1, 1, "#ffffff"); });
}

// Ağız çizimi (180 x 124): ten, dudaklar, dişeti, dil — piksel piksel
function agizDokusu(sahne, ten) {
  const ad = "agiz_" + ten;
  if (sahne.textures.exists(ad)) return ad;
  const W = 180, H = 124;
  const d = sahne.textures.createCanvas(ad, W, H);
  const c = d.context;
  const px = (x, y, renk) => { c.fillStyle = renk; c.fillRect(x, y, 1, 1); };
  const elips = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const cx = W / 2, cy = H / 2;
    const yuz = elips(x, y, cx, cy, 89, 61);
    const dudakDis = elips(x, y, cx, cy, 78, 52);
    const agiz = elips(x, y, cx, cy, 68, 42);
    const ustDiseti = elips(x, y, cx, cy - 46, 64, 22);
    const altDiseti = elips(x, y, cx, cy + 46, 64, 22);
    const dil = elips(x, y, cx, cy + 30, 40, 16);
    let renk = null;
    if (yuz <= 1) renk = (x + y) % 7 === 0 ? tonla(ten, 0.96) : ten;
    if (yuz <= 1 && yuz > 0.9) renk = tonla(ten, 0.88);
    if (dudakDis <= 1) renk = dudakDis > 0.92 ? KONTUR : y < cy ? "#d0505a" : "#e06070";
    if (dudakDis <= 0.8 && dudakDis > 0.72 && y < cy - 20) renk = "#f08a90"; // dudak parlaklığı
    if (agiz <= 1) {
      renk = agiz > 0.93 ? "#7a2030" : "#3a0f1a";
      if (ustDiseti <= 1) renk = ustDiseti > 0.9 ? "#d0607a" : "#ff8fa8";
      if (altDiseti <= 1) renk = altDiseti > 0.9 ? "#d0607a" : "#ff8fa8";
      if (dil <= 1 && altDiseti > 1) renk = dil > 0.85 ? "#b04060" : (x === Math.round(cx) ? "#c05070" : "#e8708a");
    }
    if (renk) px(x, y, renk);
  }
  d.refresh();
  return ad;
}

export class DisciOyunu extends Phaser.Scene {
  constructor() { super("disciOyunu"); }

  init(veri) {
    this.bitti = false; // sahne yeniden kullanılıyor
    this.geriDon = veri.bitince; // (kazanc, yildiz) => {}
    this.kademe = veri.kademe; // kariyer kademesi (maaş çarpanı)
    this.ten = veri.ten || "#f2c79b";
    this.gorev = veri.gorev || Phaser.Utils.Array.GetRandom(GOREVLER);
    this.adim = 0;
    this.hata = 0;
    this.baslangic = 0;
  }

  create() {
    dokulariUret(this);
    this.baslangic = this.time.now;
    this.cameras.main.setBackgroundColor("#d8f0f0");
    const W = this.scale.width, H = this.scale.height;
    this.olcek = Math.max(1, Math.floor(Math.min(W / 190, (H - 70) / 130)));
    this.merkez = { x: W / 2, y: H / 2 - 6 };

    // Arka plan: klinik duvarı şeritleri
    this.add.rectangle(0, H * 0.72, W, H, 0x4ab3a8).setOrigin(0);
    this.add.rectangle(0, H * 0.72, W, 2, 0x7fd8cc).setOrigin(0);

    this.add.image(this.merkez.x, this.merkez.y, agizDokusu(this, this.ten)).setScale(this.olcek);
    this._disleriDiz();

    this.tel = this.add.graphics().setDepth(20);
    this.telNoktalari = [];

    this.input.on("pointerdown", (p) => this._bas(p));
    this.input.on("pointermove", (p) => this._surukle(p));
    this.input.on("pointerup", () => this._birak());

    this._arayuzKur();
    this._adimGoster();
  }

  // ---------- Dişler ----------
  _disleriDiz() {
    this.disler = [];
    const o = this.olcek, { x: mx, y: my } = this.merkez;
    for (const sira of ["ust", "alt"]) {
      for (let i = 0; i < 8; i++) {
        const t = (i - 3.5) / 3.5; // -1..1
        const buyuk = Math.abs(t) < 0.6;
        const x = mx + t * 52 * o;
        const y = my + (sira === "ust" ? -22 - Math.abs(t) * 4 : 22 + Math.abs(t) * 4) * o;
        const sp = this.add.image(x, y, buyuk ? "dis_b" : "dis_k").setScale(o).setDepth(10);
        if (sira === "alt") sp.setFlipY(true);
        this.disler.push({ sp, sira, i, buyuk, x, y, cekildi: false });
      }
    }
    if (this.gorev === "cekme") {
      this.curuk = Phaser.Utils.Array.GetRandom(this.disler.filter((d) => !d.buyuk || Math.random() < 0.5));
      this.curuk.sp.setTexture(this.curuk.buyuk ? "disCuruk_b" : "disCuruk_k");
      this.sallama = 0;
    }
    if (this.gorev === "temizlik") {
      this.plaklar = [];
      for (const d of Phaser.Utils.Array.Shuffle([...this.disler]).slice(0, 7)) {
        const pl = this.add.image(d.x + Phaser.Math.Between(-2, 2) * this.olcek, d.y + (d.sira === "ust" ? 3 : -3) * this.olcek, "plak").setScale(this.olcek).setDepth(11);
        this.plaklar.push({ sp: pl, temizlik: 1 });
      }
    }
    if (this.gorev === "tel") this.braketler = [];
  }

  _disBul(x, y) {
    return this.disler.find((d) => !d.cekildi && Math.abs(d.x - x) < 8 * this.olcek && Math.abs(d.y - y) < 10 * this.olcek);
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
    this.$(".mini-hasta").textContent = "Hasta: " + Phaser.Utils.Array.GetRandom(HASTA_LAFLARI[this.gorev]);
    const araclar = this.$(".mini-araclar");
    const kullanilan = ADIMLAR[this.gorev].map((a) => a.arac);
    // Doğru aletin yanında yanlışlar da olsun (dikkat istesin)
    const hepsi = Phaser.Utils.Array.Shuffle([...new Set([...kullanilan, ...Phaser.Utils.Array.Shuffle(Object.keys(ARACLAR)).slice(0, 2)])]);
    for (const a of hepsi) {
      const b = document.createElement("button");
      b.textContent = ARACLAR[a];
      b.dataset.arac = a;
      b.onclick = () => { efekt("tik"); this.secili = a; araclar.querySelectorAll("button").forEach((x) => x.classList.toggle("secili", x === b)); this._lastikSecimi(); };
      araclar.appendChild(b);
    }
    this.secili = null;
    this.sureZamanlayici = setInterval(() => {
      const sn = Math.floor((this.time.now - this.baslangic) / 1000);
      this.$(".mini-sure").textContent = `⏱ ${sn} sn  ✖ ${this.hata}`;
    }, 250);
  }

  _adimGoster() {
    const adim = ADIMLAR[this.gorev][this.adim];
    this.$(".mini-gorev").textContent = `${this.adim + 1}/${ADIMLAR[this.gorev].length}  ${adim.yazi}`;
    this._ilerleme(0);
  }

  _ilerleme(oran) { this.$(".mini-ilerleme > div").style.width = `${Math.round(Math.min(1, oran) * 100)}%`; }

  _lastikSecimi() {
    if (this.gorev !== "tel" || this.secili !== "lastik" || ADIMLAR.tel[this.adim]?.arac !== "lastik") return;
    const kutu = this.$(".mini-araclar");
    kutu.innerHTML = "";
    for (const renk of LASTIK_RENKLERI) {
      const b = document.createElement("button");
      b.className = "renk"; b.style.background = renk; b.style.width = "44px";
      b.onclick = () => { efekt("cit"); this._lastikTak(renk); };
      kutu.appendChild(b);
    }
  }

  _yanlis(mesaj) {
    this.hata++;
    efekt("ay");
    this.cameras.main.shake(150, 0.006);
    this.$(".mini-gorev").textContent = mesaj;
    this.time.delayedCall(1200, () => { if (this.adim < ADIMLAR[this.gorev].length && document.querySelector(".mini-gorev")) this._adimGoster(); });
  }

  _sonrakiAdim() {
    efekt("tamam");
    this.adim++;
    if (this.adim >= ADIMLAR[this.gorev].length) return this._bitir();
    this._adimGoster();
  }

  _parilti(x, y, adet = 6) {
    for (let i = 0; i < adet; i++) {
      const s = this.add.image(x, y, "yildizParca").setScale(this.olcek).setDepth(30);
      this.tweens.add({ targets: s, x: x + Phaser.Math.Between(-30, 30), y: y + Phaser.Math.Between(-30, 10), alpha: 0, duration: 600, onComplete: () => s.destroy() });
    }
  }

  // ---------- Dokunma ----------
  _bas(p) {
    this.basili = true;
    this.sonY = p.y;
    this.sonYon = 0;
    const adim = ADIMLAR[this.gorev][this.adim];
    if (!this.secili) return this._yanlis("Önce aşağıdan bir alet seç 👇");
    if (this.secili !== adim.arac) return this._yanlis(`Bu adım için ${ARACLAR[adim.arac]} lazım!`);
    const dis = this._disBul(p.x, p.y);

    if (this.gorev === "cekme") {
      if (adim.arac === "igne") {
        // Çürük dişin dişetine (dişin kök tarafı) dokun
        const c = this.curuk, gy = c.y + (c.sira === "ust" ? -12 : 12) * this.olcek;
        if (Math.abs(p.x - c.x) < 10 * this.olcek && Math.abs(p.y - gy) < 10 * this.olcek || dis === c) { efekt("igne"); this._parilti(c.x, gy, 3); this._sonrakiAdim(); }
        else this._yanlis("Ay! Yanlış yere iğne yaptın 😖");
      } else if (adim.arac === "kerpeten") {
        if (dis === this.curuk) { this.tutuyor = true; efekt("cit"); }
        else if (dis) this._yanlis("AAAY! O sağlam diş! 😱");
      } else if (adim.arac === "pamuk") {
        const c = this.curuk;
        if (Math.hypot(p.x - c.x, p.y - c.y) < 12 * this.olcek) {
          this.add.image(c.x, c.y, "pamuk").setScale(this.olcek).setDepth(12);
          efekt("pop"); this._sonrakiAdim();
        } else this._yanlis("Pamuk dişin çekildiği boşluğa 🙂");
      }
    } else if (this.gorev === "tel") {
      if (adim.arac === "braket") {
        if (dis && dis.sira === "ust" && !dis.braket) {
          dis.braket = this.add.image(dis.x, dis.y + 3 * this.olcek, "braket").setScale(this.olcek).setDepth(12);
          this.braketler.push(dis);
          efekt("cit");
          this._ilerleme(this.braketler.length / 8);
          if (this.braketler.length === 8) this._sonrakiAdim();
        } else if (dis && dis.sira === "alt") this._yanlis("Şimdilik sadece üst dişler 🙂");
      } else if (adim.arac === "tel") {
        this.telNoktalari = [[p.x, p.y]];
        this.telGecilen = new Set();
      }
    } else if (this.gorev === "temizlik") {
      if (adim.arac === "su") {
        if (Math.hypot(p.x - this.merkez.x, (p.y - this.merkez.y) * 1.4) < 60 * this.olcek) {
          efekt("su");
          for (let i = 0; i < 10; i++) {
            const dm = this.add.image(p.x, p.y, "damla").setScale(this.olcek).setDepth(30);
            this.tweens.add({ targets: dm, x: p.x + Phaser.Math.Between(-60, 60), y: p.y + Phaser.Math.Between(-40, 40), alpha: 0, duration: 500 + i * 30, onComplete: () => dm.destroy() });
          }
          this._parilti(this.merkez.x, this.merkez.y, 10);
          this.time.delayedCall(500, () => this._sonrakiAdim());
        }
      }
    }
  }

  _surukle(p) {
    if (!this.basili || !p.isDown) return;
    const adim = ADIMLAR[this.gorev][this.adim];
    if (!adim) return;

    if (this.gorev === "cekme" && adim.arac === "kerpeten" && this.tutuyor) {
      // Yön değiştirdikçe diş gevşer
      const dy = p.y - this.sonY;
      if (Math.abs(dy) > 4 * this.olcek) {
        const yon = Math.sign(dy);
        if (yon !== this.sonYon) { this.sallama += 0.14; efekt("gicirti"); this.cameras.main.shake(60, 0.003); }
        this.sonYon = yon;
        this.sonY = p.y;
        const c = this.curuk;
        c.sp.setAngle(yon * 8).setY(c.y + yon * 2 * this.olcek);
        this._ilerleme(this.sallama);
        if (this.sallama >= 1) {
          this.tutuyor = false;
          c.cekildi = true;
          efekt("pop");
          this._parilti(c.x, c.y, 8);
          this.tweens.add({ targets: c.sp, y: c.y + (c.sira === "ust" ? 60 : -60), x: c.x + 40, angle: 200, alpha: 0, duration: 600 });
          this._sonrakiAdim();
        }
      }
    }

    if (this.gorev === "tel" && adim.arac === "tel" && this.telNoktalari.length) {
      this.telNoktalari.push([p.x, p.y]);
      for (const d of this.braketler) if (Math.hypot(d.x - p.x, d.y + 3 * this.olcek - p.y) < 7 * this.olcek) this.telGecilen.add(d);
      this.tel.clear().lineStyle(this.olcek, 0x8a8a9a, 1);
      this.tel.strokePoints(this.telNoktalari.map(([x, y]) => ({ x, y })));
      this._ilerleme(this.telGecilen.size / 8);
    }

    if (this.gorev === "temizlik" && adim.arac === "firca") {
      for (const pl of this.plaklar) {
        if (pl.temizlik > 0 && Math.hypot(pl.sp.x - p.x, pl.sp.y - p.y) < 9 * this.olcek) {
          pl.temizlik -= 0.06;
          pl.sp.setAlpha(Math.max(0, pl.temizlik));
          if (Math.random() < 0.25) efekt("firca");
          if (pl.temizlik <= 0) this._parilti(pl.sp.x, pl.sp.y, 3);
        }
      }
      const kalan = this.plaklar.filter((pl) => pl.temizlik > 0).length;
      this._ilerleme(1 - kalan / this.plaklar.length);
      if (!kalan) { this.basili = false; this._sonrakiAdim(); }
    }
  }

  _birak() {
    this.basili = false;
    this.tutuyor = false;
    if (this.curuk && !this.curuk.cekildi) this.curuk.sp.setAngle(0).setY(this.curuk.y);
    if (this.gorev === "tel" && ADIMLAR.tel[this.adim]?.arac === "tel" && this.telNoktalari.length) {
      if (this.telGecilen.size === 8) {
        // Teli braketlere oturt
        this.tel.clear().lineStyle(this.olcek, 0x9a9aaa, 1);
        this.tel.strokePoints(this.braketler.slice().sort((a, b) => a.x - b.x).map((d) => ({ x: d.x, y: d.y + 3 * this.olcek })));
        efekt("cit");
        this._sonrakiAdim();
      } else {
        this.tel.clear();
        this._yanlis(`Tel ${this.telGecilen.size}/8 brakete değdi, tekrar dene`);
      }
      this.telNoktalari = [];
    }
  }

  _lastikTak(renk) {
    for (const d of this.braketler) {
      const g = this.add.graphics().setDepth(21);
      g.lineStyle(this.olcek, Phaser.Display.Color.HexStringToColor(renk).color, 1);
      g.strokeRect(d.x - 3 * this.olcek, d.y, 6 * this.olcek, 6 * this.olcek);
    }
    this._parilti(this.merkez.x, this.merkez.y - 20 * this.olcek, 10);
    this._sonrakiAdim();
  }

  // ---------- Sonuç ----------
  _bitir() {
    clearInterval(this.sureZamanlayici);
    const sn = (this.time.now - this.baslangic) / 1000;
    const hedef = { cekme: 25, tel: 35, temizlik: 25 }[this.gorev];
    let yildiz = 3;
    if (sn > hedef) yildiz--;
    if (sn > hedef * 2) yildiz--;
    if (this.hata >= 2) yildiz--;
    yildiz = Math.max(1, yildiz);
    const kazanc = { cekme: 120, tel: 160, temizlik: 100 }[this.gorev] * (0.5 + yildiz / 6);
    efekt("para");
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${"⭐".repeat(yildiz)}${"☆".repeat(3 - yildiz)}</div>
        <div>Hasta çok memnun! 😁</div>
        <div>Süre: ${Math.round(sn)} sn · Hata: ${this.hata}</div>
        <div class="mini-kazanc">${kazancYazisi(Math.round(kazanc), this.kademe)}</div>
        <div class="dugmeler"><button data-s="bitir">Mesaiyi bitir</button><button data-s="devam">Sonraki hasta ➜</button></div>
      </div>`;
    kok.querySelector('[data-s="bitir"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, false); };
    kok.querySelector('[data-s="devam"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, true); };
  }

  _cik(kazanc, yildiz, devam) {
    clearInterval(this.sureZamanlayici);
    document.getElementById("mini").hidden = true;
    this.geriDon?.(Math.round(kazanc), yildiz, devam);
  }

  // Oyuncu vazgeçerse
  vazgec() { clearInterval(this.sureZamanlayici); document.getElementById("mini").hidden = true; this.geriDon?.(0, 0, false); }
}

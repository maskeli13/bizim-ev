// ============================================================
//  BARİSTA MİNİ OYUNU — Kafede sipariş hazırla (elle dökme)
//
//  Müşteri bir içecek ister. Tezgahtaki malzemeleri parmağınla
//  SÜRÜKLE, bardağın üstüne getir: basılı tuttukça döker.
//  Her adımın bardakta yeşil bir çizgisi var: çizgiye kadar dök, bırak.
//  "Süt köpürt" adımında sürahiyi buhar çubuğuna götür, ibre yeşildeyken bırak.
//  Doğru sıra + doğru miktar + hız = yıldız ve bahşiş.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";
import { karakterDokusuUret, rastgeleGorunum, kareNo } from "../grafik/sayfaKarakter.js";

// miktar: bardak yüksekliğinin ne kadarı (adım hedefi). tip: kap şekli
const MALZEMELER = {
  espresso: { ad: "Espresso", ikon: "☕", renk: 0x4a2a1a, kap: "fincan", miktar: 0.22, ses: "su" },
  sut: { ad: "Süt", ikon: "🥛", renk: 0xf4ead8, kap: "surahi", miktar: 0.4, ses: "cizirti", kopurt: true },
  kopuk: { ad: "Köpük", ikon: "☁️", renk: 0xfffaf0, kap: "kase", miktar: 0.14, ses: "pop" },
  kakao: { ad: "Kakao", ikon: "🟤", renk: 0x7a4a2a, kap: "serpme", miktar: 0, ses: "cit", serpme: true },
  cikolata: { ad: "Çikolata", ikon: "🍫", renk: 0x5a2a1a, kap: "sise", miktar: 0.16, ses: "su" },
  krema: { ad: "Krema", ikon: "🍦", renk: 0xffffff, kap: "sise", miktar: 0.16, ses: "pop" },
  buz: { ad: "Buz", ikon: "🧊", renk: 0xd8f4ff, kap: "kase", miktar: 0.2, ses: "cit", buz: true },
  karamel: { ad: "Karamel", ikon: "🍯", renk: 0xd8902a, kap: "sise", miktar: 0.12, ses: "su" },
  su: { ad: "Sıcak su", ikon: "💧", renk: 0x9ad1ff, kap: "surahi", miktar: 0.35, ses: "su" },
};

const TARIFLER = [
  { ad: "Latte", adimlar: ["espresso", "sut", "kopuk"], taban: 70 },
  { ad: "Cappuccino", adimlar: ["espresso", "sut", "kopuk", "kakao"], taban: 85 },
  { ad: "Mocha", adimlar: ["cikolata", "espresso", "sut", "krema"], taban: 95 },
  { ad: "Sıcak çikolata", adimlar: ["cikolata", "sut", "krema"], taban: 70 },
  { ad: "Karamel macchiato", adimlar: ["karamel", "sut", "espresso", "kopuk"], taban: 95 },
  { ad: "Buzlu latte", adimlar: ["buz", "espresso", "sut"], taban: 75 },
  { ad: "Americano", adimlar: ["espresso", "su"], taban: 60 },
];

const MUSTERI_LAFLARI = ["Bir {} alabilir miyim? 😊", "{} lütfen, çok yorgunum 😴", "Bugün canım {} çekti!", "Sevgilime bir {} 💕", "En güzel {} sizde yapılıyormuş!"];

export class BaristaOyunu extends Phaser.Scene {
  constructor() { super("baristaOyunu"); }

  init(veri) {
    // Sahne her müşteride yeniden kullanılıyor: tüm durumu sıfırla
    this.geriDon = veri.bitince;
    this.kademe = veri.kademe;
    this.tur = veri.tur || 0;
    this.tarif = veri.tarif ? TARIFLER.find((t) => t.ad === veri.tarif) : Phaser.Utils.Array.GetRandom(TARIFLER);
    this.adim = 0;
    this.hata = 0;
    this.sapma = 0; // miktar hatalarının toplamı
    this.katmanlar = []; // { m, yuk }
    this.dokulen = 0; // şu anki adımda dökülen
    this.surukle = null;
    this.kopurtme = null;
    this.bitti = false;
    this.serpme = [];
  }

  create() {
    // Yazılar piksel piksel bozulmasın: yazı dokularını yumuşak filtrele
    this.baslangic = this.time.now;
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.o = Math.max(1, Math.floor(Math.min(W / 135, H / 150)));
    const o = this.o;
    this.tezgahY = H * 0.62;
    this.cameras.main.setBackgroundColor("#2a1a12");
    this._arkaPlan();

    // Müşteri: tezgahın arkasında, sağda
    karakterDokusuUret(this, "musteri", rastgeleGorunum());
    this.musteri = this.add.sprite(W * 0.84, this.tezgahY + 2 * o, "musteri_sayfa", kareNo("on", false, 0)).setOrigin(0.5, 1).setScale(o * 1.4).setDepth(1);
    this.musteriSayac = 0;
    this.balonXY = [W * 0.84, this.tezgahY - 40 * o];

    // Tezgah önü (bardak ve malzemeler bunun üstünde)
    this.add.rectangle(0, this.tezgahY, W, H - this.tezgahY, 0x7a4a2e).setOrigin(0).setDepth(2);
    this.add.rectangle(0, this.tezgahY, W, 3 * o, 0xd8c0a0).setOrigin(0).setDepth(2);
    for (let x = 0; x < W; x += 24 * o) this.add.rectangle(x, this.tezgahY + 3 * o, o, H, 0x6a3e24).setOrigin(0).setDepth(2);

    // Bardak (ortada)
    this.bardak = { x: W * 0.5, y: this.tezgahY + 26 * o, w: 26 * o, h: 40 * o };
    this.bardakG = this.add.graphics().setDepth(6);
    this.akis = this.add.graphics().setDepth(7);

    // Buhar çubuğu (espresso makinesinin yanında)
    this.buhar = { x: W * 0.16 + 26 * o, y: this.tezgahY - 6 * o };

    this._arayuzKur();
    this._malzemeleriDiz();
    this._bardakCiz();
    this._adimGoster();

    this.input.on("pointermove", (p) => this._surukleHareket(p));
    this.input.on("pointerup", () => this._birak());
    this.input.on("pointerupoutside", () => this._birak());
  }

  _arkaPlan() {
    const { W, o } = this, ty = this.tezgahY;
    const g = this.add.graphics().setDepth(0);
    // Tuğla duvar
    g.fillStyle(0x8a4a32).fillRect(0, 0, W, ty);
    for (let y = 0, s = 0; y < ty; y += 8 * o, s++) {
      for (let x = (s % 2) * 8 * o - 8 * o; x < W; x += 16 * o) {
        g.fillStyle(0x9a5a3e).fillRect(x + o, y + o, 14 * o, 6 * o);
      }
    }
    // Menü tahtası
    const mx = W * 0.5 - 40 * o, my = this.H * 0.26;
    g.fillStyle(0x5a3a22).fillRect(mx - 2 * o, my - 2 * o, 84 * o, 34 * o);
    g.fillStyle(0x24302a).fillRect(mx, my, 80 * o, 30 * o);
    for (let i = 0; i < 4; i++) { g.fillStyle(0xf4f0e0, 0.85).fillRect(mx + 6 * o, my + (6 + i * 6) * o, (30 + (i * 7) % 20) * o, o); g.fillStyle(0xffd23f).fillRect(mx + 64 * o, my + (6 + i * 6) * o, 10 * o, o); }
    // Raflar ve kahve çuvalları
    for (const ry of [ty * 0.55]) {
      g.fillStyle(0x5a3a22).fillRect(W * 0.62, ry, W * 0.34, 3 * o);
      for (let i = 0; i < 5; i++) {
        const kx = W * 0.65 + i * 13 * o;
        g.fillStyle(0x2b2a3d).fillRect(kx, ry - 14 * o, 10 * o, 14 * o);
        g.fillStyle([0x7a4a2e, 0xd8902a, 0x5a2a1a, 0xe8d4b0, 0x3a6a3a][i]).fillRect(kx + o, ry - 11 * o, 8 * o, 10 * o);
        g.fillStyle(0xffffff, 0.35).fillRect(kx + o, ry - 13 * o, 8 * o, 2 * o);
      }
    }
    // Espresso makinesi
    const ex = W * 0.16, ey = ty;
    g.fillStyle(0x2b2a3d).fillRect(ex - 24 * o, ey - 46 * o, 48 * o, 46 * o);
    g.fillStyle(0xb8bcc8).fillRect(ex - 22 * o, ey - 44 * o, 44 * o, 42 * o);
    g.fillStyle(0xe8eaf0).fillRect(ex - 22 * o, ey - 44 * o, 44 * o, 5 * o);
    g.fillStyle(0x2b2a3d).fillRect(ex - 12 * o, ey - 30 * o, 24 * o, 5 * o);
    g.fillStyle(0x2b2a3d).fillRect(ex - 3 * o, ey - 25 * o, 6 * o, 8 * o);
    g.fillStyle(0xe0304a).fillRect(ex + 12 * o, ey - 40 * o, 4 * o, 4 * o);
    g.fillStyle(0x5fb35f).fillRect(ex + 6 * o, ey - 40 * o, 4 * o, 4 * o);
    // Basınç saati
    g.fillStyle(0x2b2a3d).fillCircle(ex - 12 * o, ey - 37 * o, 5 * o);
    g.fillStyle(0xffffff).fillCircle(ex - 12 * o, ey - 37 * o, 4 * o);
    g.lineStyle(o, 0xe0304a).lineBetween(ex - 12 * o, ey - 37 * o, ex - 9 * o, ey - 39 * o);
    // Buhar çubuğu
    g.fillStyle(0x8a8e9a).fillRect(ex + 24 * o, ey - 28 * o, 3 * o, 22 * o);
    g.fillStyle(0x2b2a3d).fillRect(ex + 23 * o, ey - 8 * o, 5 * o, 3 * o);
    // Lambalar
    for (const lx of [W * 0.3, W * 0.7]) {
      g.fillStyle(0x2b2a3d).fillRect(lx - o / 2, 0, o, 18 * o);
      g.fillStyle(0xd8902a).fillTriangle(lx - 8 * o, 26 * o, lx + 8 * o, 26 * o, lx, 17 * o);
      g.fillStyle(0xfff0b0, 0.15).fillTriangle(lx - 30 * o, ty, lx + 30 * o, ty, lx, 26 * o);
    }
  }

  // ---------- Malzemeler: tezgahta duran, sürüklenebilir kaplar ----------
  _malzemeleriDiz() {
    const diger = Object.keys(MALZEMELER).filter((m) => !this.tarif.adimlar.includes(m));
    const hepsi = Phaser.Utils.Array.Shuffle([...new Set([...this.tarif.adimlar, ...Phaser.Utils.Array.Shuffle(diger).slice(0, 3)])]);
    const { W, o } = this;
    this.kaplar = [];
    // Bardağın iki yanına diz
    const sol = hepsi.slice(0, Math.ceil(hepsi.length / 2)), sag = hepsi.slice(Math.ceil(hepsi.length / 2));
    const yer = (liste, x0, x1) => liste.forEach((m, i) => {
      const x = liste.length === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (liste.length - 1);
      const ara = liste.length === 1 ? 40 * o : (x1 - x0) / (liste.length - 1);
      this._kapOlustur(m, x, this.tezgahY + 30 * o, Math.min(24 * o, ara - 4));
    });
    yer(sol, W * 0.08, W * 0.36);
    yer(sag, W * 0.64, W * 0.92);
  }

  _kapOlustur(m, x, y, gen) {
    const o = this.o, d = MALZEMELER[m];
    const kap = this.add.container(x, y).setDepth(8);
    const g = this.add.graphics();
    this._kapCiz(g, d);
    const etiket = this._dom(x, y + 4 * o, `${d.ikon} ${d.ad}`, "barista-etiket");
    kap.add([g]);
    // Dokunma alanı komşu kaplarla çakışmasın
    kap.setInteractive(new Phaser.Geom.Rectangle(-gen / 2, -38 * o, gen, 48 * o), Phaser.Geom.Rectangle.Contains);
    kap.m = m; kap.evX = x; kap.evY = y; kap.g = g; kap.etiket = etiket;
    kap.on("pointerdown", (p) => this._tut(kap, p));
    this.kaplar.push(kap);
  }

  _kapCiz(g, d) {
    const o = this.o * 1.4;
    g.clear();
    const K = 0x2b2a3d;
    if (d.kap === "fincan") { // espresso shot bardağı
      g.fillStyle(K).fillRect(-7 * o, -14 * o, 14 * o, 14 * o);
      g.fillStyle(0xf4f4f4).fillRect(-6 * o, -13 * o, 12 * o, 12 * o);
      g.fillStyle(d.renk).fillRect(-5 * o, -11 * o, 10 * o, 6 * o);
      g.fillStyle(K).fillRect(6 * o, -11 * o, 4 * o, 6 * o);
    } else if (d.kap === "surahi") { // metal sürahi
      g.fillStyle(K).fillRect(-8 * o, -22 * o, 16 * o, 22 * o);
      g.fillStyle(d.buz ? 0xd8f4ff : 0xc8ccd4).fillRect(-7 * o, -21 * o, 14 * o, 20 * o);
      g.fillStyle(0xffffff, 0.5).fillRect(-5 * o, -19 * o, 2 * o, 16 * o);
      g.fillStyle(K).fillTriangle(-8 * o, -22 * o, -13 * o, -24 * o, -8 * o, -18 * o);
      g.fillStyle(K).fillRect(8 * o, -18 * o, 4 * o, 10 * o);
      g.fillStyle(d.renk).fillRect(-6 * o, -21 * o, 12 * o, 3 * o);
    } else if (d.kap === "sise") { // sos şişesi
      g.fillStyle(K).fillRect(-6 * o, -22 * o, 12 * o, 22 * o);
      g.fillStyle(d.renk).fillRect(-5 * o, -18 * o, 10 * o, 17 * o);
      g.fillStyle(0xffffff).fillRect(-5 * o, -12 * o, 10 * o, 5 * o);
      g.fillStyle(K).fillRect(-2 * o, -27 * o, 4 * o, 6 * o);
      g.fillStyle(0xe0304a).fillRect(-1 * o, -28 * o, 2 * o, 2 * o);
    } else if (d.kap === "kase") {
      g.fillStyle(K).fillRect(-10 * o, -10 * o, 20 * o, 10 * o);
      g.fillStyle(0xf0f0f0).fillRect(-9 * o, -9 * o, 18 * o, 8 * o);
      g.fillStyle(d.renk).fillRect(-8 * o, -11 * o, 16 * o, 4 * o);
      if (d.buz) for (let i = 0; i < 4; i++) g.fillStyle(0xffffff).fillRect(-7 * o + i * 4 * o, -13 * o, 3 * o, 3 * o);
    } else { // serpme kutusu
      g.fillStyle(K).fillRect(-6 * o, -18 * o, 12 * o, 18 * o);
      g.fillStyle(0xe8d4b0).fillRect(-5 * o, -17 * o, 10 * o, 16 * o);
      g.fillStyle(d.renk).fillRect(-5 * o, -10 * o, 10 * o, 5 * o);
      g.fillStyle(0xb8bcc8).fillRect(-6 * o, -21 * o, 12 * o, 3 * o);
      for (let i = 0; i < 3; i++) g.fillStyle(K).fillRect(-4 * o + i * 3 * o, -20 * o, o, o);
    }
  }

  // ---------- Sürükle & dök ----------
  _tut(kap, p) {
    if (this.bitti || this.kopurtme) return;
    efekt("tik");
    this.surukle = { kap, dokuyor: false, dx: kap.x - p.worldX, dy: kap.y - p.worldY };
    kap.setDepth(20);
    kap.etiket.setVisible(false);
    this.tweens.add({ targets: kap, scale: 1.15, duration: 100 });
    this.dokulen = 0;
  }

  _surukleHareket(p) {
    const s = this.surukle;
    if (!s) return;
    s.kap.x = p.worldX + s.dx;
    s.kap.y = p.worldY + s.dy;
  }

  // Kap bardağın üstünde mi? (ağzı bardağın açık ucunun üstünde)
  _bardakUstunde(kap) {
    const b = this.bardak, o = this.o;
    return Math.abs(kap.x - b.x) < b.w * 0.75 && kap.y < b.y - b.h + 6 * o && kap.y > b.y - b.h - 46 * o;
  }

  _buharUstunde(kap) {
    return Math.abs(kap.x - this.buhar.x) < 18 * this.o && Math.abs(kap.y - this.buhar.y) < 26 * this.o;
  }

  _birak() {
    const s = this.surukle;
    if (!s) return;
    this.surukle = null;
    const kap = s.kap, m = kap.m, d = MALZEMELER[m];
    this.akis.clear();
    this.tweens.add({ targets: kap, angle: 0, scale: 1, duration: 120 });
    const geriKoy = () => this.tweens.add({ targets: kap, x: kap.evX, y: kap.evY, duration: 220, ease: "Back.Out", onComplete: () => { kap.setDepth(8); kap.etiket.setVisible(true); } });
    // Süt sürahisi buhar çubuğunda bırakıldı → köpürtme
    if (d.kopurt && this._buharUstunde(kap) && this.tarif.adimlar[this.adim] === m && !this.sutHazir) {
      kap.setPosition(this.buhar.x - 2 * this.o, this.buhar.y + 18 * this.o);
      return this._kopurtmeBaslat(kap);
    }
    if (s.dokuyor && this.dokulen > 0) this._adimiDegerlendir(m);
    geriKoy();
  }

  update(_, dt) {
    this.musteriSayac += dt;
    this.musteri?.setFrame(kareNo("on", false, this.musteriSayac));
    if (this.kopurtme) this._kopurtmeGuncelle(dt);
    const s = this.surukle;
    if (!s || this.bitti) return;
    const kap = s.kap, d = MALZEMELER[kap.m];
    const ustte = this._bardakUstunde(kap);
    kap.angle = Phaser.Math.Linear(kap.angle, ustte ? (d.serpme ? 160 : -70) : 0, 0.25);
    this.akis.clear();
    if (!ustte) { s.dokuyor = false; return; }
    // Yanlış malzeme: hemen uyar
    if (this.tarif.adimlar[this.adim] !== kap.m) {
      if (!s.uyardi) {
        s.uyardi = true;
        this.hata++;
        efekt("hata");
        this.cameras.main.shake(150, 0.004);
        this._mesaj(`🙅 Sıra ${MALZEMELER[this.tarif.adimlar[this.adim]].ad}'da! (${d.ad} değil)`);
      }
      return;
    }
    if (d.kopurt && !this.sutHazir) {
      if (!s.uyardi) { s.uyardi = true; efekt("hata"); this._mesaj("🥛 Önce sütü buhar çubuğunda köpürt! Sürahiyi makinenin yanındaki çubuğa götür"); }
      return;
    }
    s.dokuyor = true;
    const o = this.o, b = this.bardak;
    if (d.serpme) {
      // Kakao: üstüne serp
      if (Math.random() < 0.5) { this.serpme.push([b.x + Phaser.Math.Between(-b.w / 2 + 4 * o, b.w / 2 - 4 * o), Phaser.Math.Between(0, 2) * o]); efekt("cit"); }
      this.dokulen += dt / 1000;
      this._bardakCiz();
      return;
    }
    const hiz = 0.18 + Math.min(0.1, this.tur * 0.01); // bardak yüksekliği / sn
    this.dokulen += (hiz * dt) / 1000;
    this.sesSayac = (this.sesSayac || 0) + dt;
    if (this.sesSayac > 260) { this.sesSayac = 0; efekt(d.ses); }
    // Akış çizgisi
    const ustY = this._icerikUst() - this.dokulen * b.h;
    this.akis.fillStyle(d.renk).fillRect(kap.x - 13 * o, kap.y - 2 * o, 2 * o, Math.max(0, ustY - kap.y + 2 * o));
    this._bardakCiz();
    if (this.dokulen > d.miktar * 1.8) { this.surukle = null; this._mesaj("💦 Taştı!"); this._adimiDegerlendir(kap.m); this.tweens.add({ targets: kap, x: kap.evX, y: kap.evY, angle: 0, scale: 1, duration: 220, onComplete: () => { kap.setDepth(8); kap.etiket.setVisible(true); } }); this.akis.clear(); }
  }

  _icerikUst() {
    const b = this.bardak;
    return b.y - 3 * this.o - this.katmanlar.reduce((a, k) => a + k.yuk, 0) * b.h;
  }

  _adimiDegerlendir(m) {
    const d = MALZEMELER[m];
    if (d.serpme) {
      if (this.dokulen < 0.4) return this._mesaj("🤏 Biraz daha serp");
      this.katmanlar.push({ m, yuk: 0 });
      return this._adimTamam("✨ Kakao serpildi");
    }
    const oran = this.dokulen / d.miktar;
    const sapma = Math.abs(1 - oran);
    if (oran < 0.55) { // çok az: devam edebilir
      this.katmanlar.push({ m, yuk: this.dokulen, yarim: true });
      this.dokulen = 0;
      this._bardakCiz();
      return this._mesaj("🤏 Az oldu, biraz daha dök");
    }
    // yarım kalmış aynı malzemeyi birleştir
    const son = this.katmanlar[this.katmanlar.length - 1];
    if (son?.yarim && son.m === m) { son.yuk += this.dokulen; son.yarim = false; } else this.katmanlar.push({ m, yuk: this.dokulen });
    this.sapma += Math.min(1, sapma);
    if (sapma > 0.35) this.hata++;
    this._adimTamam(sapma < 0.12 ? "🎯 Tam kararında!" : sapma < 0.35 ? "👍 İyi" : oran > 1 ? "😬 Fazla oldu" : "😬 Biraz az");
  }

  _adimTamam(mesaj) {
    // Yarım kalan katmanı tamamlanmış say
    const son = this.katmanlar[this.katmanlar.length - 1];
    if (son) son.yarim = false;
    this.dokulen = 0;
    this.adim++;
    this.sutHazir = false;
    efekt("tamam");
    this._bardakCiz();
    this._adimGoster();
    this._mesaj(mesaj, true);
    if (this.adim >= this.tarif.adimlar.length) this.time.delayedCall(500, () => this._bitir());
  }

  // ---------- Süt köpürtme: sürahi buhar çubuğunda, ibre yeşildeyken dokun ----------
  _kopurtmeBaslat(kap) {
    efekt("cizirti");
    const o = this.o, x = this.buhar.x - 30 * o, y = this.buhar.y - 52 * o, w = 60 * o, h = 7 * o;
    const yesilBas = 0.5 + Math.random() * 0.3, yesilGen = 0.17;
    const g = this.add.graphics().setDepth(30);
    g.fillStyle(0x2b2a3d).fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle(0xf4ead8).fillRect(x, y, w, h);
    g.fillStyle(0x5fb35f).fillRect(x + w * yesilBas, y, w * yesilGen, h);
    const ibre = this.add.rectangle(x, y + h / 2, 2 * o, h + 6 * o, 0xe0304a).setDepth(31);
    const buharP = this.add.particles(this.buhar.x, this.buhar.y, "beyazNokta", { speedY: { min: -40, max: -20 }, speedX: { min: -10, max: 10 }, lifespan: 600, scale: { start: 1.5, end: 3 }, alpha: { start: 0.6, end: 0 }, frequency: 50 }).setDepth(29);
    this.kopurtme = { g, ibre, x, w, yesilBas, yesilGen, t: 0, kap, buharP };
    this._mesaj("🥛 Süt köpürüyor… ibre YEŞİLDEYKEN ekrana dokun!");
    this.time.delayedCall(150, () => this.input.once("pointerdown", () => this._kopurtmeDurdur()));
  }

  _kopurtmeGuncelle(dt) {
    const a = this.kopurtme;
    a.t += dt;
    const hiz = 1000 - Math.min(450, a.t / 8);
    const faz = (a.t % (hiz * 2)) / hiz;
    a.ibre.x = a.x + (faz <= 1 ? faz : 2 - faz) * a.w;
  }

  _kopurtmeDurdur() {
    const a = this.kopurtme;
    if (!a) return;
    const oran = (a.ibre.x - a.x) / a.w;
    if (oran >= a.yesilBas && oran <= a.yesilBas + a.yesilGen) {
      a.g.destroy(); a.ibre.destroy(); a.buharP.destroy();
      this.kopurtme = null;
      this.sutHazir = true;
      efekt("tamam");
      this._mesaj("✅ Süt köpürdü! Şimdi sürahiyi bardağa götürüp dök", true);
      this.tweens.add({ targets: a.kap, x: a.kap.evX, y: a.kap.evY, angle: 0, scale: 1, duration: 220, onComplete: () => { a.kap.setDepth(8); a.kap.etiket.setVisible(true); } });
    } else {
      this.hata++;
      efekt("hata");
      this.cameras.main.shake(150, 0.004);
      this._mesaj("😬 Kaçtı! Tekrar dene, yeşilde dokun");
      a.t = 0;
      this.time.delayedCall(150, () => this.input.once("pointerdown", () => this._kopurtmeDurdur()));
    }
  }

  // ---------- Bardak çizimi ----------
  _bardakCiz() {
    const g = this.bardakG, { x, y, w, h } = this.bardak, o = this.o;
    g.clear();
    // Tabak
    g.fillStyle(0x2b2a3d).fillEllipse(x, y + o, w + 22 * o, 7 * o);
    g.fillStyle(0xffffff).fillEllipse(x, y, w + 18 * o, 5 * o);
    // İçerik (alttan üste)
    let ust = y - 3 * o;
    for (const k of this.katmanlar) {
      const d = MALZEMELER[k.m];
      if (d.serpme) continue;
      const yuk = Math.min(k.yuk * h, ust - (y - h + 2 * o));
      g.fillStyle(d.renk).fillRect(x - w / 2 + 2 * o, ust - yuk, w - 4 * o, yuk);
      if (d.buz) for (let i = 0; i < 3; i++) g.fillStyle(0xffffff, 0.8).fillRect(x - w / 2 + (4 + i * 7) * o, ust - yuk + 2 * o, 4 * o, 4 * o);
      ust -= yuk;
    }
    // Şu an dökülen
    const surukle = this.surukle;
    if (surukle?.dokuyor && !MALZEMELER[surukle.kap.m].serpme) {
      const yuk = Math.min(this.dokulen * h, ust - (y - h));
      g.fillStyle(MALZEMELER[surukle.kap.m].renk).fillRect(x - w / 2 + 2 * o, ust - yuk, w - 4 * o, yuk);
    }
    // Kakao serpintisi
    g.fillStyle(MALZEMELER.kakao.renk);
    for (const [sx, sy] of this.serpme) g.fillRect(sx, this._icerikUst() - 2 * o + sy, o, o);
    // Hedef çizgisi (şu anki adım)
    const hedefM = this.tarif.adimlar[this.adim];
    if (hedefM && !MALZEMELER[hedefM].serpme) {
      const hy = this._icerikUst() - MALZEMELER[hedefM].miktar * h;
      for (let xx = -w / 2 - 5 * o; xx < w / 2 + 5 * o; xx += 4 * o) g.fillStyle(0x5fd068).fillRect(x + xx, hy, 2.5 * o, o);
    }
    // Cam bardak
    g.lineStyle(2 * o, 0x2b2a3d, 1).strokeRect(x - w / 2, y - h, w, h - 2 * o);
    g.fillStyle(0xffffff, 0.25).fillRect(x - w / 2 + 3 * o, y - h + 3 * o, 3 * o, h - 10 * o);
    g.lineStyle(2 * o, 0x2b2a3d, 1).strokeRect(x + w / 2, y - h * 0.7, 7 * o, h * 0.4);
  }

  // ---------- HTML arayüz ----------
  _arayuzKur() {
    if (!this.textures.exists("beyazNokta")) { const t = this.textures.createCanvas("beyazNokta", 2, 2); t.context.fillStyle = "#fff"; t.context.fillRect(0, 0, 2, 2); t.refresh(); }
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta"></span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev"></div>
      <div class="mini-ilerleme"><div></div></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this.vazgec(); };
    this.$(".mini-hasta").textContent = "Müşteri: " + Phaser.Utils.Array.GetRandom(MUSTERI_LAFLARI).replace("{}", this.tarif.ad);
    this.sureZamanlayici = setInterval(() => {
      const sn = Math.floor((this.time.now - this.baslangic) / 1000);
      this.$(".mini-sure").textContent = `⏱ ${sn} sn  ✖ ${this.hata}`;
    }, 250);
    this._dom(this.balonXY[0], this.balonXY[1], `${this.tarif.ad}?`, "barista-balon");
  }

  // Oyun dünyasındaki bir noktaya HTML yazı koy (tuval iri pikselli, yazılar keskin kalsın)
  _dom(x, y, metin, sinif) {
    const r = this.game.canvas.getBoundingClientRect(), sc = r.width / this.scale.width;
    const el = document.createElement("div");
    el.className = sinif;
    el.textContent = metin;
    el.style.left = `${r.left + x * sc}px`;
    el.style.top = `${r.top + y * sc}px`;
    document.getElementById("mini").appendChild(el);
    return { el, setVisible: (v) => { el.style.visibility = v ? "visible" : "hidden"; } };
  }

  _adimGoster() {
    const t = this.tarif;
    const tarif = t.adimlar.map((m, i) => (i < this.adim ? "✅" : i === this.adim ? "👉" : "▫️") + MALZEMELER[m].ad).join("  ");
    const simdiki = MALZEMELER[t.adimlar[this.adim]];
    const ipucu = !simdiki ? "" : simdiki.kopurt ? " — sürahiyi buhar çubuğuna götür" : simdiki.serpme ? " — kutuyu bardağın üstünde salla" : " — sürükle, bardağın üstünde basılı tut, yeşil çizgide bırak";
    this.$(".mini-gorev").textContent = `${t.ad}: ${tarif}${ipucu}`;
    this.$(".mini-ilerleme > div").style.width = `${(this.adim / t.adimlar.length) * 100}%`;
  }

  _mesaj(metin, iyi) {
    const W = this.W, o = this.o;
    this.mesajYazi?.el.remove();
    this.mesajYazi = this._dom(W / 2, this.bardak.y - this.bardak.h - 24 * o, metin, `barista-mesaj ${iyi ? "iyi" : "kotu"}`);
    const el = this.mesajYazi.el;
    setTimeout(() => el.classList.add("sonuyor"), 1600);
  }

  // ---------- Sonuç ----------
  _bitir() {
    if (this.bitti) return;
    this.bitti = true;
    clearInterval(this.sureZamanlayici);
    const sn = (this.time.now - this.baslangic) / 1000;
    const hedef = this.tarif.adimlar.length * 5 + 4;
    let yildiz = 3;
    if (sn > hedef) yildiz--;
    if (this.hata >= 2 || this.sapma > 0.6) yildiz--;
    yildiz = Math.max(1, yildiz);
    const bahsis = yildiz === 3 ? 25 : 0;
    const kazanc = Math.round(this.tarif.taban * (0.5 + yildiz / 6) + bahsis);
    efekt("para");

    this.tweens.add({ targets: this.musteri, y: this.musteri.y - 5 * this.o, yoyo: true, duration: 150, repeat: 1 });
    const kok = document.getElementById("mini");
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${"⭐".repeat(yildiz)}${"☆".repeat(3 - yildiz)}</div>
        <div>${yildiz === 3 ? "Müşteri bayıldı, bahşiş bıraktı! 😍" : yildiz === 2 ? "Müşteri memnun 😊" : "Biraz uğraştırdı ama içti 🙂"}</div>
        <div>${this.tarif.ad} · Süre: ${Math.round(sn)} sn · Hata: ${this.hata} · Ölçü: %${Math.max(0, Math.round(100 - (this.sapma / this.tarif.adimlar.length) * 100))}</div>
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

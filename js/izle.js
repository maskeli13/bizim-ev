// ============================================================
//  YAKINDAN BAK 👀 — Eşyalara dokununca büyük, canlı bir görünüm açılır
//  - Akvaryum: yüzen balıklar, kabarcıklar. Dokun → yem at, balığa dokun → adı.
//    Gölde tuttuğun balıkları çantadan akvaryuma koyabilirsin.
//  - TV: kanallar (belgesel, yemek, çizgi film, haberler)
//  - Kitaplık: rafta kitaplar, birini seç ve oku
//  Kapatınca karakter eşyayı normal kullanmaya devam eder (etkisi oradan gelir).
// ============================================================
import { esyaVarMi } from "./dekor.js";
import { durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { BALIKLAR, ortamBilgisi, balikVarMi } from "./baliklar.js";
import { balikDokusu } from "./oyunlar/balikOyunu.js";
import { turEylemi, sil } from "./envanter.js";
import { havaDurumu } from "./hava.js";
import { mevsim } from "./mevsim.js";

const AKVARYUM_SINIR = 14;
const VARSAYILAN_BALIKLAR = [
  { id: "japon", ad: "Japon balığı", renk: 0xff8a2a, seviye: 0 },
  { id: "japon2", ad: "Japon balığı", renk: 0xffb040, seviye: 0 },
  { id: "neon", ad: "Neon balığı", renk: 0x4ad0ff, seviye: 0 },
  { id: "melek", ad: "Melek balığı", renk: 0xf0e0a0, seviye: 1 },
];
const akvaryumListesi = () => (OrtakDurum.veri.akvaryum ||= []);
const akvaryumVarMi = () => esyaVarMi("akvaryum");

// Çantadaki balığa "Akvaryuma koy" seçeneği
turEylemi("balik", (esyaId) => {
  if (!akvaryumVarMi()) return [];
  const id = esyaId.replace(/^balik_/, "");
  return [{ yazi: `🐠 Akvaryuma koy (${akvaryumListesi().length}/${AKVARYUM_SINIR})`, fn: () => {
    if (akvaryumListesi().length >= AKVARYUM_SINIR) return UI.bildirim("Akvaryum dolu 🐠 Önce birini göle bırak");
    if (!sil(esyaId)) return;
    akvaryumListesi().push(id);
    ortakKaydet(); durumKaydet();
    efekt("su");
    UI.bildirim(`${BALIKLAR.find((b) => b.id === id)?.ad} akvaryumda yüzüyor 🐠`);
  } }];
});

// Haritadan çağrılır. bitince: kapatınca (ör. kanepeye oturup izlemeye devam)
export function izleAc(sahne, tur, bitince) {
  sahne.scene.pause();
  const kapat = () => {
    document.getElementById("mini").hidden = true;
    sahne.scene.stop("izleSahnesi");
    sahne.scene.resume();
    bitince?.();
  };
  if (tur === "kitaplik") return kitaplikAc(kapat);
  sahne.scene.launch("izleSahnesi", { tur, kapat });
}

// ---------------- KİTAPLIK (DOM) ----------------
function kitaplar() {
  const ortam = ortamBilgisi();
  const tutulmayan = BALIKLAR.filter((b) => !(OrtakDurum.veri.baliklar || {})[b.id]);
  const simdi = BALIKLAR.filter((b) => balikVarMi(b, ortam) && b.seviye >= 2).map((b) => b.ad);
  const balikSayfa = tutulmayan.slice(0, 3).map((b) => `• ${b.ad}: ${[b.mevsim ? b.mevsim.join("/") : "her mevsim", b.saat || "her saat", b.hava === "yagmur" ? "yağmurda" : ""].filter(Boolean).join(", ")}`).join("\n");
  return [
    { ad: "Balıkçının Defteri", renk: "#3f7fd9", sayfalar: [
      "Rıza Amca'nın notları:\n\nUcuz olta ve ekmek içiyle ancak sazan, istavrit gibi balıklar gelir. Nadir balık istiyorsan iyi olta ve iyi yem şart.",
      `Henüz tutmadığınız balıklardan bazıları:\n\n${balikSayfa || "Hepsini tutmuşsunuz, helal olsun! 🏆"}`,
      `Şu an gölde dolaşan nadir balıklar:\n\n${simdi.length ? simdi.join(", ") : "Bugün göl sakin… Belki yağmur yağınca ya da gece?"}\n\nHazine sandığı çıkarsa onu da yeşil kutuda tut, içinden para ve yem çıkar!`,
    ] },
    { ad: "Aşk Şiirleri", renk: "#e0607e", sayfalar: [
      "Kahvemin köpüğünde\nadını çizdim bu sabah,\nsoğumadan içemedim,\nbozulur diye resmin.",
      "Şehrin bütün lambaları\nakşam yedide yanar,\nbenimkiler ise\nsen kapıdan girince.",
      "Göle olta attım,\nbalık değil sen çıktın aklıma;\nbelki de bu yüzden\nhep kaçırıyorum balıkları.",
    ] },
    { ad: "Şehrin Hikayesi", renk: "#9a6a4a", sayfalar: [
      "Bu şehir eskiden küçük bir balıkçı köyüymüş. Göletin etrafında üç ev, bir de fırın varmış.",
      "Yıllar geçtikçe yollar açılmış, AVM, sinema derken şehir büyümüş. Ama eski balıkçılar hâlâ gölün dibinde ışıl ışıl parlayan bir balıktan bahseder…",
      "Derler ki şehrin kuzeyindeki eski mağaranın sonu yoktur. Cesur olan girer, ama dönmeyi de bilmelidir. (Devamı yakında…)",
    ] },
    { ad: "Bahçıvanın Sırları", renk: "#5fb35f", sayfalar: [
      "İlkbaharda her şey daha hızlı büyür 🌸, kışın toprak dinlenir ❄️. Ekinlerini sulamayı unutma, 6 saatte bir susarlar.",
      "Olgunlaşan ürünü hasat edip buzdolabına koyabilir ya da satabilirsin. Karpuz ve balkabağı en kıymetlileri!",
    ] },
    { ad: "Yemek Kitabı", renk: "#ff8f40", sayfalar: [
      "Ocakta yemek pişirirken malzemeleri doğru sırayla at, ateşi kısıp açmayı unutma. Yanık kokusu geliyorsa geç kaldın demektir 😅",
      "Taze tutulmuş balık buzdolabına konur, bir öğün eder. Hem karnınız doyar hem bütçe rahatlar.",
    ] },
    { ad: "Komik Hikayeler", renk: "#ffd23f", sayfalar: [
      "Kedi balıkçıya sormuş: \"Bugün kaç tane tuttun?\"\nBalıkçı: \"Sıfır.\"\nKedi: \"Ben de o kadar bekliyordum zaten.\" 🐱",
      "Adam dişçiye gitmiş: \"Hocam dişim ağrıyor ama korkuyorum.\"\nDişçi: \"Merak etme, ben de korkuyorum, beraber atlatırız.\" 🦷",
      "Kuş, kelebeğe demiş ki: \"Bu kadar renkli olmak yorucu değil mi?\"\nKelebek: \"Yorucu ama fotoğraflarda güzel çıkıyorum.\" 🦋",
    ] },
  ];
}

function kitaplikAc(kapat) {
  const kok = document.getElementById("mini");
  kok.hidden = false;
  const liste = kitaplar();
  const raf = () => {
    kok.innerHTML = `
      <div class="izle-perde"></div>
      <div class="mini-gorev kart" style="z-index:3">📚 Kitaplık · Bir kitap seç</div>
      <div class="kitaplik-raf">${liste.map((k, i) => `<button class="kitap-sirt" data-i="${i}" style="--renk:${k.renk}"><span>${k.ad}</span></button>`).join("")}</div>
      <div class="mini-araclar"><button data-s="kapat">Kalk 🚶</button></div>`;
    kok.querySelectorAll(".kitap-sirt").forEach((b) => (b.onclick = () => { efekt("sayfa"); oku(+b.dataset.i, 0); }));
    kok.querySelector('[data-s="kapat"]').onclick = () => { efekt("tik"); kapat(); };
  };
  const oku = (i, s) => {
    const k = liste[i];
    kok.innerHTML = `
      <div class="izle-perde"></div>
      <div class="kitap-sayfa" style="--renk:${k.renk}">
        <button class="kitap-kapat" data-s="cik">✖</button>
        <div class="kitap-baslik">${k.ad}</div>
        <div class="kitap-metin"></div>
        <div class="kitap-no">${s + 1} / ${k.sayfalar.length}</div>
      </div>
      <div class="mini-araclar"><button data-s="geri">◀</button><button data-s="raf">📚 Rafa koy</button><button data-s="ileri">▶</button></div>`;
    kok.querySelector(".kitap-metin").textContent = k.sayfalar[s];
    kok.querySelector('[data-s="geri"]').disabled = s === 0;
    kok.querySelector('[data-s="ileri"]').disabled = s === k.sayfalar.length - 1;
    kok.querySelector('[data-s="geri"]').onclick = () => { efekt("sayfa"); oku(i, s - 1); };
    kok.querySelector('[data-s="ileri"]').onclick = () => { efekt("sayfa"); oku(i, s + 1); };
    kok.querySelector('[data-s="raf"]').onclick = () => { efekt("tik"); raf(); };
    kok.querySelector('[data-s="cik"]').onclick = (e) => { e.stopPropagation(); efekt("tik"); kapat(); };
    // Sayfanın sağ yarısına dokun: ileri, sol yarısına: geri
    kok.querySelector(".kitap-sayfa").onclick = (e) => {
      if (e.target.closest("button")) return;
      const r = e.currentTarget.getBoundingClientRect();
      const ileri = e.clientX > r.left + r.width / 2;
      if (ileri && s < k.sayfalar.length - 1) { efekt("sayfa"); oku(i, s + 1); }
      else if (!ileri && s > 0) { efekt("sayfa"); oku(i, s - 1); }
    };
  };
  raf();
}

// ---------------- AKVARYUM + TV (Phaser) ----------------
const KANALLAR = [
  { ad: "Belgesel", ikon: "🦌" },
  { ad: "Yemek", ikon: "🍳" },
  { ad: "Çizgi film", ikon: "🐱" },
  { ad: "Haberler", ikon: "📰" },
];

export class IzleSahnesi extends Phaser.Scene {
  constructor() { super("izleSahnesi"); }

  init(v) {
    this.tur = v.tur; this.kapatFn = v.kapat;
    this.t = 0; this.kanal = 0;
  }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.W = W; this.H = H;
    this.o = Math.max(1, Math.floor(Math.min(W / 120, H / 100)));
    balikDokusu(this);
    this.cameras.main.setBackgroundColor("rgba(20,14,28,0.92)");
    this.g = this.add.graphics();
    if (this.tur === "akvaryum") this._akvaryumKur(); else this._tvKur();
    this.events.once("shutdown", () => { this.etiket?.remove(); });
  }

  _arayuz(baslik, ekDugmeler = "") {
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-gorev kart">${baslik}</div>
      <div class="mini-araclar">${ekDugmeler}<button data-s="kapat">Kalk 🚶</button></div>`;
    kok.querySelector('[data-s="kapat"]').onclick = () => { efekt("tik"); this.kapatFn(); };
    return kok;
  }

  // Ekran (CSS piksel) ↔ oyun koordinatı
  _ekrandan(px, py) { const r = this.game.canvas.getBoundingClientRect(); return [((px - r.left) / r.width) * this.W, ((py - r.top) / r.height) * this.H]; }
  _ekrana(x, y) { const r = this.game.canvas.getBoundingClientRect(); return [r.left + (x / this.W) * r.width, r.top + (y / this.H) * r.height]; }

  // -------- Akvaryum --------
  _akvaryumKur() {
    const { W, H, o } = this;
    const tw = Math.min(W * 0.9, 190 * o), th = Math.min(H * 0.62, 110 * o);
    this.tank = { x: (W - tw) / 2, y: H * 0.2, w: tw, h: th };
    const liste = akvaryumListesi();
    const kaynak = [...VARSAYILAN_BALIKLAR, ...liste.map((id) => BALIKLAR.find((b) => b.id === id)).filter(Boolean)];
    this.baliklar = kaynak.map((b) => {
      const img = this.add.image(0, 0, "balikPiksel").setTint(b.renk).setScale(o * (0.5 + (b.seviye ?? 0) * 0.1));
      const t = this.tank;
      return { b, img, x: t.x + Math.random() * t.w, y: t.y + 10 * o + Math.random() * (t.h - 30 * o), vx: 0, vy: 0, hx: 0, hy: 0, bekle: 0, faz: Math.random() * 6 };
    });
    this.yemler = [];
    this.kabarcik = [];
    const kok = this._arayuz(`🐠 Akvaryum · ${this.baliklar.length} balık · Dokun: yem at`, `<button data-s="yem">🍤 Yem at</button>`);
    kok.querySelector('[data-s="yem"]').onclick = () => this._yemAt(this.tank.x + Math.random() * this.tank.w);
    this.input.on("pointerdown", (p) => {
      const tik = this.baliklar.find((f) => Math.abs(f.x - p.x) < 8 * o && Math.abs(f.y - p.y) < 5 * o);
      if (tik) return this._etiket(tik);
      if (p.x > this.tank.x && p.x < this.tank.x + this.tank.w && p.y > this.tank.y && p.y < this.tank.y + this.tank.h) this._yemAt(p.x);
    });
    efekt("su");
  }

  _etiket(f) {
    this.etiket?.remove();
    const d = document.createElement("div");
    d.className = "barista-balon";
    d.textContent = f.b.ad;
    d.style.position = "fixed";
    const [x, y] = this._ekrana(f.x, f.y - 8 * this.o);
    d.style.left = `${x}px`; d.style.top = `${y}px`; d.style.transform = "translate(-50%,-100%)"; d.style.zIndex = 7;
    document.body.appendChild(d);
    this.etiket = d;
    efekt("pop");
    clearTimeout(this._etiketZ);
    this._etiketZ = setTimeout(() => d.remove(), 1500);
  }

  _yemAt(x) {
    efekt("pop");
    for (let i = 0; i < 4; i++) this.yemler.push({ x: x + (Math.random() - 0.5) * 12 * this.o, y: this.tank.y + 2 * this.o, vy: 4 + Math.random() * 4 });
  }

  _akvaryumCiz(dt) {
    const { g, o } = this, t = this.tank, z = this.t;
    g.clear();
    // dolap / ayak
    g.fillStyle(0x6a4028).fillRect(t.x - 6 * o, t.y + t.h, t.w + 12 * o, 14 * o);
    g.fillStyle(0x8a5a3a).fillRect(t.x - 6 * o, t.y + t.h, t.w + 12 * o, 3 * o);
    // su
    g.fillGradientStyle(0x5ac8e8, 0x5ac8e8, 0x1a6a9a, 0x1a6a9a, 1).fillRect(t.x, t.y, t.w, t.h);
    // ışık süzmeleri
    for (let i = 0; i < 4; i++) {
      const x = t.x + ((i * 0.27 + Math.sin(z / 3000 + i) * 0.05) % 1) * t.w;
      g.fillStyle(0xffffff, 0.06).fillTriangle(x, t.y, x + 14 * o, t.y, x + 30 * o, t.y + t.h);
    }
    // kum ve taşlar
    g.fillStyle(0xe8d09a).fillRect(t.x, t.y + t.h - 10 * o, t.w, 10 * o);
    for (let i = 0; i < 18; i++) g.fillStyle([0xb09060, 0x9a8a7a, 0xd0b080][i % 3]).fillRect(t.x + ((i * 37) % 100) / 100 * t.w, t.y + t.h - (4 + (i % 3) * 2) * o, 3 * o, 2 * o);
    // kale
    const kx = t.x + t.w * 0.72, ky = t.y + t.h - 10 * o;
    g.fillStyle(0x8a8a9a).fillRect(kx, ky - 22 * o, 20 * o, 22 * o);
    for (let i = 0; i < 4; i++) g.fillRect(kx + i * 6 * o, ky - 26 * o, 3 * o, 4 * o);
    g.fillStyle(0x2a2a3a).fillRect(kx + 7 * o, ky - 10 * o, 6 * o, 10 * o);
    // bitkiler (sallanır)
    for (const [bx, boy, renk] of [[0.08, 34, 0x3f9a4a], [0.14, 24, 0x5fb35f], [0.5, 28, 0x2f8a3a], [0.92, 38, 0x4fa85a]]) {
      for (let s = 0; s < boy; s += 4) {
        const sal = Math.sin(z / 600 + s / 8 + bx * 10) * (s / boy) * 4 * o;
        g.fillStyle(renk).fillRect(t.x + bx * t.w + sal, t.y + t.h - 10 * o - s * o, 3 * o, 4 * o);
      }
    }
    // kabarcıklar
    if (Math.random() < dt / 180) this.kabarcik.push({ x: t.x + t.w * 0.75 + 10 * o, y: ky - 20 * o, r: (1 + Math.random() * 1.5) * o });
    g.fillStyle(0xffffff, 0.7);
    this.kabarcik = this.kabarcik.filter((b) => { b.y -= dt * 0.03 * o; b.x += Math.sin(b.y / 6) * 0.3; g.fillCircle(b.x, b.y, b.r); return b.y > t.y + 2; });
    // yem taneleri
    g.fillStyle(0xd08a3a);
    for (const y of this.yemler) { y.y = Math.min(t.y + t.h - 11 * o, y.y + (y.vy * dt) / 1000 * o); g.fillRect(y.x, y.y, 2 * o, 2 * o); }
    // cam parlaklığı ve çerçeve
    g.fillStyle(0xffffff, 0.12).fillRect(t.x + 4 * o, t.y + 4 * o, 3 * o, t.h - 18 * o);
    g.lineStyle(3 * o, 0x2b2a3d).strokeRect(t.x, t.y, t.w, t.h);
    g.fillStyle(0x2b2a3d).fillRect(t.x - 2 * o, t.y - 4 * o, t.w + 4 * o, 4 * o);
  }

  _baliklariGuncelle(dt) {
    const t = this.tank, o = this.o;
    for (const f of this.baliklar) {
      // en yakın yeme yüz
      let hedefYem = null, enD = 60 * o;
      for (const y of this.yemler) { const d = Math.hypot(y.x - f.x, y.y - f.y); if (d < enD) { enD = d; hedefYem = y; } }
      if (hedefYem) { f.hx = hedefYem.x; f.hy = hedefYem.y; if (enD < 4 * o) { this.yemler.splice(this.yemler.indexOf(hedefYem), 1); efekt("cit"); } }
      else if ((f.bekle -= dt) <= 0 || Math.hypot(f.hx - f.x, f.hy - f.y) < 3 * o) {
        f.bekle = 1500 + Math.random() * 3000;
        f.hx = t.x + 10 * o + Math.random() * (t.w - 20 * o);
        f.hy = t.y + 8 * o + Math.random() * (t.h - 26 * o);
      }
      const dx = f.hx - f.x, dy = f.hy - f.y, d = Math.hypot(dx, dy) || 1;
      const hiz = (hedefYem ? 40 : 14) * o / 1000;
      f.vx += ((dx / d) * hiz - f.vx) * Math.min(1, dt / 300);
      f.vy += ((dy / d) * hiz * 0.6 - f.vy) * Math.min(1, dt / 300);
      f.x += f.vx * dt; f.y += f.vy * dt;
      f.faz += dt / 300;
      f.img.setPosition(Math.round(f.x), Math.round(f.y + Math.sin(f.faz) * o)).setFlipX(f.vx > 0).setDepth(f.y);
    }
  }

  // -------- TV --------
  _tvKur() {
    const { W, H, o } = this;
    const tw = Math.min(W * 0.62, 140 * o), th = tw * 0.58;
    this.ekran = { x: (W - tw) / 2, y: H * 0.22, w: tw, h: th };
    const kok = this._arayuz("📺 TV", KANALLAR.map((k, i) => `<button data-k="${i}">${k.ikon} ${k.ad}</button>`).join(""));
    kok.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { efekt("tv"); this._kanal(+b.dataset.k); }));
    this.haberYazi = document.createElement("div");
    this.haberYazi.className = "tv-haber";
    kok.appendChild(this.haberYazi);
    this._kanal(Math.floor(Math.random() * KANALLAR.length));
  }

  _kanal(i) {
    this.kanal = i; this.kanalT = 0;
    const kok = document.getElementById("mini");
    kok.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("secili", +b.dataset.k === i));
    kok.querySelector(".mini-gorev").textContent = `📺 ${KANALLAR[i].ikon} ${KANALLAR[i].ad}`;
    this.haberYazi.hidden = i !== 3;
    if (i === 3) {
      const hava = havaDurumu(), m = mevsim();
      const haberler = [
        hava === "yagmur" ? "Meteoroloji uyardı: yağmur sürüyor, şemsiyenizi unutmayın ☔ Balıkçılar ise sevinçli: somon ortaya çıktı!" : hava === "kar" ? "Şehir beyaza büründü ❄️ Kardan adam yapmanın tam zamanı!" : "Hava bugün açık ☀️ Parkta piknik yapanların sayısı artıyor.",
        "Galeride yeni modeller vitrinde: spor araba görenleri büyülüyor 🚗",
        `Balıkçı Rıza: "${m === "kis" ? "Kış gecelerinde gölde ay ışığı gibi parlayan bir balık görüldü" : "Gölde altın rengi bir balık dolaşıyor, iyi yemle şansınızı deneyin"}" 🎣`,
        "Kafede yeni tatlı: çikolatalı kruvasan çok satıyor 🥐",
        "Dişçi kliniği yeni eleman arıyor 🦷 İlgilenenler başvurabilir.",
      ];
      this.haberYazi.textContent = haberler.join("   •   ");
    }
  }

  _tvCiz(dt) {
    const { g, o } = this, e = this.ekran, z = this.t, k = this.kanal;
    g.clear();
    // kasa
    g.fillStyle(0x2b2a3d).fillRect(e.x - 8 * o, e.y - 8 * o, e.w + 16 * o, e.h + 16 * o);
    g.fillStyle(0x3a3a4a).fillRect(e.x - 6 * o, e.y - 6 * o, e.w + 12 * o, e.h + 12 * o);
    g.fillStyle(0x2b2a3d).fillRect(e.x + e.w / 2 - 12 * o, e.y + e.h + 8 * o, 24 * o, 6 * o);
    // ekran içeriği (maske yerine kırpılmış çizim)
    const X = (f) => e.x + f * e.w, Y = (f) => e.y + f * e.h;
    if (this.kanalT < 250) { // kanal geçişi karıncalanma
      for (let i = 0; i < 120; i++) g.fillStyle(Math.random() < 0.5 ? 0xffffff : 0x444444).fillRect(X(Math.random()), Y(Math.random()), 3 * o, 2 * o);
      g.fillStyle(0x888888, 0.4).fillRect(e.x, e.y, e.w, e.h);
    } else if (k === 0) { // belgesel: gün batımı, dağlar, geyik, kuşlar
      g.fillGradientStyle(0xff9a5a, 0xff9a5a, 0xffd28a, 0xffd28a, 1).fillRect(e.x, e.y, e.w, e.h * 0.6);
      g.fillStyle(0xffe08a).fillCircle(X(0.7), Y(0.5), 10 * o);
      g.fillStyle(0x7a5a7a).fillTriangle(X(0), Y(0.6), X(0.3), Y(0.25), X(0.6), Y(0.6));
      g.fillStyle(0x6a4a6a).fillTriangle(X(0.35), Y(0.6), X(0.7), Y(0.3), X(1), Y(0.6));
      g.fillStyle(0x4a7a3a).fillRect(e.x, Y(0.6), e.w, e.h * 0.4);
      const gx = X(((z / 9000) % 1.2) - 0.1);
      g.fillStyle(0x8a5a2a).fillRect(gx, Y(0.72), 12 * o, 5 * o).fillRect(gx + 1 * o, Y(0.77), 2 * o, 5 * o).fillRect(gx + 9 * o, Y(0.77), 2 * o, 5 * o).fillRect(gx + 10 * o, Y(0.66), 4 * o, 6 * o);
      g.fillStyle(0x5a3a1a).fillRect(gx + 11 * o, Y(0.62), o, 3 * o).fillRect(gx + 13 * o, Y(0.62), o, 3 * o);
      g.fillStyle(0x2b2a3d);
      for (let i = 0; i < 3; i++) { const bx = X(((z / 5000 + i * 0.13) % 1)), by = Y(0.2 + i * 0.06), k2 = Math.floor(z / 200 + i) % 2; g.fillRect(bx, by, 3 * o, o).fillRect(bx + 3 * o, by + (k2 ? -o : o), 3 * o, o); }
    } else if (k === 1) { // yemek programı: tencere, buhar, düşen malzemeler
      g.fillStyle(0xf4e8d8).fillRect(e.x, e.y, e.w, e.h);
      for (let i = 0; i < 8; i++) g.fillStyle(0xe0d0b8).fillRect(e.x, Y(i / 8), e.w, o);
      g.fillStyle(0x9a6a4a).fillRect(e.x, Y(0.75), e.w, e.h * 0.25);
      g.fillStyle(0x5a5a6a).fillRect(X(0.35), Y(0.5), e.w * 0.3, e.h * 0.25).fillRect(X(0.32), Y(0.5), e.w * 0.36, 3 * o);
      for (let i = 0; i < 4; i++) { const by = Y(0.45 - (((z / 1500 + i / 4) % 1) * 0.35)); g.fillStyle(0xffffff, 0.6 * (by - e.y) / e.h + 0.1).fillCircle(X(0.42 + i * 0.05) + Math.sin(z / 300 + i) * 3 * o, by, 3 * o); }
      const dt2 = (z / 1200) % 1, renkler = [0xe0304a, 0xff8a2a, 0x5fb35f];
      g.fillStyle(renkler[Math.floor(z / 1200) % 3]).fillRect(X(0.5) - 3 * o, Y(0.05 + dt2 * 0.45), 6 * o, 6 * o);
      // aşçı şapkası
      g.fillStyle(0xffffff).fillRect(X(0.12), Y(0.3), 16 * o, 10 * o).fillCircle(X(0.12) + 8 * o, Y(0.3), 9 * o);
      g.fillStyle(0xe0ac7e).fillRect(X(0.12) + 2 * o, Y(0.3) + 10 * o, 12 * o, 12 * o);
      g.fillStyle(0x2b2a3d).fillRect(X(0.12) + 5 * o, Y(0.3) + 14 * o, 2 * o, 2 * o).fillRect(X(0.12) + 10 * o, Y(0.3) + 14 * o, 2 * o, 2 * o);
    } else if (k === 2) { // çizgi film: kedi topun peşinde
      g.fillStyle(0x9ad8ff).fillRect(e.x, e.y, e.w, e.h);
      g.fillStyle(0x7ad07a).fillRect(e.x, Y(0.72), e.w, e.h * 0.28);
      const tx = (z / 2500) % 2, topX = X(tx < 1 ? tx : 2 - tx), topY = Y(0.62) - Math.abs(Math.sin(z / 260)) * e.h * 0.3;
      g.fillStyle(0xe0304a).fillCircle(topX, topY, 5 * o);
      g.fillStyle(0xffffff).fillRect(topX - 4 * o, topY - o, 8 * o, 2 * o);
      const kx = topX - (tx < 1 ? 26 : -26) * o, ky = Y(0.6);
      g.fillStyle(0xff9a3a).fillRect(kx - 8 * o, ky, 16 * o, 8 * o).fillRect(kx + (tx < 1 ? 6 : -12) * o, ky - 6 * o, 8 * o, 8 * o);
      g.fillTriangle(kx + (tx < 1 ? 6 : -12) * o, ky - 6 * o, kx + (tx < 1 ? 8 : -10) * o, ky - 10 * o, kx + (tx < 1 ? 9 : -9) * o, ky - 6 * o);
      g.fillRect(kx + (tx < 1 ? -11 : 8) * o, ky - 4 * o, 3 * o, 6 * o);
      const ad = Math.floor(z / 150) % 2;
      g.fillStyle(0xd07a2a).fillRect(kx - 6 * o, ky + 8 * o, 3 * o, (ad ? 4 : 2) * o).fillRect(kx + 4 * o, ky + 8 * o, 3 * o, (ad ? 2 : 4) * o);
    } else { // haberler: stüdyo + spiker + alt bant (DOM)
      g.fillStyle(0x2a4a8a).fillRect(e.x, e.y, e.w, e.h);
      g.fillStyle(0x3a5a9a).fillRect(X(0.6), Y(0.1), e.w * 0.32, e.h * 0.4);
      g.fillStyle(0xffd23f).fillRect(X(0.62), Y(0.14), e.w * 0.28, e.h * 0.05);
      g.fillStyle(0x6a4a3a).fillRect(e.x, Y(0.7), e.w, e.h * 0.12);
      const sx = X(0.3);
      g.fillStyle(0x3a3a5a).fillRect(sx - 12 * o, Y(0.45), 24 * o, e.h * 0.25);
      g.fillStyle(0xe0ac7e).fillRect(sx - 7 * o, Y(0.45) - 16 * o, 14 * o, 14 * o);
      g.fillStyle(0x4a3226).fillRect(sx - 8 * o, Y(0.45) - 18 * o, 16 * o, 5 * o);
      g.fillStyle(0x2b2a3d).fillRect(sx - 4 * o, Y(0.45) - 10 * o, 2 * o, 2 * o).fillRect(sx + 2 * o, Y(0.45) - 10 * o, 2 * o, 2 * o);
      g.fillStyle(0xc0504a).fillRect(sx - 3 * o, Y(0.45) - 6 * o, 6 * o, (Math.floor(z / 180) % 2 ? 2 : 1) * o);
      g.fillStyle(0xe0304a).fillRect(e.x, Y(0.86), e.w, e.h * 0.14);
    }
    // tarama çizgileri ve yansıma
    for (let y = e.y; y < e.y + e.h; y += 3 * o) g.fillStyle(0x000000, 0.08).fillRect(e.x, y, e.w, o);
    g.fillStyle(0xffffff, 0.06).fillRect(e.x, e.y, e.w * 0.4, e.h);
  }

  update(_, dt) {
    dt = Math.min(dt, 60);
    this.t += dt; this.kanalT = (this.kanalT || 0) + dt;
    if (this.tur === "akvaryum") { this._akvaryumCiz(dt); this._baliklariGuncelle(dt); }
    else this._tvCiz(dt);
  }
}

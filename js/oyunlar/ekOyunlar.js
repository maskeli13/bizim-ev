// ============================================================
//  EK MİNİ OYUNLAR — her meslek hep aynı şeyi yapmasın diye
//  mesai sırasında asıl mini oyunla karışık gelen kısa oyunlar.
//  Dört motor var, her meslek bunlardan kendi temasıyla kullanır:
//   bul     : doğru kutulara dokun (röntgende çürük diş, arabada çamur…)
//   tut     : basılı tut, çubuk yeşil alana gelince bırak (süt köpürt…)
//   hafiza  : gösterilen sırayı tekrarla (sipariş, buket…)
//   sirala  : ürünleri doğru sırayla seç (poşete ağırdan hafife…)
//  Sahne çoğunlukla DOM (#mini) üzerinde çalışır.
// ============================================================
import { kazancYazisi } from "../meslekler.js";
import { efekt } from "../ses.js";

const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const rastgele = (a) => a[Math.floor(Math.random() * a.length)];

// Her oyunun tanımı: motor + tema. ucret: 3 yıldızda kazanılan temel para.
export const EK_OYUNLAR = {
  // ---- Dişçi ----
  rontgen: { motor: "bul", baslik: "🩻 Röntgen", yazi: "Röntgende çürük dişleri bul ve işaretle", hasta: ["Röntgen çekildi, bakar mısın?", "Bir yerim sızlıyor ama neresi bilmiyorum 😬"],
    ikon: "🦷", hedefSinif: "curuk", izgaraSinif: "rontgen", adet: 16, hedef: [3, 5], sure: 15, ucret: 110 },
  randevu: { motor: "sirala", baslik: "📅 Randevu defteri", yazi: "Hastaları randevu saatine göre (erkenden geçe) sırala", hasta: ["Bekleme salonu karıştı!", "Sıra kimde?"],
    ogeler: () => karistir(["09:00", "09:30", "10:15", "11:00", "11:45", "13:30", "14:00", "15:20"]).slice(0, 5).map((s) => [rastgele(["👵", "👨", "👧", "🧔", "👩", "👴", "🧒"]), s, -parseInt(s.replace(":", ""), 10)]), ucret: 90 },
  // ---- Barista ----
  kopuk: { motor: "tut", baslik: "🥛 Süt köpürt", yazi: "Basılı tut, süt yeşil çizgiye gelince bırak", hasta: ["Köpüğü bol olsun ☁️", "Cappuccino lütfen!"], ikon: "🥛", tur: 3, ucret: 90 },
  siparisHafiza: { motor: "hafiza", baslik: "🧾 Sipariş aklında", yazi: "Siparişi izle, aynı sırayla hazırla", hasta: ["Arkadaşlara da alıyorum, yazar mısın?", "Hepimize bir şeyler 😄"],
    ikonlar: ["☕", "🍵", "🧋", "🥤", "🧁"], uzunluk: 4, ucret: 100 },
  // ---- Çiçekçi ----
  buketHafiza: { motor: "hafiza", baslik: "💐 Buket sırası", yazi: "Müşterinin istediği çiçek sırasını ezberle ve tekrarla", hasta: ["Annemin en sevdiği çiçekler…", "Gelinlik buketi istiyorum 👰"],
    ikonlar: ["🌹", "🌷", "🌻", "🌼", "🪻"], uzunluk: 4, ucret: 110 },
  sulama: { motor: "bul", baslik: "💧 Sera sulama", yazi: "Solmuş çiçeklere dokunup sula", hasta: ["Seradaki çiçekler susamış!"], ikon: "🌷", hedefIkon: "🥀", adet: 16, hedef: [4, 6], sure: 12, ucret: 90 },
  // ---- Kasiyer ----
  poset: { motor: "sirala", baslik: "🛍️ Poşetle", yazi: "Ağır ürünler alta! En ağırdan en hafife doğru poşete koy", hasta: ["Yumurtalar kırılmasın lütfen 🥚", "Poşet de alayım"],
    ogeler: () => karistir([["🍉", "Karpuz", 4000], ["🥛", "Süt", 1000], ["🧴", "Deterjan", 1500], ["🍞", "Ekmek", 300], ["🥚", "Yumurta", 60], ["🍝", "Makarna", 500], ["🥫", "Konserve", 400], ["🍫", "Çikolata", 80]]).slice(0, 5), gramGoster: true, ucret: 90 },
  // ---- Galerici ----
  yikama: { motor: "bul", baslik: "🧽 Arabayı yıka", yazi: "Teslimattan önce çamurlu yerleri iki kez ovala", hasta: ["Arabam pırıl pırıl olsun!"], ikon: "🚗", hedefSinif: "camur", adet: 12, hedef: [4, 5], tik: 2, sure: 15, ucret: 120 },
  cila: { motor: "tut", baslik: "✨ Cila", yazi: "Cilayı basılı tutarak sür, parlaklık yeşil alana gelince bırak", hasta: ["Vitrinde ışıl ışıl dursun"], ikon: "🚘", tur: 3, ucret: 120 },
  // ---- Mısırcı ----
  patlat: { motor: "tut", baslik: "🌽 Mısır patlat", yazi: "Ateşi basılı tut, ısı yeşil alana gelince bırak (yakma!)", hasta: ["Sıcacık olsun 🍿"], ikon: "🔥", tur: 3, ucret: 90 },
  bilet: { motor: "bul", baslik: "🎟️ Bilet kontrol", yazi: "Bu seans Salon 3: yalnızca 3 yazan biletleri al", hasta: ["Film başlıyor, acele!"], ikon: "2", hedefIkon: "3", karisik: ["1", "2", "4"], adet: 15, hedef: [4, 6], sure: 12, ucret: 90, bilet: true },
};

// Hangi meslekte hangi ek oyunlar var
export const MESLEK_EK = {
  disci: ["rontgen", "randevu"], barista: ["kopuk", "siparisHafiza"], cicekci: ["buketHafiza", "sulama"],
  kasiyer: ["poset"], galerici: ["yikama", "cila"], misirci: ["patlat", "bilet"],
};

export class EkOyun extends Phaser.Scene {
  constructor() { super("ekOyun"); }

  init(veri) {
    this.geriDon = veri.bitince;
    this.kademe = veri.kademe;
    this.tanim = EK_OYUNLAR[veri.oyun];
    this.hata = 0;
    this.bitti = false;
    this.cikti = false;
  }

  create() {
    this.cameras.main.setBackgroundColor("#f4e8d8");
    const W = this.scale.width, H = this.scale.height;
    for (let x = 0; x < W; x += 24) this.add.rectangle(x, 0, 12, H, 0xefe0cc).setOrigin(0);
    this.baslangic = Date.now();
    const kok = document.getElementById("mini");
    kok.hidden = false;
    kok.innerHTML = `
      <div class="mini-ust"><span class="mini-hasta"></span><span class="mini-sure"></span><button class="mini-kapat">✖</button></div>
      <div class="mini-gorev"></div>
      <div class="ek-alan"></div>`;
    this.$ = (s) => kok.querySelector(s);
    this.$(".mini-kapat").onclick = () => { efekt("tik"); this._cik(0, 0, false); };
    this.$(".mini-hasta").textContent = `${this.tanim.baslik} · “${rastgele(this.tanim.hasta)}”`;
    this.$(".mini-gorev").textContent = this.tanim.yazi;
    this.alan = this.$(".ek-alan");
    this[`_${this.tanim.motor}`]();
  }

  // ---------- BUL: hedef kutulara dokun ----------
  _bul() {
    const t = this.tanim;
    const hedefSayi = t.hedef[0] + Math.floor(Math.random() * (t.hedef[1] - t.hedef[0] + 1));
    const hedefler = new Set(karistir([...Array(t.adet).keys()]).slice(0, hedefSayi));
    let kalan = hedefSayi, sure = t.sure;
    this.alan.innerHTML = `<div class="ek-izgara"></div>`;
    const izgara = this.alan.firstChild;
    if (t.izgaraSinif) izgara.classList.add(t.izgaraSinif);
    for (let i = 0; i < t.adet; i++) {
      const hedef = hedefler.has(i);
      const b = document.createElement("button");
      b.className = "ek-kutu" + (hedef && t.hedefSinif ? ` ${t.hedefSinif}` : "") + (t.bilet ? " bilet" : "");
      b.textContent = hedef ? t.hedefIkon || t.ikon : t.karisik ? rastgele(t.karisik) : t.ikon;
      let tik = t.tik || 1;
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (this.bitti || b.classList.contains("tamam")) return;
        if (!hedef) { this.hata++; efekt("hata"); b.classList.add("yanlis"); setTimeout(() => b.classList.remove("yanlis"), 300); return; }
        efekt(tik > 1 ? "firca" : "pop");
        if (--tik > 0) { b.classList.add("yarim"); return; }
        b.classList.add("tamam");
        if (--kalan === 0) this._bitir();
      };
      izgara.appendChild(b);
    }
    this._sayac(sure, () => { this.hata += kalan; this._bitir(); });
  }

  // ---------- TUT: basılı tut, doğru yerde bırak ----------
  _tut() {
    const t = this.tanim;
    let tur = 0, puan = 0;
    this.alan.innerHTML = `<div class="ek-tut"><div class="ek-olcek"><div class="ek-bolge"></div><div class="ek-dolgu"></div></div><div class="ek-tur"></div><button class="ek-buyuk"></button></div>`;
    const dolgu = this.alan.querySelector(".ek-dolgu"), bolge = this.alan.querySelector(".ek-bolge"), dg = this.alan.querySelector(".ek-buyuk"), turYazi = this.alan.querySelector(".ek-tur");
    dg.textContent = `${t.ikon} Basılı tut`;
    let deger = 0, basili = false, lo = 0, hi = 0, hiz = 0;
    const yeniTur = () => {
      deger = 0; dolgu.style.height = "0%";
      const gen = 14 - tur * 2; lo = 45 + Math.random() * (40 - gen); hi = lo + gen;
      bolge.style.bottom = `${lo}%`; bolge.style.height = `${gen}%`;
      hiz = 38 + tur * 14;
      turYazi.textContent = `Tur ${tur + 1}/${t.tur}`;
    };
    const dongu = this.time.addEvent({ delay: 30, loop: true, callback: () => {
      if (!basili) return;
      deger = Math.min(100, deger + hiz * 0.03);
      dolgu.style.height = `${deger}%`;
      if (deger >= 100) birak();
    } });
    const birak = () => {
      if (!basili) return;
      basili = false;
      const iyi = deger >= lo && deger <= hi;
      const yakin = !iyi && deger >= lo - 6 && deger <= hi + 6;
      if (iyi) { puan += 2; efekt("tamam"); turYazi.textContent = "Mükemmel! ✨"; }
      else if (yakin) { puan += 1; this.hata++; efekt("tik"); turYazi.textContent = "Az kalsın 🙂"; }
      else { this.hata += 2; efekt("hata"); turYazi.textContent = deger > hi ? "Fazla oldu 😬" : "Az kaldı 😅"; }
      if (++tur >= t.tur) { dongu.remove(); setTimeout(() => this._bitir(), 600); }
      else setTimeout(yeniTur, 700);
    };
    dg.onpointerdown = (e) => { e.preventDefault(); if (tur < t.tur && !this.bitti) { basili = true; efekt("tik"); } };
    dg.onpointerup = dg.onpointerleave = dg.onpointercancel = (e) => { e.preventDefault(); birak(); };
    yeniTur();
  }

  // ---------- HAFIZA: sırayı izle, tekrarla ----------
  _hafiza() {
    const t = this.tanim;
    const sira = Array.from({ length: t.uzunluk }, () => rastgele(t.ikonlar));
    this.alan.innerHTML = `<div class="ek-hafiza"><div class="ek-sira"></div><div class="ek-izgara kucuk"></div></div>`;
    const siraEl = this.alan.querySelector(".ek-sira"), izgara = this.alan.querySelector(".ek-izgara");
    let girilen = [];
    const dugmeler = t.ikonlar.map((ik) => {
      const b = document.createElement("button");
      b.className = "ek-kutu"; b.textContent = ik; b.disabled = true;
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (b.disabled || this.bitti) return;
        const i = girilen.length;
        if (ik !== sira[i]) {
          this.hata++; efekt("hata"); b.classList.add("yanlis"); setTimeout(() => b.classList.remove("yanlis"), 300);
          if (this.hata >= 3) return this._bitir();
          return;
        }
        efekt("pop"); girilen.push(ik);
        siraEl.children[i].textContent = ik; siraEl.children[i].classList.add("tamam");
        if (girilen.length === sira.length) this._bitir();
      };
      izgara.appendChild(b);
      return b;
    });
    siraEl.innerHTML = sira.map(() => `<span class="ek-yuva">?</span>`).join("");
    // Sırayı tek tek göster
    let i = 0;
    const goster = () => {
      if (i > 0) siraEl.children[i - 1].textContent = "?";
      if (i >= sira.length) {
        this.$(".mini-gorev").textContent = "Şimdi aynı sırayla dokun!";
        dugmeler.forEach((b) => (b.disabled = false));
        this.baslangic = Date.now();
        return;
      }
      siraEl.children[i].textContent = sira[i]; efekt("nota");
      i++;
      this.time.delayedCall(850, goster);
    };
    this.time.delayedCall(600, goster);
  }

  // ---------- SIRALA: büyükten küçüğe dokun ----------
  _sirala() {
    const t = this.tanim;
    const ogeler = t.ogeler();
    const dogru = [...ogeler].sort((a, b) => b[2] - a[2]);
    let n = 0;
    this.alan.innerHTML = `<div class="ek-sira"></div><div class="ek-izgara genis"></div>`;
    const siraEl = this.alan.querySelector(".ek-sira"), izgara = this.alan.querySelector(".ek-izgara");
    siraEl.innerHTML = ogeler.map(() => `<span class="ek-yuva">·</span>`).join("");
    for (const o of ogeler) {
      const b = document.createElement("button");
      b.className = "ek-kutu genis";
      b.innerHTML = `<span>${o[0]}</span><small></small>`;
      b.querySelector("small").textContent = t.gramGoster ? `${o[1]} · ${o[2] >= 1000 ? o[2] / 1000 + " kg" : o[2] + " g"}` : o[1];
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (this.bitti || b.classList.contains("tamam")) return;
        if (o !== dogru[n]) { this.hata++; efekt("hata"); b.classList.add("yanlis"); setTimeout(() => b.classList.remove("yanlis"), 300); return; }
        efekt("pop"); b.classList.add("tamam");
        siraEl.children[n].textContent = o[0]; siraEl.children[n].classList.add("tamam");
        if (++n === dogru.length) this._bitir();
      };
      izgara.appendChild(b);
    }
  }

  _sayac(sn, bitince) {
    const yaz = () => (this.$(".mini-sure").textContent = `⏱️ ${sn} sn`);
    yaz();
    this.sayacOlay = this.time.addEvent({ delay: 1000, repeat: sn - 1, callback: () => { sn--; yaz(); if (sn <= 0 && !this.bitti) bitince(); } });
  }

  _bitir() {
    if (this.bitti) return;
    this.bitti = true;
    this.sayacOlay?.remove();
    const sn = (Date.now() - this.baslangic) / 1000;
    let yildiz = 3 - Math.min(2, Math.floor(this.hata / 2)) - (sn > 25 ? 1 : 0);
    yildiz = Math.max(1, yildiz);
    const kazanc = this.tanim.ucret * (0.5 + yildiz / 6);
    efekt("para");
    this.alan.innerHTML = "";
    this.$(".mini-gorev").hidden = true;
    const kok = document.getElementById("mini");
    const div = document.createElement("div");
    div.className = "mini-sonuc";
    div.innerHTML = `
      <div class="mini-yildiz">${"⭐".repeat(yildiz)}${"☆".repeat(3 - yildiz)}</div>
      <div>${yildiz === 3 ? "Kusursuz iş! 😍" : yildiz === 2 ? "Güzel iş 🙂" : "Olsun, bir dahakine 😅"}</div>
      <div>Süre: ${Math.round(sn)} sn · Hata: ${this.hata}</div>
      <div class="mini-kazanc">${kazancYazisi(Math.round(kazanc), this.kademe)}</div>
      <div class="dugmeler"><button data-s="bitir">Mesaiyi bitir</button><button data-s="devam">Sonraki ➜</button></div>`;
    kok.appendChild(div);
    div.querySelector('[data-s="bitir"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, false); };
    div.querySelector('[data-s="devam"]').onclick = () => { efekt("tik"); this._cik(kazanc, yildiz, true); };
  }

  _cik(kazanc, yildiz, devam) {
    if (this.cikti) return;
    this.cikti = true;
    this.bitti = true;
    this.sayacOlay?.remove();
    document.getElementById("mini").hidden = true;
    this.geriDon?.(Math.round(kazanc), yildiz, devam);
  }
}

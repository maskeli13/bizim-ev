// ============================================================
//  OYUN — Ana sahne. Her şeyin birleştiği yer.
//  Akış: karakter seç -> internete bağlan -> evi çiz -> oyna
// ============================================================
import { AYARLAR } from "./ayarlar.js";
import { karakterDokulariUret, ikonDokulariUret, evDokulariUret } from "./pikselSanat.js";
import { KARE, SUTUN, SATIR, PLAN, SUSLER, ESYALAR, HALI, BASLANGIC, yurunebilir, karedekiEsya } from "./ev.js";
import { Karakter } from "./karakter.js";
import { senkronBaslat } from "./senkron.js";
import * as UI from "./arayuz.js";

const IHTIYAC_ADLARI = { aclik: "Açlık", enerji: "Enerji", mutluluk: "Mutluluk", sevgi: "Sevgi" };

class EvSahnesi extends Phaser.Scene {
  constructor() {
    super("ev");
  }

  init(veri) {
    this.benimId = veri.benimId;
    this.partnerId = this.benimId === "oyuncu1" ? "oyuncu2" : "oyuncu1";
    this.benimAd = AYARLAR.karakterler[this.benimId].ad;
    this.partnerAd = AYARLAR.karakterler[this.partnerId].ad;
  }

  async create() {
    // 1) Tüm piksel görselleri üret
    for (const [id, tanim] of Object.entries(AYARLAR.karakterler)) karakterDokulariUret(this, id, tanim);
    ikonDokulariUret(this);
    evDokulariUret(this);

    // 2) Odayı çiz
    this.odayiCiz();

    // 3) Karakterler
    this.ben = new Karakter(this, this.benimId, BASLANGIC[this.benimId]);
    this.partner = new Karakter(this, this.partnerId, BASLANGIC[this.partnerId]);
    this.ihtiyac = this.ihtiyaclariYukle();

    // 4) Dokunmatik kontrol
    this.input.on("pointerdown", (p) => this.dokunuldu(p.worldX, p.worldY));

    // 5) İnternet senkronu
    this.sonGonderilen = "";
    this.gonderSayac = 0;
    this.senkron = await senkronBaslat(this.benimId, this.partnerId, {
      partnerGeldi: (v) => this.partnerVerisi(v),
      olayGeldi: (o) => this.olayGeldi(o),
      baglantiDegisti: (bagli) => {
        if (!bagli) UI.partnerDurumu("İnternet bağlantısı yok…", false);
      },
    });
    if (this.senkron.yerel) {
      UI.partnerDurumu(`Yerel mod: ${this.partnerAd} bilgisayar kontrolünde`, false);
      this.yapayZekaSayac = 2000;
    } else {
      this.partner.uzak = true;
      this.partner.sprite.setAlpha(0.4);
      UI.partnerDurumu(`${this.partnerAd} bekleniyor…`, false);
    }
    this.hazir = true;
  }

  // ---------------- ODA ----------------
  odayiCiz() {
    for (let r = 0; r < SATIR; r++) {
      for (let s = 0; s < SUTUN; s++) {
        const harf = PLAN[r][s];
        const doku = harf === "D" ? "duvar" : harf === "K" ? "kenar" : "zemin";
        this.add.image(s * KARE, r * KARE, doku).setOrigin(0).setDepth(-10);
      }
    }
    // Süpürgelik: duvarın zemine değdiği çizgi
    for (let s = 1; s < SUTUN - 1; s++) this.add.image(s * KARE, 44, "supurgelik").setOrigin(0).setDepth(-9);
    for (const sus of SUSLER) this.add.image(sus.x, sus.y, sus.doku).setOrigin(0).setDepth(-8);
    this.add.image(HALI.x, HALI.y, HALI.doku).setOrigin(0.5, 1).setDepth(-5);

    this.esyaSpritelari = {};
    for (const [id, esya] of Object.entries(ESYALAR)) {
      const sp = this.add.image(esya.x, esya.y, esya.doku).setOrigin(0.5, 1);
      // Yatak alçakta kalsın ki içine yatan karakter üstünde görünsün
      sp.setDepth(id === "yatak" ? esya.y - 40 : esya.y);
      this.esyaSpritelari[id] = sp;
      if (esya.ust) this.add.image(esya.x, esya.y, esya.ust).setOrigin(0.5, 1).setDepth(esya.y);
    }
  }

  // ---------------- DOKUNMA ----------------
  dokunuldu(x, y) {
    if (!this.hazir) return;
    document.getElementById("menu").hidden = true;

    // a) Sevgiline mi dokundun?
    if (this.partner.sprite.getBounds().contains(x, y)) return this.partnerMenusu();

    // b) Bir eşyaya mı? (önce görselin kendisine bak, sonra karesine)
    let esyaId = null;
    for (const [id, sp] of Object.entries(this.esyaSpritelari)) {
      if (sp.getBounds().contains(x, y)) esyaId = id;
    }
    const s = Math.floor(x / KARE), r = Math.floor(y / KARE);
    esyaId = karedekiEsya(s, r) || esyaId;
    if (esyaId) return this.esyayaGit(esyaId);

    // c) Boş zemine: oraya yürü
    if (yurunebilir(s, r)) this.ben.yuru([s, r]);
  }

  esyayaGit(esyaId) {
    const esya = ESYALAR[esyaId];
    if (esya.yonlendir) return this.esyayaGit(esya.yonlendir);
    if (!esya.eylem) return;
    // Sevgilinin kullanmadığı yeri seç
    const doluYer = this.partner.eylem?.esyaId === esyaId ? this.partner.eylem.yerNo : -1;
    const yerNo = esya.yerler.findIndex((_, i) => i !== doluYer);
    if (yerNo < 0) return UI.bildirim(`${this.partnerAd} şu an ${esya.eylem.ad.toLowerCase()} yapıyor`);
    const tamam = this.ben.yuru(esya.yerler[yerNo].kare, () => {
      this.ben.eylemBaslat(esyaId, yerNo);
      UI.bildirim(`${esya.eylem.ad}…`);
    });
    if (!tamam) UI.bildirim("Oraya gidemiyorum 🤔");
  }

  // ---------------- SEVGİLİYLE ETKİLEŞİM ----------------
  partnerMenusu() {
    UI.menuAc([
      { yazi: "Sarıl 🤗", fn: () => this.partnereGit("saril") },
      { yazi: "Öpücük 💋", fn: () => this.partnereGit("opucuk") },
      { yazi: "El salla 👋", fn: () => this.etkilesim("elsalla") },
    ]);
  }

  // Sevgilinin yanındaki boş karelerden birine yürü, sonra etkileşim yap
  partnereGit(tip) {
    const [ps, pr] = this.partner.kare;
    const komsular = [[ps - 1, pr], [ps + 1, pr], [ps, pr + 1], [ps, pr - 1]].filter(([s, r]) => yurunebilir(s, r));
    for (const k of komsular) {
      if (this.ben.yuru(k, () => this.etkilesim(tip))) return;
    }
    UI.bildirim("Yanına gidemedim 🥺");
  }

  etkilesim(tip) {
    const yakin = Phaser.Math.Distance.Between(this.ben.x, this.ben.y, this.partner.x, this.partner.y) < 30;
    if (tip !== "elsalla" && !yakin) return UI.bildirim("Biraz daha yaklaş 😊");
    // Sevgiline doğru dön
    const dx = this.partner.x - this.ben.x, dy = this.partner.y - this.ben.y;
    this.ben.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";

    this.etkilesimEfekti(tip, true);
    this.senkron.olayGonder({ tip });
    if (this.senkron.yerel) this.time.delayedCall(800, () => this.partner.ikonGoster("kalp"));
  }

  // Etkileşimin görsel efekti + ihtiyaçlara etkisi (iki tarafta da çalışır)
  etkilesimEfekti(tip, benBaslattim) {
    const kim = benBaslattim ? this.benimAd : this.partnerAd;
    if (tip === "saril") {
      this.kalpYagmuru(6);
      this.ihtiyacEkle({ sevgi: 30, mutluluk: 5 });
      UI.bildirim(benBaslattim ? "Sarıldınız 🤗" : `${kim} sana sarıldı 🤗`);
    } else if (tip === "opucuk") {
      this.kalpYagmuru(10);
      this.ihtiyacEkle({ sevgi: 40 });
      UI.bildirim(benBaslattim ? "Öpücük verdin 💋" : `${kim} seni öptü 💋`);
    } else if (tip === "elsalla") {
      (benBaslattim ? this.ben : this.partner).ikonGoster("yildiz");
      this.ihtiyacEkle({ mutluluk: 3 });
      if (!benBaslattim) UI.bildirim(`${kim} sana el sallıyor 👋`);
    }
  }

  kalpYagmuru(adet) {
    for (let i = 0; i < adet; i++) {
      this.time.delayedCall(i * 180, () => {
        this.ben.ikonGoster("kalp");
        this.partner.ikonGoster("kalp");
      });
    }
  }

  // ---------------- İNTERNETTEN GELENLER ----------------
  partnerVerisi(v) {
    if (!v) return;
    this.partner.uzakDurumUygula(v);
    this.partner.sprite.setAlpha(v.cevrimici ? 1 : 0.4);
    UI.partnerDurumu(v.cevrimici ? `${this.partnerAd} burada 💕` : `${this.partnerAd} çevrimdışı`, !!v.cevrimici);
  }

  olayGeldi(olay) {
    this.etkilesimEfekti(olay.tip, false);
  }

  // ---------------- İHTİYAÇLAR ----------------
  ihtiyaclariYukle() {
    const kayit = JSON.parse(UI.depo.al(`ihtiyac_${this.benimId}`) || "null");
    const varsayilan = { aclik: 80, enerji: 80, mutluluk: 80, sevgi: 80 };
    if (!kayit) return varsayilan;
    // Oyun kapalıyken de biraz azalsın (ama en fazla 30 puan)
    const dakika = (Date.now() - kayit.zaman) / 60000;
    const ihtiyac = {};
    for (const ad of Object.keys(IHTIYAC_ADLARI)) {
      const azalma = Math.min(30, dakika * AYARLAR.azalmaHizi[ad]);
      ihtiyac[ad] = Phaser.Math.Clamp((kayit.ihtiyac[ad] ?? 80) - azalma, 0, 100);
    }
    return ihtiyac;
  }

  ihtiyaclariKaydet() {
    UI.depo.yaz(`ihtiyac_${this.benimId}`, JSON.stringify({ ihtiyac: this.ihtiyac, zaman: Date.now() }));
  }

  ihtiyacEkle(etki, carpan = 1) {
    for (const [ad, miktar] of Object.entries(etki)) {
      this.ihtiyac[ad] = Phaser.Math.Clamp(this.ihtiyac[ad] + miktar * carpan, 0, 100);
    }
  }

  // ---------------- BİLGİSAYAR KONTROLLÜ SEVGİLİ (yerel mod) ----------------
  yapayZeka(dt) {
    if (this.partner.eylem || this.partner.yol.length) return;
    this.yapayZekaSayac -= dt;
    if (this.yapayZekaSayac > 0) return;
    this.yapayZekaSayac = Phaser.Math.Between(2500, 6000);
    const secenekler = Object.keys(ESYALAR).filter((id) => ESYALAR[id].eylem);
    const id = Phaser.Utils.Array.GetRandom(secenekler);
    const esya = ESYALAR[id];
    const doluYer = this.ben.eylem?.esyaId === id ? this.ben.eylem.yerNo : -1;
    const yerNo = esya.yerler.findIndex((_, i) => i !== doluYer);
    if (yerNo >= 0) this.partner.yuru(esya.yerler[yerNo].kare, () => this.partner.eylemBaslat(id, yerNo));
  }

  // ---------------- HER KARE ----------------
  update(_, dt) {
    if (!this.hazir) return;
    dt = Math.min(dt, 100);

    // Benim karakterim
    const eylemOncesi = this.ben.eylem;
    const sonuc = this.ben.guncelle(dt);
    if (eylemOncesi) {
      // Eylem süresince etkiyi azar azar ekle
      const esya = ESYALAR[eylemOncesi.esyaId];
      const oran = dt / esya.eylem.sure;
      this.ihtiyacEkle(esya.eylem.etki, oran);
      if (esya.birlikte && this.partner.eylem?.esyaId === eylemOncesi.esyaId) {
        this.ihtiyacEkle(esya.birlikte, oran);
      }
    }
    if (sonuc === "bitti") UI.bildirim("Tamamlandı ✨");

    // Sevgilim
    this.partner.guncelle(dt);
    if (this.senkron.yerel) this.yapayZeka(dt);

    // İhtiyaçlar zamanla azalır
    for (const ad of Object.keys(IHTIYAC_ADLARI)) {
      this.ihtiyac[ad] = Math.max(0, this.ihtiyac[ad] - (AYARLAR.azalmaHizi[ad] * dt) / 60000);
    }
    UI.barlariGuncelle(this.ihtiyac);

    // Saniyede ~8 kez durumumu gönder (sadece değiştiyse)
    this.gonderSayac -= dt;
    if (this.gonderSayac <= 0) {
      this.gonderSayac = 125;
      const durum = this.ben.durum();
      const metin = JSON.stringify(durum);
      if (metin !== this.sonGonderilen) {
        this.sonGonderilen = metin;
        this.senkron.durumGonder(durum);
      }
    }
    // Her 3 saniyede ihtiyaçları kaydet + gönder
    this.kayitSayac = (this.kayitSayac ?? 0) - dt;
    if (this.kayitSayac <= 0) {
      this.kayitSayac = 3000;
      this.ihtiyaclariKaydet();
      const yuvarla = Object.fromEntries(Object.entries(this.ihtiyac).map(([k, v]) => [k, Math.round(v)]));
      this.senkron.durumGonder({ ihtiyac: yuvarla });
    }
  }
}

// ---------------- BAŞLAT ----------------
async function baslat() {
  UI.ayarDugmesi();
  const benimId = await UI.karakterSec();
  document.getElementById("hud").hidden = false;

  const oyun = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "oyun",
    width: SUTUN * KARE, // 320
    height: SATIR * KARE, // 240
    pixelArt: true, // pikseller bulanıklaşmasın
    backgroundColor: "#1d1626",
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [],
  });
  oyun.scene.add("ev", EvSahnesi, true, { benimId });
  window.oyun = oyun; // tarayıcı konsolundan kurcalamak için
}

baslat();

// Uygulama gibi çalışsın diye "service worker" kaydı (çevrimdışı açılış)
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

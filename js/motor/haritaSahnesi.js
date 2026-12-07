// ============================================================
//  HARİTA SAHNESİ — Her harita (ev, şehir, AVM...) bu sahneyle
//  çiziliyor. Harita değişince sahne yeni haritayla yeniden başlar.
// ============================================================
import { AYARLAR } from "../ayarlar.js";
import { Durum, IHTIYACLAR, durumKaydet, ihtiyacEkle, paraEkle, benimAd, partnerAd, yonelme } from "../durum.js";
import { selfieCek } from "../selfie.js";
import { yemekPisir } from "../yemek.js";
import { piyanoAc, piyanoDuyuldu } from "../piyano.js";
import { konsolMenusu, konsolOlayi } from "../konsol/konsol.js";
import { zeminiBoya, agacMevsimi, mevsimKur, mevsimBilgi } from "../mevsim.js";
import { yildizIzlenebilir, yildizlaraBak } from "../yildiz.js";
import { MESLEKLER, isTamamlandi, kariyerYazisi, kariyer } from "../meslekler.js";
import { MESLEK_EK } from "../oyunlar/ekOyunlar.js";
import { Ag } from "../ag.js";
import { efekt, muzikCal, motorSesi } from "../ses.js";
import * as UI from "../arayuz.js";
import { karakterDokusuUret, rastgeleGorunum } from "../grafik/sayfaKarakter.js";
import { Karakter, KARE, kareMerkezi } from "./karakter.js";
import { Dokunmatik } from "./dokunmatik.js";
import { marketMenusu, kafeMenusu } from "../dukkanlar.js";
import { postaMenusu, postaKutusuGuncelle } from "../mektup.js";
import { cerceveMenusu, cerceveGuncelle } from "../foto.js";
import { gunIsigiKur } from "../gunIsigi.js";
import { havaKur } from "../hava.js";
import { hareketKur, hareketOnce, hareketSonra } from "../hareket.js";
import { izleAc } from "../izle.js";
import { yanGorevGuncelle, yanGorevHaritaya, kediDokunuldu } from "../yanGorev.js";
import { hikayeOlay, hikayeGuncelle, girisSinematigi, rehberMenusu } from "../hikaye.js";
import { magara, magaraHazirla, magaraKur, magaraDokunuldu, demirciDukkani } from "../magara.js";
import { dogaKur } from "../doga.js";
import { golDokunuldu, balikciDukkani } from "../balik.js";
import { komsuAta, komsuDokunuldu } from "../komsular.js";
import { kuryeBaslat, kuryeGuncelle, kuryeBekleyen } from "../kurye.js";
import { sevgililerGunuMu, sevgililerKur, hediyeAc } from "../sevgililer.js";
import { bahceOlustur, bahceDokunuldu, bahceGuncelle, ciftciDukkani } from "../bahce.js";
import { bebekOlustur, bebekDokunuldu, bebekGuncelle, bebekTeklifEdilebilir, bebekTeklifEt, bebekTeklifiGeldi, hamilelikBasla } from "../bebek.js";
import { sinemaBasla, sinemaBitir, sinemaGuncelle, perdeMenusu } from "../sinema.js";
import { OrtakDurum, ortakKaydet, evGoc } from "../ortakDurum.js";
import { evcilleriOlustur, evcilleriGuncelle, evcilDokunuldu, hayvanDukkani, partnerEvcilGuncelle } from "../evcilIslemleri.js";
import ev from "../haritalar/ev.js";
import sehir from "../haritalar/sehir.js";
import { avm, sinema, disci, market, kafe, galeri } from "../haritalar/binalar.js";
import { evKucuk, evUst, evCati, EvKucuk } from "../haritalar/evKucuk.js";
import { dekorUygula, dekorKur, dekorDokunuldu, mobilyaDukkani, atesMenusu } from "../dekor.js";
import { isikDurumu } from "../gunIsigi.js";
import { arabaOlustur, arabaDokunuldu, parkArabasiGuncelle, arabaylaKapida, farGuncelle, evKapisiIzni, satilikEvMenusu, galeriMenusu, evSahibiMi, disGorunumUygula } from "../emlak.js";
import { aniKaydet } from "../anilar.js";
import { aktiviteMenusu, aktiviteleriKur } from "../aktiviteler.js";
import { agaclariKur, agacDokunuldu } from "../agaclar.js";
import { restoran, spor } from "../haritalar/mekanlar.js";
import { mekanKur, restoranSiparis, restoranBar } from "../mekanlar.js";
import { trafikKur } from "../trafik.js";
import { avmOzel, yemekKatiOtur, kuaforMenusu, hediyeSecenekleri, hediyeMi, hediyeVer, hediyeEfekti } from "../avm.js";

export const HARITALAR = { ev, sehir, avm, sinema, disci, evKucuk, evUst, evCati, market, kafe, galeri, magara, restoran, spor };

// Sahneler arası paylaşılan bilgiler
export const Ortak = { sahne: null, partnerVeri: null, partnerGorunumJson: null };

export class HaritaSahnesi extends Phaser.Scene {
  constructor() { super("harita"); }

  init(veri) {
    this.def = HARITALAR[veri.harita] || ev;
    if (["evKucuk", "evUst", "evCati"].includes(veri.harita) && Durum.kayit.sonEv) EvKucuk.sonEv = Durum.kayit.sonEv = evGoc(Durum.kayit.sonEv);
    this.duzen = veri.duzen || null; // evi düzenleme modu (dekor.js)
    this._duzenAcik = !!veri.duzen;
    this.girisAdi = veri.giris;
    this.baslangicXY = veri.xy;
    this.gecisYapiliyor = false;
  }

  create() {
    Ortak.sahne = this;
    const d = this.def;
    dekorUygula(this, d); // evlerde: plan, zemin/duvar ve yerleştirilen eşyalar
    this.G = d.plan[0].length;
    this.Y = d.plan.length;
    this.nesneler = d.nesneler;

    this._zeminiCiz();
    this._nesneleriYerlestir();

    // --- Ben ---
    const [bx, by, byon] = this._baslangicNoktasi();
    this.ben = new Karakter(this, "ben", [0, 0]);
    this.ben.x = bx; this.ben.y = by; this.ben.yon = byon;
    this.kapidaBasladi = true;
    this.yurumeHizi = AYARLAR.yurumeHizi;

    // --- Sevgilim ---
    this.partner = new Karakter(this, "partner", d.girisler.kapi?.kare ?? [2, 4]);
    this.partner.gorunur(false);
    if (!Ag.yerel) {
      this.partner.uzak = true;
      if (Ortak.partnerVeri) this.partnerVerisi(Ortak.partnerVeri);
    } else if (d.ad === "ev") {
      const bos = this._rastgeleKare(["."]);
      [this.partner.x, this.partner.y] = kareMerkezi(bos);
      this.partner.gorunur(true);
      this.yapayZekaSayac = 1500;
    }

    // --- NPC'ler ---
    this.npcler = [];
    this._npcleriOlustur();

    // --- Evcil hayvanlar (sadece evde) ---
    evcilleriOlustur(this);

    // --- Arabamız (şehirde, evin yanında) ---
    arabaOlustur(this);

    // --- Bebek (beşik evde) ---
    bebekOlustur(this);
    postaKutusuGuncelle(this);
    bahceOlustur(this);
    cerceveGuncelle(this);
    gunIsigiKur(this);
    havaKur(this);
    mevsimKur(this);
    kuryeBekleyen(this);
    yanGorevHaritaya(this);
    sevgililerKur(this);
    dekorKur(this);

    // --- Sinema perdesi ---
    if (d.ad === "sinema") sinemaBasla(this); else sinemaBitir();

    // --- Kamera ---
    const cam = this.cameras.main;
    this.kameraAyarla();
    cam.startFollow(this.ben.sprite, true, 0.15, 0.15, 0, 12);
    cam.setRoundPixels(true);
    cam.fadeIn(250);

    // --- Kontroller ---
    this.dokunmatik = new Dokunmatik(this, (x, y) => this.dokunuldu(x, y));
    hareketKur(this);
    dogaKur(this);
    aktiviteleriKur(this);
    agaclariKur(this);
    mekanKur(this);
    trafikKur(this);
    disGorunumUygula(this);
    magaraKur(this);

    UI.haritaAdi(`${d.baslik} · ${mevsimBilgi().ikon}`);
    muzikCal(d.muzik);
    this.sayaclar = { gonder: 0, kayit: 0, hud: 0, adim: 0 };
    this.sonGonderilen = "";
    this._partnerDurumYaz();
    Ag.canliGonder({ ...this.ben.durum(), harita: d.ad, gorunum: Durum.kayit.gorunum });
    this.sinematik = false;
    if (d.ad === "sehir" && !Durum.kayit.girisSinematik) girisSinematigi(this);
    else hikayeOlay(`harita:${d.ad}`);
  }

  // Ekran boyutu değişince de çağrılır (iPad'i yan/dik çevirince)
  kameraAyarla() {
    const cam = this.cameras.main;
    cam.setSize(this.scale.width, this.scale.height);
    const W = this.G * KARE, H = this.Y * KARE;
    const zoom = Math.min(this.scale.width / W, this.scale.height / H);
    cam.setZoom(zoom > 1 ? Math.min(zoom, 1.6) : 1);
    const vw = this.scale.width / cam.zoom, vh = this.scale.height / cam.zoom;
    cam.setBounds(Math.min(0, (W - vw) / 2), Math.min(0, (H - vh) / 2 - 20), Math.max(W, vw), Math.max(H, vh) + 20);
  }

  // ================= HARİTA ÇİZİMİ =================
  _hucre(s, r) {
    const h = this.def.plan[r][s];
    return h; // "X:sinema:kapi" gibi uzun hücreler de olabilir
  }

  _zeminiCiz() {
    const d = this.def, G = this.G, Y = this.Y;
    const anahtar = `zemin_${d.ad}`;
    if (this.textures.exists(anahtar)) this.textures.remove(anahtar);
    const doku = this.textures.createCanvas(anahtar, G * KARE, Y * KARE);
    const ctx = doku.context;
    this.engel = new Uint8Array(G * Y);
    this.kapilar = new Map();

    for (let r = 0; r < Y; r++) {
      for (let s = 0; s < G; s++) {
        const hucre = this._hucre(s, r);
        const harf = hucre[0];
        let karo = d.karolar[harf];
        let kapi = null;
        if (harf === "X") { kapi = hucre.length > 1 ? hucre.slice(2) : karo?.kapi; if (!karo) karo = { doku: "kaldirim" }; }
        else if (karo?.kapi) kapi = karo.kapi;
        if (!karo) karo = { doku: "kenar", engel: true };
        if (karo.duvar) {
          const kaynak = this.textures.get(karo.duvar).getSourceImage();
          ctx.drawImage(kaynak, 0, Math.min(r, 2) * KARE, KARE, KARE, s * KARE, r * KARE, KARE, KARE);
          this.engel[r * G + s] = 1;
        } else {
          let dokuAdi = karo.doku;
          if (Array.isArray(dokuAdi)) dokuAdi = dokuAdi[(s * 7 + r * 13 + ((s * r) % 5)) % dokuAdi.length];
          else if (typeof dokuAdi === "function") dokuAdi = dokuAdi(s, r);
          ctx.drawImage(this.textures.get(dokuAdi).getSourceImage(), s * KARE, r * KARE);
          if (karo.engel) this.engel[r * G + s] = 1;
        }
        if (kapi) this.kapilar.set(r * G + s, kapi);
      }
    }
    if (d.ad === "sehir") zeminiBoya(ctx, G, Y, KARE, (s, r) => this._hucre(s, r)[0] === "g");
    doku.refresh();
    this.add.image(0, 0, anahtar).setOrigin(0).setDepth(-100);
  }

  _alanEngelle(alan) {
    if (!alan) return;
    const [s0, r0, w, h] = alan;
    for (let r = r0; r < r0 + h; r++) for (let s = s0; s < s0 + w; s++) if (r >= 0 && s >= 0 && r < this.Y && s < this.G) this.engel[r * this.G + s] = 1;
  }

  _nesneleriYerlestir() {
    this.nesneSpritelari = {};
    for (const [id, n] of Object.entries(this.def.nesneler)) {
      if (n.satilikTabelasi && evSahibiMi(n.satilikTabelasi)) continue; // ev alındıysa tabela kalkar
      if (n.sadeceSevgililerGunu && !sevgililerGunuMu()) continue;
      const sp = this.add.image(n.x, n.y, n.doku).setOrigin(0.5, 1).setDepth(n.derinlik ?? n.y).setFlipX(!!n.ayna);
      if (n.ayna) sp.setFlipX(true);
      this.nesneSpritelari[id] = sp;
      for (const e of n.ekler || []) this.add.image(e.x, e.y, e.doku).setOrigin(0.5, 1).setDepth(e.derinlik ?? e.y).setFlipX(!!e.ayna);
      if (n.ust) this.add.image(n.x, n.y, n.ust).setOrigin(0.5, 1).setDepth(n.ustDerinlik ?? n.y + 1);
      if (n.tabela) { const [t, dx, dy] = n.tabela; this.add.image(n.x + dx, n.y + dy, t).setDepth(n.y + 1); }
      if (n.urunler) { // tezgahın üstüne ürün ikonları
        const ara = (sp.width - 16) / Math.max(1, n.urunler.length - 1);
        n.urunler.forEach((u, i) => {
          if (!this.textures.exists(u)) return;
          const im = this.add.image(n.x - sp.width / 2 + 8 + i * ara, n.y - 27 - (i % 2) * 2, u).setOrigin(0.5, 1).setDepth(n.y + 2);
          if (im.width > 10) im.setScale(0.7);
        });
      }
      this._alanEngelle(n.alan);
    }
    for (const sus of this.def.susler || []) {
      const ms = this.def.ad === "sehir" ? agacMevsimi(this, sus.doku, sus.x, sus.y) : { doku: sus.doku };
      const img = this.add.image(sus.x, sus.y, ms.doku);
      if (ms.tint) img.setTint(ms.tint);
      if (sus.olcek) img.setScale(sus.olcek);
      if (sus.orta) img.setOrigin(0.5, 0.5);
      else if (sus.alt || sus.alan) img.setOrigin(0.5, 1);
      else img.setOrigin(0, 0);
      img.setDepth(sus.derinlik ?? (sus.alan ? sus.y : 0));
      this._alanEngelle(sus.alan);
    }
    // Kapı kareleri her zaman yürünebilir
    for (const k of this.kapilar.keys()) this.engel[k] = 0;
  }

  yurunebilir(s, r) {
    return s >= 0 && r >= 0 && s < this.G && r < this.Y && !this.engel[r * this.G + s];
  }

  _baslangicNoktasi() {
    const d = this.def;
    if (this.baslangicXY) {
      const [x, y] = this.baslangicXY;
      if (this.yurunebilir(Math.floor(x / KARE), Math.floor(y / KARE))) return [x, y, "on"];
    }
    const g = d.girisler[this.girisAdi] || d.girisler.kapi || d.girisler.baslangic || Object.values(d.girisler)[0];
    const [x, y] = kareMerkezi(g.kare);
    return [x, y, g.yon || "on"];
  }

  _rastgeleKare(harfler, merkez = null, yaricap = 999) {
    for (let deneme = 0; deneme < 200; deneme++) {
      const s = merkez ? merkez[0] + Phaser.Math.Between(-yaricap, yaricap) : Phaser.Math.Between(0, this.G - 1);
      const r = merkez ? merkez[1] + Phaser.Math.Between(-yaricap, yaricap) : Phaser.Math.Between(0, this.Y - 1);
      if (!this.yurunebilir(s, r) || this.kapilar.has(r * this.G + s)) continue;
      if (harfler.includes(this._hucre(s, r)[0])) return [s, r];
    }
    return this.def.girisler.kapi?.kare ?? [2, 4];
  }

  // ================= NPC'LER =================
  _npcleriOlustur() {
    const d = this.def;
    let tohum = d.ad.length * 31 + 7;
    const rnd = () => ((tohum = (tohum * 9301 + 49297) % 233280) / 233280);
    if (d.npc) {
      for (let i = 0; i < d.npc.adet; i++) {
        const anahtar = `npc_${d.ad}_${i}`;
        karakterDokusuUret(this, anahtar, rastgeleGorunum(rnd));
        const npc = new Karakter(this, anahtar, this._rastgeleKare(d.npc.alanlar));
        npc.hiz = 35 + Math.random() * 15;
        npc.laflar = d.npc.laflar;
        npc.alanlar = d.npc.alanlar;
        npc.bekleme = Math.random() * 3000;
        komsuAta(this, npc, i);
        this.npcler.push(npc);
      }
    }
    (d.sabitNpc || []).forEach((t, i) => {
      const anahtar = `sabitNpc_${d.ad}_${i}`;
      karakterDokusuUret(this, anahtar, t.gorunum || rastgeleGorunum(rnd));
      const npc = new Karakter(this, anahtar, t.kare);
      npc.yon = t.yon;
      npc.laflar = [t.laf];
      npc.lafMeslek = t.lafMeslek; // o işte çalışıyorsan söylenecek laf
      npc.sabit = true;
      npc.nesne = t.nesne; // dokununca bu nesnenin işi açılsın (ör. resepsiyon → iş başvurusu)
      npc.rehber = t.rehber; // Melis ve Arda (hikaye)
      this.npcler.push(npc);
    });
  }

  _npcGuncelle(npc, dt) {
    if (npc.sabit || npc.konusuyor > 0) { npc.konusuyor = (npc.konusuyor || 0) - dt; npc.guncelle(dt); return; }
    if (!npc.yol.length) {
      npc.bekleme -= dt;
      if (npc.bekleme <= 0) {
        npc.bekleme = 2000 + Math.random() * 5000;
        npc.yuru(this._rastgeleKare(npc.alanlar, npc.kare, 10));
      }
    }
    npc.guncelle(dt);
  }

  // ================= DOKUNMA =================
  _ekrana(x, y) {
    const cam = this.cameras.main;
    const rect = this.game.canvas.getBoundingClientRect();
    const sc = rect.width / this.scale.width;
    return [rect.left + (x - cam.worldView.x) * cam.zoom * sc, rect.top + (y - cam.worldView.y) * cam.zoom * sc];
  }

  dokunuldu(x, y) {
    if (this.gecisYapiliyor || this.sinematik) return;
    UI.menuKapat();
    if (dekorDokunuldu(this, x, y)) return;
    if (agacDokunuldu(this, x, y)) return;
    const icinde = (sp) => sp.visible && sp.getBounds().contains(x, y);

    if (magaraDokunuldu(this, x, y)) return;
    if (arabaDokunuldu(this, x, y)) return;
    if (icinde(this.partner.sprite)) return this.partnerMenusu();
    if (evcilDokunuldu(this, x, y)) return;
    if (bebekDokunuldu(this, x, y)) return;
    if (bahceDokunuldu(this, x, y)) return;
    if (golDokunuldu(this, x, y)) return;
    if (kediDokunuldu(this, x, y)) return;

    for (const npc of this.npcler) {
      if (icinde(npc.sprite)) {
        efekt("bildirim");
        npc.durdur();
        npc.konusuyor = 2500;
        const dx = this.ben.x - npc.x, dy = this.ben.y - npc.y;
        npc.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
        const konus = (metin) => { const [sx, sy] = this._ekrana(npc.x, npc.y - 36); UI.konusma(sx, sy, metin); };
        if (npc.rehber) { npc.konusuyor = 4000; konus(npc.laflar[0]); return rehberMenusu(this); }
        if (npc.komsu) { npc.konusuyor = 6000; return komsuDokunuldu(this, npc, konus); }
        const laf = npc.lafMeslek?.[Durum.kayit.meslek] || Phaser.Utils.Array.GetRandom(npc.laflar);
        if (npc.nesne && this.def.nesneler[npc.nesne]) { konus(laf); return this.nesneyeGit(npc.nesne); }
        konus(laf);
        return;
      }
    }

    const s = Math.floor(x / KARE), r = Math.floor(y / KARE);
    // Önce karedeki eşya, sonra görselin kendisi (en öndeki)
    let hedefId = null;
    for (const [id, n] of Object.entries(this.def.nesneler)) {
      if (n.alan && s >= n.alan[0] && s < n.alan[0] + n.alan[2] && r >= n.alan[1] && r < n.alan[1] + n.alan[3]) hedefId = id;
    }
    if (!hedefId) {
      let enOn = -Infinity;
      for (const [id, sp] of Object.entries(this.nesneSpritelari)) {
        const n = this.def.nesneler[id];
        if ((n.eylem || n.bilgi || n.ozel || n.kapiKareleri?.length || n.yonlendir) && icinde(sp) && sp.depth > enOn) { enOn = sp.depth; hedefId = id; }
      }
    }
    if (hedefId) return this.nesneyeGit(hedefId);

    if (this.yurunebilir(s, r)) { efekt("tik"); this.ben.yuru([s, r]); }
  }

  nesneyeGit(id) {
    const n = this.def.nesneler[id];
    if (n.yonlendir) return this.nesneyeGit(n.yonlendir);
    if (n.havuzEvi && !evSahibiMi(n.havuzEvi)) return UI.bildirim("Bu havuz villanın 🏝️ Villayı alırsanız yüzebilirsiniz");
    efekt("tik");

    // Binaya giriş: kapıya yürü (kapıya basınca içeri girilir)
    if (n.kapiKareleri?.length) {
      if (!this.ben.yuru(n.kapiKareleri[0])) UI.bildirim("Oraya gidemiyorum 🤔");
      return;
    }
    // Özel işler (iş başvurusu, mesai...)
    if (n.ozel) {
      const yap = () => this.ozelEylem(n);
      if (n.hedefKare && this.ben.yuru(n.hedefKare, yap)) return;
      return yap();
    }
    // Sadece bilgi veren şeyler
    if (!n.eylem) {
      const goster = () => { efekt(n.ses || "bildirim"); UI.bildirim(n.bilgi || "…"); };
      if (n.hedefKare && this.ben.yuru(n.hedefKare, goster)) return;
      return goster();
    }
    // Şömine: önce sor (ısın / söndür / yak)
    if (n.ates && !this._atesOnay) return atesMenusu(this, id, () => { this._atesOnay = true; this.nesneyeGit(id); this._atesOnay = false; });
    // Eylem: sevgilinin kullanmadığı yeri seç
    const p = this.partner.visible !== false && this.partner.sprite.visible ? this.partner.eylem : null;
    const dolu = p?.nesneId === id ? p.yerNo : -1;
    const yerNo = n.yerler.findIndex((_, i) => i !== dolu);
    if (yerNo < 0) return UI.bildirim(`${partnerAd()} şu an kullanıyor`);
    const tuket = n.eylem.tuketir;
    if (tuket && !(OrtakDurum.veri.esyalar[tuket] > 0)) { efekt("hata"); return UI.bildirim("Buzdolabı boş 🧊 Marketten yiyecek almalısın 🛒"); }
    const tamam = this.ben.yuru(n.yerler[yerNo].kare, () => {
      if (n.eylem.panel === "gardirop") {
        this.ben.yon = n.yerler[yerNo].yon;
        return UI.gardiropAc(Durum.kayit.gorunum, (g) => this.gorunumDegisti(g));
      }
      if (n.eylem.oyun === "konsol") {
        this.ben.yon = n.yerler[yerNo].yon;
        return konsolMenusu(this, () => { this.ben.eylemBaslat(id, yerNo); efekt(n.eylem.ses); UI.bildirim(`${n.eylem.ad}…`); });
      }
      if (n.eylem.izle && !this._izlendi) {
        this.ben.yon = n.yerler[yerNo].yon;
        this._izlendi = true;
        return izleAc(this, n.eylem.izle, () => {
          this._izlendi = false;
          this.ben.eylemBaslat(id, yerNo);
          UI.bildirim(`${n.eylem.ad}…`);
        });
      }
      if (n.eylem.oyun === "restoran") return restoranSiparis(this, id, yerNo);
      if (n.eylem.oyun === "yemekKati") return yemekKatiOtur(this, id, yerNo);
      if (n.eylem.oyun === "kuafor") return kuaforMenusu(this, id, yerNo);
      if (n.eylem.oyun === "piyano") {
        this.ben.yon = n.yerler[yerNo].yon;
        return piyanoAc(this);
      }
      if (n.eylem.oyun === "yemek" && !this._yemekPisiyor) {
        this.ben.yon = n.yerler[yerNo].yon;
        this._yemekPisiyor = true;
        return yemekPisir(this, () => {
          this._yemekPisiyor = false;
          this.ben.eylemBaslat(id, yerNo);
          efekt(n.eylem.ses);
          UI.bildirim(`${n.eylem.ad}…`);
        });
      }
      if (tuket) {
        if (!(OrtakDurum.veri.esyalar[tuket] > 0)) return UI.bildirim("Buzdolabı boş 🧊");
        OrtakDurum.veri.esyalar[tuket]--;
        ortakKaydet();
      }
      this.ben.eylemBaslat(id, yerNo);
      if (n.eylem.ses) efekt(n.eylem.ses);
      UI.bildirim(tuket ? `${n.eylem.ad}… (${OrtakDurum.veri.esyalar[tuket]} öğün kaldı)` : `${n.eylem.ad}…`);
    });
    if (!tamam) UI.bildirim("Oraya gidemiyorum 🤔");
  }

  // ================= İŞ / MESAİ =================
  ozelEylem(n) {
    if (n.ozel === "perde") return perdeMenusu();
    if (n.ozel === "posta") return postaMenusu(this);
    if (n.ozel === "foto") return cerceveMenusu(this);
    if (n.ozel === "hediye") return hediyeAc(this);
    if (n.ozel === "satilikEv") return satilikEvMenusu(this, n);
    if (n.ozel === "aktivite") return aktiviteMenusu(this, n);
    if (n.ozel === "restoranBar") return restoranBar(this);
    if (n.ozel === "avm") return avmOzel(this, n);
    if (n.ozel === "pazar") return marketMenusu(this, n.reyon);
    if (n.ozel === "galeri") return galeriMenusu(this, n);
    if (n.ozel === "balikci") return balikciDukkani(this);
    if (n.ozel === "ciftci") return ciftciDukkani(this);
    if (n.ozel === "demirci") return demirciDukkani(this);
    if (n.ozel === "misirMenu") {
      const isimde = Durum.kayit.meslek === "misirci";
      return UI.menuAc(`Mısır tezgahı 🍿 · Paran: ${Durum.kayit.para} ₺`, [
        { yazi: "🍿 Mısır al — 15 ₺", fn: () => {
          if (Durum.kayit.para < 15) return UI.bildirim("Paran yetmiyor 💸");
          paraEkle(-15); ihtiyacEkle({ aclik: 15, mutluluk: 5 }); durumKaydet();
          efekt("yemek"); this.ben.ikonGoster("yemek"); UI.bildirim("Çıtır çıtır 🍿 Film keyfi başlasın!");
        } },
        isimde ? { yazi: "🍿 Mesaiye başla (mısırcı)", fn: () => this.ozelEylem({ ozel: "mesai", is: "misirci" }) }
          : { yazi: "📝 Mısırcı olarak işe başvur", fn: () => this.ozelEylem({ ozel: "isBasvuru", is: "misirci" }) },
      ]);
    }
    if (n.ozel === "reyon") {
      if (n.reyon === "kasa") return marketMenusu(this);
      return marketMenusu(this, n.reyon);
    }
    if (n.ozel === "dukkan") {
      if (n.dukkan === "hayvan") return hayvanDukkani(this);
      if (n.dukkan === "mobilya") return mobilyaDukkani(this);
      if (n.dukkan === "kiyafet") return UI.gardiropAc(Durum.kayit.gorunum, (g) => this.gorunumDegisti(g), true);
      if (n.dukkan === "market") return marketMenusu(this);
      if (n.dukkan === "kafe") return kafeMenusu(this);
    }
    const meslek = MESLEKLER[n.is];
    if (n.ozel === "isBasvuru") {
      if (Durum.kayit.meslek === n.is) return UI.bildirim(`Zaten bu işte çalışıyorsun (${kariyerYazisi(Durum.kayit, n.is)}). ${meslek.ipucu}`);
      const eski = MESLEKLER[Durum.kayit.meslek];
      return UI.menuAc(`${meslek.ad} — ${meslek.aciklama} Kariyerin: ${kariyerYazisi(Durum.kayit, n.is)}${eski ? ` (${eski.ad.toLowerCase()} işini bırakırsın, kademen saklanır)` : ""}`, [{
        yazi: "İşe başla ✍️",
        fn: () => {
          Durum.kayit.meslek = n.is;
          durumKaydet();
          efekt("tamam");
          UI.bildirim(`Tebrikler, işe alındın: ${meslek.ad} 🎉 ${meslek.ipucu}`);
        },
      }]);
    }
    if (n.ozel === "mesai") {
      // İşe girmemişse uyarmak yerine doğrudan başvuru menüsünü aç
      if (Durum.kayit.meslek !== n.is) return this.ozelEylem({ ozel: "isBasvuru", is: n.is });
      if (meslek.dunya) return kuryeBaslat(this);
      this.mesaiBaslat(meslek);
    }
  }

  mesaiBaslat(meslek, tur = 0) {
    if (Durum.kayit.ihtiyac.enerji < 15) {
      // Mini oyundan "Sonraki müşteri" ile gelindiyse harita duraklatılmış olabilir: mutlaka devam ettir
      if (this.scene.isPaused()) this.scene.resume();
      return UI.bildirim("Mesai bitti, çok yorgunsun 😴 Eve gidip biraz uyu");
    }
    const tenler = ["#f6d0aa", "#f2c79b", "#e0ac7e", "#c68a5c", "#8d5a3b"];
    this.ben.durdur();
    this.scene.pause();
    // Her seferinde aynı oyun gelmesin: asıl mini oyun ile ek oyunlar karışık (art arda aynısı gelmez)
    const secenekler = [null, ...(MESLEK_EK[Durum.kayit.meslek] || [])].filter((o) => o !== this._sonMiniOyun || (MESLEK_EK[Durum.kayit.meslek] || []).length === 0);
    const ek = Phaser.Utils.Array.GetRandom(secenekler);
    this._sonMiniOyun = ek;
    const sahneAdi = ek ? "ekOyun" : meslek.sahne;
    this.scene.launch(sahneAdi, {
      oyun: ek,
      ten: Phaser.Utils.Array.GetRandom(tenler),
      tur,
      kademe: kariyer(Durum.kayit, Durum.kayit.meslek).kademe,
      bitince: (kazanc, yildiz, devam, sonrakiTur) => {
        this.scene.stop(sahneAdi);
        let terfi = null;
        if (kazanc > 0) {
          ({ kazanc, terfi } = isTamamlandi(Durum.kayit, Durum.kayit.meslek, kazanc));
          if (Durum.kayit.kariyerBonus === new Date().toDateString()) kazanc = Math.round(kazanc * 1.1); // kütüphanede çalışıldı
          paraEkle(kazanc);
          ihtiyacEkle({ enerji: -meslek.enerjiMaliyeti, mutluluk: yildiz * 2 - 2 });
          Durum.kayit.kazanilan = (Durum.kayit.kazanilan || 0) + kazanc;
          aniKaydet("maas", meslek.ad);
          durumKaydet();
          Ag.kayitGonder(Durum.kayit);
        }
        if (terfi) {
          this.scene.resume();
          efekt("tamam");
          this.ben.ikonGoster("yildiz");
          return UI.menuAc(`🎉 Terfi! Artık ${terfi.ad} ${meslek.ad.toLowerCase()} oldun. Maaşın %${Math.round((terfi.carpan - 1) * 100)} fazla!`, [
            ...(devam ? [{ yazi: "Çalışmaya devam ▶️", fn: () => this.mesaiBaslat(meslek, sonrakiTur || 0) }] : []),
            { yazi: "Harika! 🥳", fn: () => {} },
          ]);
        }
        if (devam) return this.mesaiBaslat(meslek, sonrakiTur || 0);
        this.scene.resume();
        if (kazanc > 0) { efekt("para"); UI.bildirim(`Mesai bitti! +${kazanc} ₺ 💰`); this.ben.ikonGoster("para"); }
      },
    });
  }

  gorunumDegisti(g) {
    Durum.kayit.gorunum = g;
    karakterDokusuUret(this, "ben", g);
    durumKaydet();
    Ag.canliGonder({ gorunum: g });
    Ag.kayitGonder(Durum.kayit);
    UI.bildirim("Çok yakıştı! ✨");
    this.ben.ikonGoster("yildiz");
  }

  // ================= SEVGİLİYLE ETKİLEŞİM =================
  partnerMenusu() {
    efekt("tik");
    UI.menuAc(partnerAd(), [
      { yazi: "Sarıl 🤗", fn: () => this.partnereGit("saril") },
      { yazi: "Öpücük 💋", fn: () => this.partnereGit("opucuk") },
      { yazi: "El salla 👋", fn: () => this.etkilesim("elsalla") },
      { yazi: "Dans edelim 💃🕺", fn: () => this.partnereGit("dans") },
      ...(yildizIzlenebilir(this) ? [{ yazi: "Yıldızlara bakalım 🌠", fn: () => (Phaser.Math.Distance.Between(this.ben.x, this.ben.y, this.partner.x, this.partner.y) < 80 ? yildizlaraBak(this) : this.partnereGit("yildiz")) }] : []),
      { yazi: "Birlikte fotoğraf çekil 📸", fn: () => (Phaser.Math.Distance.Between(this.ben.x, this.ben.y, this.partner.x, this.partner.y) < 140 ? selfieCek(this) : this.partnereGit("selfie")) },
      ...(Durum.kayit.canta?.cicek > 0 ? [{ yazi: `Çiçek ver 💐 (${Durum.kayit.canta.cicek})`, fn: () => this.partnereGit("cicek") }] : []),
      ...(bebekTeklifEdilebilir(this) ? [{ yazi: "Bebeğimiz olsun mu? 👶", fn: () => this.partnereGit("bebek") }] : []),
      ...(Durum.kayit.canta?.cikolata > 0 ? [{ yazi: `Çikolata ver 🍫 (${Durum.kayit.canta.cikolata})`, fn: () => this.partnereGit("cikolata") }] : []),
      ...hediyeSecenekleri(this),
    ]);
  }

  partnereGit(tip) {
    const [ps, pr] = this.partner.kare;
    const komsular = [[ps - 1, pr], [ps + 1, pr], [ps, pr + 1], [ps, pr - 1]].filter(([s, r]) => this.yurunebilir(s, r));
    komsular.sort((a, b) => Phaser.Math.Distance.Between(...kareMerkezi(a), this.ben.x, this.ben.y) - Phaser.Math.Distance.Between(...kareMerkezi(b), this.ben.x, this.ben.y));
    for (const k of komsular) if (this.ben.yuru(k, () => this.etkilesim(tip))) return;
    UI.bildirim("Yanına gidemedim 🥺");
  }

  etkilesim(tip) {
    if (tip === "selfie") return selfieCek(this);
    if (tip === "yildiz") return yildizlaraBak(this);
    const yakin = Phaser.Math.Distance.Between(this.ben.x, this.ben.y, this.partner.x, this.partner.y) < 36;
    if (tip !== "elsalla" && !yakin) return UI.bildirim("Biraz daha yaklaş 😊");
    const dx = this.partner.x - this.ben.x, dy = this.partner.y - this.ben.y;
    this.ben.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
    if (tip === "bebek") return bebekTeklifEt(this);
    if (hediyeMi(tip) && !hediyeVer(tip)) return;
    if (tip === "cicek" || tip === "cikolata") {
      if (!(Durum.kayit.canta?.[tip] > 0)) return;
      Durum.kayit.canta[tip]--;
      durumKaydet();
    }
    this.etkilesimEfekti(tip, true);
    if (["saril", "opucuk", "cicek", "cikolata", "dans"].includes(tip)) aniKaydet(tip);
    Ag.olayGonder({ tip, harita: this.def.ad });
    if (Ag.yerel) this.time.delayedCall(800, () => this.partner.ikonGoster("kalp"));
  }

  etkilesimEfekti(tip, benBaslattim) {
    if (hediyeMi(tip)) return hediyeEfekti(this, tip, benBaslattim);
    const kim = benBaslattim ? benimAd() : partnerAd();
    if (tip === "saril") {
      efekt("kalp"); this.kalpYagmuru(6); ihtiyacEkle({ sevgi: 30, mutluluk: 5 });
      UI.bildirim(benBaslattim ? "Sarıldınız 🤗" : `${kim} sana sarıldı 🤗`);
    } else if (tip === "opucuk") {
      efekt("opucuk"); this.kalpYagmuru(10); ihtiyacEkle({ sevgi: 40 });
      UI.bildirim(benBaslattim ? "Öpücük verdin 💋" : `${kim} seni öptü 💋`);
    } else if (tip === "cicek") {
      efekt("kalp"); this.kalpYagmuru(8); ihtiyacEkle(benBaslattim ? { sevgi: 15 } : { sevgi: 35, mutluluk: 15 });
      (benBaslattim ? this.partner : this.ben).ikonGoster("cicek");
      UI.bildirim(benBaslattim ? `${yonelme(partnerAd())} çiçek verdin 💐` : `${kim} sana çiçek verdi 💐`);
    } else if (tip === "cikolata") {
      efekt("pop"); this.kalpYagmuru(5); ihtiyacEkle(benBaslattim ? { sevgi: 10 } : { sevgi: 20, mutluluk: 10, aclik: 8 });
      UI.bildirim(benBaslattim ? `${yonelme(partnerAd())} çikolata verdin 🍫` : `${kim} sana çikolata verdi 🍫`);
    } else if (tip === "kahve") {
      efekt("kalp"); ihtiyacEkle({ sevgi: 15, enerji: 15 }); this.ben.ikonGoster("kahve");
      UI.bildirim(`${kim} sana kafeden kahve ısmarladı ☕💕`);
    } else if (tip === "dans") {
      const bitis = this.time.now + 5200;
      this.ben.dansBitis = bitis;
      if (this.partner.sprite.visible) this.partner.dansBitis = bitis;
      ihtiyacEkle({ mutluluk: 15, sevgi: 15, enerji: -3 });
      [0, 1300, 2600, 3900].forEach((t) => this.time.delayedCall(t, () => { efekt("nota"); this.ben.ikonGoster("nota"); if (this.partner.sprite.visible) this.partner.ikonGoster(t % 2600 ? "kalp" : "nota"); }));
      UI.bildirim(benBaslattim ? "Birlikte dans ediyorsunuz 💃🕺" : `${kim} seni dansa kaldırdı 💃🕺`);
    } else if (tip === "elsalla") {
      efekt("elsalla"); (benBaslattim ? this.ben : this.partner).ikonGoster("yildiz"); ihtiyacEkle({ mutluluk: 3 });
      if (!benBaslattim) UI.bildirim(`${kim} sana el sallıyor 👋`);
    }
  }

  kalpYagmuru(adet) {
    for (let i = 0; i < adet; i++) this.time.delayedCall(i * 180, () => { this.ben.ikonGoster("kalp"); if (this.partner.sprite.visible) this.partner.ikonGoster("kalp"); });
  }

  // ================= İNTERNETTEN GELENLER =================
  partnerVerisi(v) {
    if (!v) return;
    if (v.gorunum) {
      const j = JSON.stringify(v.gorunum);
      if (j !== Ortak.partnerGorunumJson) {
        Ortak.partnerGorunumJson = j;
        // Eski sürümle oynayan partnerin görünümü yeni biçimde değilse varsayılanı kullan
        const g = typeof v.gorunum.sayfa === "string" ? v.gorunum : AYARLAR.karakterler[Durum.partnerId].gorunum;
        karakterDokusuUret(this, "partner", g);
      }
    }
    const burada = v.harita === this.def.ad && typeof v.x === "number";
    if (burada && !this.partner.sprite.visible) this.partner.ilkKonum = false;
    this.partner.uzakDurumUygula(v);
    this.partner.gorunur(burada);
    this.partner.sprite.setAlpha(v.cevrimici ? 1 : 0.45);
    partnerEvcilGuncelle(this, burada ? v.evcil : null);
    this._partnerDurumYaz();
  }

  _partnerDurumYaz() {
    const v = Ortak.partnerVeri;
    if (Ag.yerel) return UI.partnerDurumu(this.def.ad === "ev" ? `Yerel mod: ${partnerAd()} bilgisayarda` : "Yerel mod", false);
    if (!v) return UI.partnerDurumu(`${partnerAd()} bekleniyor…`, false);
    if (!v.cevrimici) return UI.partnerDurumu(`${partnerAd()} çevrimdışı`, false);
    const yer = HARITALAR[v.harita]?.baslik ?? "?";
    UI.partnerDurumu(v.harita === this.def.ad ? `${partnerAd()} burada 💕` : `${partnerAd()}: ${yer}`, true);
  }

  olayGeldi(o) {
    if (o.tip === "mektup") return; // mektubun kendisi ortak durumla gelir
    if (o.tip === "kahve") return this.etkilesimEfekti("kahve", false);
    if (o.tip === "piyano") return piyanoDuyuldu(this, o);
    if (o.tip?.startsWith("konsol")) return konsolOlayi(this, o);
    if (o.tip === "bebekTeklif") return bebekTeklifiGeldi(this);
    if (o.tip === "bebekEvet") return hamilelikBasla(this, true);
    if (o.tip === "bebekHayir") return UI.bildirim(`${partnerAd()} biraz daha beklemek istiyor 🙂`);
    if (o.harita && o.harita !== this.def.ad) return UI.bildirim(`${partnerAd()} seni özledi 💌 (${HARITALAR[o.harita]?.baslik})`);
    this.etkilesimEfekti(o.tip, false);
  }

  // ================= GEÇİŞ =================
  gecis(hedef) {
    if (this.gecisYapiliyor) return;
    if (hedef.startsWith("magara:") && !magaraHazirla(this, hedef)) return;
    this.gecisYapiliyor = true;
    const [harita, giris] = hedef.split(":");
    efekt("kapi");
    this.ben.durdur();
    this.cameras.main.fadeOut(250, 29, 22, 38);
    this.cameras.main.once("camerafadeoutcomplete", () => {
      Durum.kayit.konum = { harita, giris };
      durumKaydet();
      this.scene.restart({ harita, giris });
    });
  }

  // ================= YEREL MOD YAPAY ZEKASI =================
  yapayZeka(dt) {
    const p = this.partner;
    if (p.eylem || p.yol.length) return;
    this.yapayZekaSayac -= dt;
    if (this.yapayZekaSayac > 0) return;
    this.yapayZekaSayac = Phaser.Math.Between(2500, 6000);
    const secenekler = Object.keys(this.nesneler).filter((id) => this.nesneler[id].eylem && !this.nesneler[id].eylem.panel);
    const id = Phaser.Utils.Array.GetRandom(secenekler);
    const n = this.nesneler[id];
    const dolu = this.ben.eylem?.nesneId === id ? this.ben.eylem.yerNo : -1;
    const yerNo = n.yerler.findIndex((_, i) => i !== dolu);
    if (yerNo >= 0) p.yuru(n.yerler[yerNo].kare, () => p.eylemBaslat(id, yerNo));
  }

  // ================= HER KARE =================
  update(_, dt) {
    dt = Math.min(dt, 100);
    if (this.gecisYapiliyor) return motorSesi(false);
    // Araba motoru: giderken uğultu yükselir
    if ((this._motorSayac = (this._motorSayac || 0) - dt) <= 0) {
      this._motorSayac = 200;
      motorSesi(!!this.ben.arac, this.ben.yuruyor ? 1 : 0);
    }

    if (this.sinematik) { // sinematik: sadece karakterler oynasın
      this.ben.joystick = null; this.ben.guncelle(dt); this.partner.guncelle(dt);
      for (const npc of this.npcler) this._npcGuncelle(npc, dt);
      return;
    }
    this.ben.joystick = this.dokunmatik.yon();
    const eylem = this.ben.eylem;
    hareketOnce(this);
    const sonuc = this.ben.guncelle(dt);
    hareketSonra(this, dt);
    if (eylem) {
      const n = this.nesneler[eylem.nesneId];
      const ey = eylem.ozel || n.eylem;
      const oran = dt / ey.sure;
      ihtiyacEkle(ey.etki || {}, oran);
      const pe = this.partner.sprite.visible ? this.partner.eylem : null;
      const birlikte = pe && (pe.nesneId === eylem.nesneId || (n.birlikteHerhangi && pe.nesneId.startsWith(n.birlikteHerhangi)));
      const bk = ey.birlikte || n.birlikte;
      if (bk && birlikte) ihtiyacEkle(bk, oran);
    }
    if (sonuc === "bitti") { efekt("tamam"); UI.bildirim("Tamamlandı ✨"); }

    // Adım sesi
    if (this.ben.yuruyor) { this.sayaclar.adim -= dt; if (this.sayaclar.adim <= 0) { efekt("adim"); this.sayaclar.adim = this.ben.kosuyor ? 200 : 320; } }

    // Kapıya bastın mı?
    const k = Math.floor(this.ben.y / KARE) * this.G + Math.floor(this.ben.x / KARE);
    if (this.kapilar.has(k)) {
      if (!this.kapidaBasladi) {
        const hedef = this.kapilar.get(k);
        this.kapidaBasladi = true;
        if (arabaylaKapida(this)) return; // arabayla girilmez
        if (!evKapisiIzni(hedef)) return; // satılık ev: önce satın al
        return this.gecis(hedef);
      }
    }
    else this.kapidaBasladi = false;

    this.partner.guncelle(dt);
    if (Ag.yerel && this.def.ad === "ev") this.yapayZeka(dt);
    for (const npc of this.npcler) this._npcGuncelle(npc, dt);
    evcilleriGuncelle(this, dt);
    bahceGuncelle(this, dt);
    kuryeGuncelle(this);
    yanGorevGuncelle(this, dt);
    hikayeGuncelle(this, dt);
    if (this.def.ad === "sinema") sinemaGuncelle(this, dt);
    if (this.parkArabasi) parkArabasiGuncelle(this);
    if (this.def.ad === "sehir" && OrtakDurum.veri.araba) farGuncelle(this, isikDurumu().lambalar);
    bebekGuncelle(this, dt);

    // İhtiyaçlar zamanla azalır
    for (const ad of IHTIYACLAR) ihtiyacEkle({ [ad]: -(AYARLAR.azalmaHizi[ad] * dt) / 60000 });

    // Ekrandaki barlar (saniyede 5 kez yeter)
    this.sayaclar.hud -= dt;
    if (this.sayaclar.hud <= 0) {
      this.sayaclar.hud = 200;
      const ih = Object.fromEntries(Object.entries(Durum.kayit.ihtiyac).map(([a, v]) => [a, Math.round(v)]));
      UI.barlariGuncelle(ih, Durum.kayit.para);
    }

    // Konumumu gönder (saniyede ~8 kez, sadece değiştiyse)
    this.sayaclar.gonder -= dt;
    if (this.sayaclar.gonder <= 0) {
      this.sayaclar.gonder = 125;
      const durum = { ...this.ben.durum(), harita: this.def.ad, evcil: Durum.kayit.gezdirilen || null };
      const j = JSON.stringify(durum);
      if (j !== this.sonGonderilen) { this.sonGonderilen = j; Ag.canliGonder(durum); }
    }
    // Kalıcı kayıt (3 saniyede bir)
    this.sayaclar.kayit -= dt;
    if (this.sayaclar.kayit <= 0) {
      this.sayaclar.kayit = 3000;
      Durum.kayit.konum = { harita: this.def.ad, xy: [Math.round(this.ben.x), Math.round(this.ben.y)] };
      durumKaydet();
      Ag.kayitGonder(Durum.kayit);
    }
  }
}

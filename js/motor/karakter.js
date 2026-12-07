// ============================================================
//  KARAKTER — Yürüme (dokunarak veya joystick ile), animasyon,
//  eylemler ve kafa üstü ikonlar. Oyuncular ve NPC'ler kullanır.
// ============================================================
import { yolBul } from "./yolBul.js";
import { AYARLAR } from "../ayarlar.js";
import { kareNo } from "../grafik/sayfaKarakter.js";

export const KARE = 16;
const ZIPLA_SURE = 420;
// Kare (sütun, satır) -> ayak noktası (piksel)
export const kareMerkezi = ([s, r]) => [s * KARE + 8, r * KARE + 13];

export class Karakter {
  // sahne: HaritaSahnesi, dokuAnahtari: sayfaKarakter'in ürettiği doku öneki ("<anahtar>_sayfa")
  constructor(sahne, dokuAnahtari, kare) {
    this.sahne = sahne;
    this.doku = dokuAnahtari;
    [this.x, this.y] = kareMerkezi(kare);
    this.sprite = sahne.add.sprite(this.x, this.y, `${dokuAnahtari}_sayfa`, 3).setOrigin(0.5, 1);
    this.golge = sahne.add.ellipse(this.x, this.y, 12, 4, 0x000000, 0.2);
    this.yon = "on";
    this.yol = [];
    this.varinca = null;
    this.eylem = null; // { nesneId, yerNo, gecen, sure }
    this.yuruyor = false;
    this.animSayac = Math.random() * 1000; // herkes aynı anda kıpırdamasın
    this.ikonSayac = 0;
    this.derinlik = null;
    this.uzak = false;
    this.uzakHedef = null;
    this.hiz = AYARLAR.yurumeHizi;
    this.joystick = null; // { x, y } -1..1
    this.arac = null; // araba kullanıyorsa arabanın dokusu (ör. "arabaKirmizi")
    this.animCarpan = 1; // koşarken adımlar hızlanır
    this.ziplaBas = -1e9;
    this.ziplaSay = 0;
  }

  // Zıpla (sadece görsel). Zaten havadaysa false döner.
  zipla() {
    const t = this.sahne.time.now;
    if (this.arac || t - this.ziplaBas < ZIPLA_SURE) return false;
    if (this.eylem) this.eylemBitir();
    this.ziplaBas = t;
    this.ziplaSay++;
    return true;
  }

  get kare() {
    if (this.eylem) {
      const yer = this.sahne.nesneler[this.eylem.nesneId]?.yerler?.[this.eylem.yerNo];
      if (yer) return yer.kare;
    }
    return [Math.floor(this.x / KARE), Math.floor(this.y / KARE)];
  }

  yuru(hedefKare, varinca = null) {
    if (this.eylem) this.eylemBitir();
    const yol = yolBul((s, r) => this.sahne.yurunebilir(s, r), this.kare, hedefKare);
    if (!yol) return false;
    yol.shift();
    this.yol = yol;
    this.varinca = varinca;
    if (!yol.length && varinca) { this.varinca = null; varinca(); }
    return true;
  }

  durdur() { this.yol = []; this.varinca = null; }

  // ozel: bu oturum için nesnenin eylemini geçersiz kılar (ör. restoranda sipariş edilen yemek)
  eylemBaslat(nesneId, yerNo, ozel = null) {
    const nesne = this.sahne.nesneler[nesneId];
    const yer = nesne.yerler[yerNo];
    this.eylem = { nesneId, yerNo, gecen: 0, sure: (ozel || nesne.eylem).sure, ozel };
    this.yon = yer.yon;
    if (yer.poz) {
      [this.x, this.y] = yer.poz;
      this.derinlik = yer.derinlik ?? this.y + 10;
    }
    this.ikonSayac = 0;
  }

  eylemBitir() {
    if (!this.eylem) return;
    const yer = this.sahne.nesneler[this.eylem.nesneId]?.yerler?.[this.eylem.yerNo];
    if (yer?.poz) [this.x, this.y] = kareMerkezi(yer.kare);
    this.eylem = null;
    this.derinlik = null;
  }

  ikonGoster(ad) {
    const ikon = this.sahne.add.image(this.x + Phaser.Math.Between(-4, 4), this.y - 34, `ikon_${ad}`).setDepth(5000);
    this.sahne.tweens.add({ targets: ikon, y: ikon.y - 16, alpha: 0, duration: 1300, ease: "Sine.easeOut", onComplete: () => ikon.destroy() });
  }

  guncelle(dt) {
    let sonuc = null;
    if (this.uzak) this._uzakGuncelle(dt);
    else sonuc = this._yerelGuncelle(dt);
    this._ciz(dt);
    return sonuc;
  }

  // Ayak noktasının etrafı yürünebilir mi? (joystick çarpışması)
  _bosMu(x, y) {
    const s = this.sahne;
    return [[-4, -2], [4, -2], [-4, 1], [4, 1]].every(([dx, dy]) => s.yurunebilir(Math.floor((x + dx) / KARE), Math.floor((y + dy) / KARE)));
  }

  _yerelGuncelle(dt) {
    this.yuruyor = false;
    const adim = (this.hiz * dt) / 1000;

    // Joystick ile serbest hareket
    if (this.joystick && (this.joystick.x || this.joystick.y)) {
      if (this.eylem) this.eylemBitir();
      this.yol = []; this.varinca = null;
      const { x: jx, y: jy } = this.joystick;
      const nx = this.x + jx * adim * 1.15, ny = this.y + jy * adim * 1.15;
      if (this._bosMu(nx, this.y)) this.x = nx;
      if (this._bosMu(this.x, ny)) this.y = ny;
      this.yon = Math.abs(jx) > Math.abs(jy) ? (jx > 0 ? "sag" : "sol") : jy > 0 ? "on" : "arka";
      this.yuruyor = true;
    } else if (this.yol.length) {
      const [hx, hy] = kareMerkezi(this.yol[0]);
      const dx = hx - this.x, dy = hy - this.y;
      const mesafe = Math.hypot(dx, dy);
      if (mesafe <= adim) {
        this.x = hx; this.y = hy;
        this.yol.shift();
        if (!this.yol.length && this.varinca) { const f = this.varinca; this.varinca = null; f(); }
      } else {
        this.x += (dx / mesafe) * adim;
        this.y += (dy / mesafe) * adim;
        this.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
      }
      this.yuruyor = true;
    }

    if (this.eylem) {
      this.eylem.gecen += dt;
      const tanim = this.eylem.ozel || this.sahne.nesneler[this.eylem.nesneId].eylem;
      this._eylemIkonu(dt, tanim);
      if (this.eylem.gecen >= this.eylem.sure) { this.eylemBitir(); return "bitti"; }
    }
    return null;
  }

  _eylemIkonu(dt, tanim) {
    this.ikonSayac -= dt;
    if (this.ikonSayac <= 0 && tanim?.ikon) { this.ikonGoster(tanim.ikon); this.ikonSayac = 1100; }
  }

  uzakDurumUygula(v) {
    if (!v || typeof v.x !== "number") return; // henüz konum gelmediyse bekle
    this.uzakHedef = v;
    if (!this.ilkKonum) { this.x = v.x; this.y = v.y; this.ilkKonum = true; }
  }

  _uzakGuncelle(dt) {
    const v = this.uzakHedef;
    if (!v) return;
    const k = Math.min(1, dt / 90);
    this.x += (v.x - this.x) * k;
    this.y += (v.y - this.y) * k;
    if (Math.hypot(v.x - this.x, v.y - this.y) > 80) { this.x = v.x; this.y = v.y; }
    this.yon = v.yon || "on";
    this.yuruyor = !!v.yuruyor;
    this.arac = v.arac || null;
    if (typeof v.zp === "number" && this._sonZp !== undefined && v.zp !== this._sonZp) this.ziplaBas = this.sahne.time.now;
    this._sonZp = v.zp;
    this.animCarpan = v.kos ? 1.7 : 1;
    this.derinlik = v.derinlik ?? null;
    const nesne = v.eylem && this.sahne.nesneler[v.eylem];
    this.eylem = nesne ? { nesneId: v.eylem, yerNo: v.yerNo ?? 0, gecen: 0, sure: 1 } : null;
    if (nesne) this._eylemIkonu(dt, nesne.eylem);
  }

  // Arabanın egzozundan hafif duman (giderken daha sık)
  _egzoz(dt) {
    this._dumanSayac = (this._dumanSayac || 0) - dt;
    if (this._dumanSayac > 0) return;
    this._dumanSayac = this.yuruyor ? 140 : 520;
    const w = this.sprite.width;
    let dx = this.yon === "sag" ? -w / 2 + 2 : this.yon === "sol" ? w / 2 - 2 : -w / 2 + 6;
    const dy = this.yon === "arka" ? -3 : this.yon === "on" ? -14 : -6;
    const d = this.sahne.add.circle(this.x + dx, this.y + dy, 2, 0xd8d8e0, 0.55).setDepth(this.yon === "on" ? this.y - 1 : this.y + 1);
    const yonX = this.yon === "sag" ? -1 : this.yon === "sol" ? 1 : (Math.random() - 0.5);
    this.sahne.tweens.add({ targets: d, x: d.x + yonX * 10, y: d.y - 6 - Math.random() * 4, scale: 2.4, alpha: 0, duration: 900, onComplete: () => d.destroy() });
  }

  _ciz(dt) {
    this.animSayac += dt * (this.animCarpan || 1);
    // Doku yeniden üretilmiş olabilir (gardırop), o yüzden nesneyi karşılaştırıyoruz
    if (this.arac) {
      // Arabadayken: araba görseli (yandan), sağa giderken çevrilir, hafif sallanır
      // Yöne göre görünüş: yandan (sağa giderken aynalı), önden (aşağı), arkadan (yukarı)
      const gorunus = this.yon === "on" ? `${this.arac}_on` : this.yon === "arka" ? `${this.arac}_arka` : this.arac;
      const doku = this.sahne.textures.exists(gorunus) ? gorunus : this.arac;
      if (this.sprite.texture.key !== doku) { this.sprite.setTexture(doku); this._golgeBuyuk = false; }
      this.sprite.setFlipX(this.yon === "sag");
      this._egzoz(dt);
      this.sprite.setPosition(Math.round(this.x), Math.round(this.y + 4));
      this.sprite.setDepth(this.y);
      if (!this._golgeBuyuk) { this._golgeBuyuk = true; this.golge.setSize(this.sprite.width - 6, 5); }
      this.golge.setPosition(Math.round(this.x), Math.round(this.y + 3)).setDepth(this.y - 0.5).setVisible(true);
      return;
    }
    if (this._golgeBuyuk) { this._golgeBuyuk = false; this.golge.setSize(12, 4); }
    const doku = this.sahne.textures.get(`${this.doku}_sayfa`);
    if (this.sprite.texture !== doku) this.sprite.setTexture(doku);
    this.sprite.setFrame(kareNo(this.yon, this.yuruyor, this.animSayac));
    this.sprite.setFlipX(false);
    let y = this.y;
    // Sevgiliyle dans: dönerek zıpla
    if (this.dansBitis && this.sahne.time.now < this.dansBitis) {
      const t = this.sahne.time.now;
      const yonler = ["on", "sag", "arka", "sol"];
      this.sprite.setFrame(kareNo(yonler[Math.floor(t / 280) % 4], false, this.animSayac));
      y -= Math.abs(Math.sin(t / 140)) * 4;
    }
    if (this.eylem && this.sahne.nesneler[this.eylem.nesneId]?.eylem?.dans) {
      const t = this.sahne.time.now;
      y -= Math.abs(Math.sin(t / 150)) * 3;
      this.sprite.setFlipX(Math.floor(t / 400) % 2 === 0);
    }
    // Zıplama: yay çizerek yüksel, gölge küçülsün
    const zt = (this.sahne.time.now - this.ziplaBas) / ZIPLA_SURE;
    const havada = zt >= 0 && zt < 1;
    if (havada) y -= Math.sin(Math.PI * zt) * 10;
    this.sprite.setPosition(Math.round(this.x), Math.round(y));
    this.sprite.setDepth(this.derinlik ?? this.y);
    this.golge.setScale(havada ? 1 - Math.sin(Math.PI * zt) * 0.4 : 1);
    this.golge.setPosition(Math.round(this.x), Math.round(this.y)).setDepth((this.derinlik ?? this.y) - 0.5);
    this.golge.setVisible(!(this.eylem && this.derinlik));
  }

  gorunur(evet) { this.sprite.setVisible(evet); this.golge.setVisible(evet); }

  yokEt() { this.sprite.destroy(); this.golge.destroy(); }

  durum() {
    return {
      x: Math.round(this.x), y: Math.round(this.y), yon: this.yon, yuruyor: this.yuruyor,
      eylem: this.eylem?.nesneId ?? null, yerNo: this.eylem?.yerNo ?? null, derinlik: this.derinlik,
      arac: this.arac, zp: this.ziplaSay, kos: !!(this.kosuyor && this.yuruyor),
    };
  }
}

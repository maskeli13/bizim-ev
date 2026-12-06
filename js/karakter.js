// ============================================================
//  KARAKTER — Yürüme, animasyon, eylemler, kafa üstü ikonlar
//  Hem senin karakterin hem sevgilininki bu sınıfı kullanıyor.
// ============================================================
import { KARE, ESYALAR } from "./ev.js";
import { yolBul } from "./yolBul.js";
import { AYARLAR } from "./ayarlar.js";

// Kare (sütun, satır) -> karakterin ayak noktası (piksel)
export const kareMerkezi = ([s, r]) => [s * KARE + 8, r * KARE + 14];

export class Karakter {
  constructor(sahne, id, kare) {
    this.sahne = sahne;
    this.id = id;
    [this.x, this.y] = kareMerkezi(kare);
    this.sprite = sahne.add.sprite(this.x, this.y, `${id}_on_0`).setOrigin(0.5, 1);
    this.yon = "on"; // on / arka / sag / sol
    this.yol = []; // gidilecek kareler
    this.varinca = null; // yol bitince çalışacak fonksiyon
    this.eylem = null; // { esyaId, yerNo, gecen, sure }
    this.yuruyor = false;
    this.animSayac = 0;
    this.ikonSayac = 0;
    this.derinlik = null; // eylemdeyken özel çizim sırası
    this.uzak = false; // true ise bu karakteri internetten gelen veri yönetir
    this.uzakHedef = null;
  }

  // Şu an bulunduğu kare
  get kare() {
    if (this.eylem) {
      const yer = ESYALAR[this.eylem.esyaId].yerler[this.eylem.yerNo];
      if (yer) return yer.kare;
    }
    return [Math.floor(this.x / KARE), Math.floor(this.y / KARE)];
  }

  // Bir kareye yürü. Başarılıysa true döner.
  yuru(hedefKare, varinca = null) {
    if (this.eylem) this.eylemBitir();
    const yol = yolBul(this.kare, hedefKare);
    if (!yol) return false;
    yol.shift(); // ilk kare zaten bulunduğumuz yer
    this.yol = yol;
    this.varinca = varinca;
    if (yol.length === 0 && varinca) {
      this.varinca = null;
      varinca();
    }
    return true;
  }

  // Bir eşyayı kullanmaya başla
  eylemBaslat(esyaId, yerNo) {
    const esya = ESYALAR[esyaId];
    const yer = esya.yerler[yerNo];
    this.eylem = { esyaId, yerNo, gecen: 0, sure: esya.eylem.sure };
    this.yon = yer.yon;
    if (yer.poz) {
      // Yatağa yat / kanepeye otur: karakteri özel noktaya taşı
      [this.x, this.y] = yer.poz;
      this.derinlik = esyaId === "yatak" ? this.y + 4 : this.y + 10;
    }
    this.ikonSayac = 0;
  }

  eylemBitir() {
    if (!this.eylem) return;
    const yer = ESYALAR[this.eylem.esyaId].yerler[this.eylem.yerNo];
    if (yer?.poz) [this.x, this.y] = kareMerkezi(yer.kare); // yataktan/kanepeden kalk
    this.eylem = null;
    this.derinlik = null;
  }

  // Kafanın üstünde süzülen ikon (kalp, nota, zzz...)
  ikonGoster(ad) {
    const ikon = this.sahne.add.image(this.x + Phaser.Math.Between(-3, 3), this.y - 19, `ikon_${ad}`);
    ikon.setDepth(1000);
    this.sahne.tweens.add({
      targets: ikon,
      y: ikon.y - 14,
      alpha: 0,
      duration: 1300,
      ease: "Sine.easeOut",
      onComplete: () => ikon.destroy(),
    });
  }

  // Her karede (saniyede ~60 kez) çağrılır. dt = geçen süre (ms)
  // Eylem bittiyse "bitti" döner.
  guncelle(dt) {
    let sonuc = null;
    if (this.uzak) this._uzakGuncelle(dt);
    else sonuc = this._yerelGuncelle(dt);
    this._ciz(dt);
    return sonuc;
  }

  _yerelGuncelle(dt) {
    this.yuruyor = false;
    if (this.yol.length) {
      const [hx, hy] = kareMerkezi(this.yol[0]);
      const dx = hx - this.x, dy = hy - this.y;
      const mesafe = Math.hypot(dx, dy);
      const adim = (AYARLAR.yurumeHizi * dt) / 1000;
      if (mesafe <= adim) {
        this.x = hx;
        this.y = hy;
        this.yol.shift();
        if (!this.yol.length && this.varinca) {
          const f = this.varinca;
          this.varinca = null;
          f();
        }
      } else {
        this.x += (dx / mesafe) * adim;
        this.y += (dy / mesafe) * adim;
        this.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "sag" : "sol") : dy > 0 ? "on" : "arka";
      }
      this.yuruyor = true;
    }

    if (this.eylem) {
      this.eylem.gecen += dt;
      this._eylemIkonu(dt, ESYALAR[this.eylem.esyaId].eylem);
      if (this.eylem.gecen >= this.eylem.sure) {
        this.eylemBitir();
        return "bitti";
      }
    }
    return null;
  }

  _eylemIkonu(dt, eylemTanimi) {
    this.ikonSayac -= dt;
    if (this.ikonSayac <= 0) {
      this.ikonGoster(eylemTanimi.ikon);
      this.ikonSayac = 1100;
    }
  }

  // --- Online: internetten gelen durumu uygula ---
  uzakDurumUygula(v) {
    if (!v) return;
    this.uzakHedef = v;
    if (this.ilkKonum !== true) {
      // ilk veri: ışınlan, sonra yumuşak hareket et
      this.x = v.x;
      this.y = v.y;
      this.ilkKonum = true;
    }
  }

  _uzakGuncelle(dt) {
    const v = this.uzakHedef;
    if (!v) return;
    // Hedef konuma yumuşakça kay (interpolasyon)
    const k = Math.min(1, dt / 90);
    this.x += (v.x - this.x) * k;
    this.y += (v.y - this.y) * k;
    if (Math.hypot(v.x - this.x, v.y - this.y) > 60) {
      this.x = v.x; // çok uzaksa direkt ışınla
      this.y = v.y;
    }
    this.yon = v.yon || "on";
    this.yuruyor = !!v.yuruyor;
    this.derinlik = v.derinlik ?? null;
    const esya = v.eylem && ESYALAR[v.eylem];
    this.eylem = esya ? { esyaId: v.eylem, yerNo: v.yerNo ?? 0, gecen: 0, sure: 1 } : null;
    if (esya) this._eylemIkonu(dt, esya.eylem);
  }

  // --- Görüntüyü güncelle ---
  _ciz(dt) {
    let kare = 0;
    if (this.yuruyor) {
      this.animSayac += dt;
      kare = 1 + (Math.floor(this.animSayac / 160) % 2);
    }
    const yonDokusu = this.yon === "sag" || this.yon === "sol" ? "yan" : this.yon;
    this.sprite.setTexture(`${this.id}_${yonDokusu}_${kare}`);
    this.sprite.setFlipX(this.yon === "sol");

    let x = this.x, y = this.y;
    // Dans: zıpla ve sağa sola dön
    if (this.eylem && ESYALAR[this.eylem.esyaId].eylem?.dans) {
      const t = this.sahne.time.now;
      y -= Math.abs(Math.sin(t / 150)) * 3;
      this.sprite.setFlipX(Math.floor(t / 400) % 2 === 0);
    }
    this.sprite.setPosition(Math.round(x), Math.round(y));
    this.sprite.setDepth(this.derinlik ?? this.y);
  }

  // İnternete gönderilecek özet durum
  durum() {
    return {
      x: Math.round(this.x),
      y: Math.round(this.y),
      yon: this.yon,
      yuruyor: this.yuruyor,
      eylem: this.eylem?.esyaId ?? null,
      yerNo: this.eylem?.yerNo ?? null,
      derinlik: this.derinlik,
    };
  }
}

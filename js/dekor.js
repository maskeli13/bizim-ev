// ============================================================
//  DEKOR — Evlerdeki eşyalar artık serbest: AVM'den alınan her
//  şey "depo"ya gelir, evde 🛠️ ile istediğin yere koyarsın,
//  taşırsın ya da kaldırırsın. Ev menüsünden zemin, duvar,
//  pencere, lamba ışığı ve orta halı seçilir.
//
//  Ortak durum:
//   dekor[evAnahtarı] = { yer: [{ k, u, s, r }], stil: { zemin, duvar, pencere, lamba, hali } }
//     evAnahtarı: "ev" (büyük ev), "satilik3", "villa1", "ikikat1_ust"...
//   esyaDepo = { kanepeGri: 1, ... }  (alınıp henüz konmamış eşyalar)
//
//  Görseller: kodla çizilenler (evCiz.js, mobilyalar.js) ve
//  LimeZu Modern Interiors (varliklar/interiors, "i_" önekiyle).
// ============================================================
import { Durum, paraEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";
import { disGorunumMenusu } from "./emlak.js";
import { EvKucuk, EV_TIPLERI, evTipi } from "./haritalar/evKucuk.js";

const K = 16;

// ---------- Eylemler ----------
const E = {
  uyu: { ad: "Uyu", sure: 7000, ikon: "zzz", ses: "zzz", etki: { enerji: 70 } },
  dinlen: { ad: "Otur, dinlen", sure: 5000, ikon: "yildiz", etki: { mutluluk: 15, enerji: 10 } },
  tv: { ad: "TV izle", sure: 6000, ikon: "yildiz", ses: "tv", etki: { mutluluk: 25, enerji: 5 }, izle: "tv" },
  giyin: { ad: "Giyin", sure: 400, panel: "gardirop" },
  kitap: { ad: "Kitap oku", sure: 5000, ikon: "kitap", ses: "sayfa", etki: { mutluluk: 15 }, izle: "kitaplik" },
  sula: { ad: "Çiçek sula", sure: 2500, ikon: "cicek", ses: "su", etki: { mutluluk: 10 } },
  yemekYe: { ad: "Yemek ye", sure: 4000, ikon: "yemek", ses: "yemek", etki: { aclik: 35, mutluluk: 5 }, tuketir: "yiyecek" },
  atistir: { ad: "Atıştır", sure: 2500, ikon: "yemek", ses: "yemek", etki: { aclik: 25 }, tuketir: "yiyecek" },
  pisir: { ad: "Yemek pişir", sure: 5000, ikon: "yemek", ses: "cizirti", etki: { aclik: 50, mutluluk: 5 }, oyun: "yemek" },
  kahve: { ad: "Kahve yap", sure: 3000, ikon: "kahve", ses: "su", etki: { enerji: 20 } },
  dans: { ad: "Dans et", sure: 5000, ikon: "nota", ses: "nota", etki: { mutluluk: 20, enerji: -5 }, dans: true },
  piyano: { ad: "Piyano çal", sure: 5000, ikon: "nota", ses: "nota", etki: { mutluluk: 25 }, oyun: "piyano" },
  akvaryum: { ad: "Balıkları izle", sure: 4000, ikon: "yildiz", ses: "su", etki: { mutluluk: 15, enerji: 5 }, izle: "akvaryum" },
  konsol: { ad: "Oyun oyna", sure: 5000, ikon: "yildiz", ses: "pop", etki: { mutluluk: 30, enerji: -5 }, oyun: "konsol" },
  somine: { ad: "Şöminede ısın", sure: 5000, ikon: "kalp", etki: { enerji: 10, mutluluk: 15 } },
  ayna: { ad: "Aynaya bak", sure: 2000, ikon: "yildiz", etki: { mutluluk: 6 } },
  suslen: { ad: "Süslen", sure: 3000, ikon: "yildiz", etki: { mutluluk: 10 } },
  kure: { ad: "Küreyi çevir", sure: 2000, ikon: "yildiz", etki: { mutluluk: 4 } },
};

// Kanepe oturakları: w kare genişliğinde, önünde (altında) durulur
const oturak = (w, dy = -8, dz = 7) => (w === 1 ? [{ dx: 0, dy: 1, yon: "on", poz: [0, dy], dz }]
  : [{ dx: 0, dy: 1, yon: "on", poz: [-w * 3.5, dy], dz }, { dx: w - 1, dy: 1, yon: "on", poz: [w * 3.5, dy], dz }]);
const onunde = (w = 1, h = 1) => [{ dx: Math.floor((w - 1) / 2), dy: h, yon: "arka", alt: [{ dx: -1, dy: h - 1, yon: "sag" }, { dx: w, dy: h - 1, yon: "sol" }] }];

// ---------- Katalog ----------
// w,h: zemindeki ayak izi (kare). ox/oy: görselin kaydırması. dz: derinlik farkı
// tur: "zemin" (varsayılan), "duvar" (duvara asılır), "hali" (yere serilir, üstüne eşya konur)
export const KATALOG = {
  // Kodla çizilenler (eski evin eşyaları)
  yatak: { ad: "Çift kişilik yatak", grup: "yatak", fiyat: 1200, doku: "yatak", ust: "yatak_yorgan", w: 3, h: 3, oy: 2, dz: -48, ustDz: -2,
    yerler: [{ dx: 3, dy: 1, yon: "on", poz: [-10, -12], dz: -6, alt: [{ dx: -1, dy: 1, yon: "on" }] }, { dx: 3, dy: 2, yon: "on", poz: [9, -12], dz: -6, alt: [{ dx: -1, dy: 2, yon: "on" }] }],
    eylem: E.uyu, birlikte: { sevgi: 15 } },
  komodin: { ad: "Komodin", grup: "dolap", fiyat: 150, doku: "komodin", w: 1, h: 2 },
  gardirop: { ad: "Gardırop", grup: "dolap", fiyat: 700, doku: "gardirop", w: 2, h: 3, ox: 2, oy: -4, yerler: [{ dx: 0, dy: 3, yon: "arka", alt: [{ dx: 1, dy: 3, yon: "arka" }] }], eylem: E.giyin },
  masa: { ad: "Yemek masası (2 sandalye)", grup: "masa", fiyat: 600, doku: "masa", w: 3, h: 1,
    ekler: [{ doku: "sandalye", x: -28, y: -2, dz: -8 }, { doku: "sandalye", x: 28, y: -2, dz: -8, ayna: true }],
    yerler: [{ dx: -1, dy: 0, yon: "sag", poz: [-28, -4], dz: 3 }, { dx: 3, dy: 0, yon: "sol", poz: [28, -4], dz: 3 }],
    eylem: E.yemekYe, birlikte: { sevgi: 15 } },
  kanepe: { ad: "Klasik kanepe", grup: "oturma", fiyat: 800, doku: "kanepe", w: 4, h: 2,
    yerler: [{ dx: 0, dy: 2, yon: "on", poz: [-12, -8], dz: 7 }, { dx: 3, dy: 2, yon: "on", poz: [11, -8], dz: 7 }], eylem: E.dinlen, birlikte: { sevgi: 12 }, tvIzlenir: true },
  tv: { ad: "Büyük TV", grup: "eglence", fiyat: 800, doku: "tv", w: 4, h: 1, yerler: [{ dx: 1, dy: -1, yon: "on" }], eylem: E.tv, kanepeye: true },
  lamba: { ad: "Ayaklı lamba (klasik)", grup: "lamba", fiyat: 150, doku: "lamba", w: 1, h: 1, oy: -2, isik: true },
  radyo: { ad: "Radyo", grup: "eglence", fiyat: 300, doku: "radyo", w: 2, h: 1, ox: 6, yerler: [{ dx: -1, dy: 0, yon: "sag", alt: [{ dx: 2, dy: 0, yon: "sol" }] }, { dx: 0, dy: 1, yon: "arka" }], eylem: E.dans, birlikte: { sevgi: 15 } },
  kitaplik: { ad: "Ahşap kitaplık", grup: "dolap", fiyat: 500, doku: "kitaplik", w: 2, h: 2, ox: 8, yerler: [{ dx: 1, dy: 2, yon: "arka", alt: [{ dx: 0, dy: 2, yon: "arka" }] }], eylem: E.kitap },
  cicek: { ad: "Saksı çiçek", grup: "bitki", fiyat: 80, doku: "cicek", w: 1, h: 1, oy: -2, yerler: [{ dx: -1, dy: 0, yon: "sag", alt: [{ dx: 1, dy: 0, yon: "sol" }, { dx: 0, dy: 1, yon: "arka" }] }], eylem: E.sula },
  bitki: { ad: "Bitki", grup: "bitki", fiyat: 120, doku: "bitki", w: 1, h: 1, oy: -2 },
  buzdolabi: { ad: "Buzdolabı", grup: "mutfak", fiyat: 700, doku: "buzdolabi", w: 2, h: 2, ox: -4, yerler: [{ dx: 0, dy: 2, yon: "arka", alt: [{ dx: 1, dy: 2, yon: "arka" }] }], eylem: E.atistir },
  ocak: { ad: "Ocak", grup: "mutfak", fiyat: 600, doku: "ocak", w: 1, h: 2, ox: -4, yerler: onunde(1, 2), eylem: E.pisir, birlikte: { sevgi: 10 } },
  tezgah: { ad: "Kahve tezgahı", grup: "mutfak", fiyat: 400, doku: "tezgah", w: 2, h: 2, oy: -2, yerler: [{ dx: 1, dy: 2, yon: "arka", alt: [{ dx: 0, dy: 2, yon: "arka" }] }], eylem: E.kahve },
  piyano: { ad: "Piyano", grup: "eglence", fiyat: 900, doku: "piyano", w: 3, h: 2, oy: -2, yerler: [{ dx: 1, dy: 2, yon: "arka" }], eylem: E.piyano },
  akvaryum: { ad: "Akvaryum", grup: "eglence", fiyat: 600, doku: "akvaryum", w: 3, h: 2, oy: -2, yerler: [{ dx: 1, dy: 2, yon: "arka" }], eylem: E.akvaryum },
  konsol: { ad: "Oyun konsolu", grup: "eglence", fiyat: 750, doku: "konsol", w: 1, h: 1, yerler: [{ dx: 0, dy: -1, yon: "on" }, { dx: 1, dy: -1, yon: "on", alt: [{ dx: -1, dy: -1, yon: "on" }] }], eylem: E.konsol, birlikte: { sevgi: 15 } },
  buyukBitki: { ad: "Büyük saksı bitkisi", grup: "bitki", fiyat: 150, doku: "buyukBitki", w: 1, h: 1 },
  tabloKalp: { ad: "Kalpli tablo", grup: "duvar", fiyat: 200, doku: "tabloKalp", w: 2, tur: "duvar" },

  // LimeZu Modern Interiors
  kanepeKirmizi: { ad: "Kırmızı ikili kanepe", grup: "oturma", fiyat: 600, doku: "i_kanepeKirmizi", w: 2, h: 1, yerler: oturak(2, -6), eylem: E.dinlen, birlikte: { sevgi: 12 }, tvIzlenir: true },
  kanepeGri: { ad: "Gri üçlü kanepe", grup: "oturma", fiyat: 900, doku: "i_kanepeGri", w: 3, h: 1, yerler: oturak(3, -7), eylem: E.dinlen, birlikte: { sevgi: 12 }, tvIzlenir: true },
  kanepeBeyaz: { ad: "Beyaz üçlü kanepe", grup: "oturma", fiyat: 900, doku: "i_kanepeBeyaz", w: 3, h: 1, yerler: oturak(3, -7), eylem: E.dinlen, birlikte: { sevgi: 12 }, tvIzlenir: true },
  kanepeHasir: { ad: "Hasır kanepe", grup: "oturma", fiyat: 750, doku: "i_kanepeHasir", w: 3, h: 1, yerler: oturak(3, -7), eylem: E.dinlen, birlikte: { sevgi: 12 }, tvIzlenir: true },
  koltukKirmizi: { ad: "Kırmızı koltuk", grup: "oturma", fiyat: 300, doku: "i_koltukKirmizi", w: 1, h: 1, yerler: oturak(1, -6), eylem: E.dinlen, tvIzlenir: true },
  koltukGri: { ad: "Gri puf koltuk", grup: "oturma", fiyat: 350, doku: "i_koltukGri", w: 1, h: 1, yerler: oturak(1, -4), eylem: E.dinlen, tvIzlenir: true },
  koltukBeyaz: { ad: "Beyaz puf koltuk", grup: "oturma", fiyat: 350, doku: "i_koltukBeyaz", w: 1, h: 1, yerler: oturak(1, -4), eylem: E.dinlen, tvIzlenir: true },
  sandalye1: { ad: "Ahşap sandalye", grup: "masa", fiyat: 80, doku: "i_sandalye1", w: 1, h: 1 },
  sandalye2: { ad: "Ahşap sandalye (sol)", grup: "masa", fiyat: 80, doku: "i_sandalye2", w: 1, h: 1 },
  tabure: { ad: "Tabure", grup: "masa", fiyat: 60, doku: "i_tabure", w: 1, h: 1 },
  masaSehpa: { ad: "Orta sehpa", grup: "masa", fiyat: 250, doku: "i_masaSehpa", w: 2, h: 1 },
  masaBuyuk: { ad: "Büyük ahşap masa", grup: "masa", fiyat: 500, doku: "i_masaBuyuk", w: 2, h: 2,
    yerler: [{ dx: -1, dy: 1, yon: "sag" }, { dx: 2, dy: 1, yon: "sol" }], eylem: E.yemekYe, birlikte: { sevgi: 15 } },
  masaAcik: { ad: "Açık renk masa", grup: "masa", fiyat: 500, doku: "i_masaAcik", w: 2, h: 2,
    yerler: [{ dx: -1, dy: 1, yon: "sag" }, { dx: 2, dy: 1, yon: "sol" }], eylem: E.yemekYe, birlikte: { sevgi: 15 } },
  masaMor: { ad: "Mor masa", grup: "masa", fiyat: 450, doku: "i_masaMor", w: 2, h: 2 },
  masaMorBuyuk: { ad: "Büyük mor masa", grup: "masa", fiyat: 700, doku: "i_masaMorBuyuk", w: 2, h: 2 },
  dolap1: { ad: "Ahşap dolap", grup: "dolap", fiyat: 650, doku: "i_dolap1", w: 2, h: 1, yerler: onunde(2), eylem: E.giyin },
  dolap2: { ad: "Camlı dolap", grup: "dolap", fiyat: 600, doku: "i_dolap2", w: 2, h: 1, yerler: onunde(2), eylem: E.giyin },
  dolap3: { ad: "Vitrin dolabı", grup: "dolap", fiyat: 700, doku: "i_dolap3", w: 2, h: 1 },
  dolapBuyuk: { ad: "Büyük gardırop", grup: "dolap", fiyat: 900, doku: "i_dolapBuyuk", w: 2, h: 1, yerler: onunde(2), eylem: E.giyin },
  dolapMor: { ad: "Mor gardırop", grup: "dolap", fiyat: 800, doku: "i_dolapMor", w: 2, h: 1, yerler: onunde(2), eylem: E.giyin },
  kitaplikBeyaz: { ad: "Beyaz kitaplık", grup: "dolap", fiyat: 700, doku: "i_kitaplikBeyaz", w: 4, h: 1, yerler: onunde(4), eylem: E.kitap },
  rafKucuk: { ad: "Küçük raf", grup: "dolap", fiyat: 250, doku: "i_rafKucuk", w: 1, h: 1, yerler: onunde(1), eylem: E.kitap },
  cekmece: { ad: "Çekmeceli dolap", grup: "dolap", fiyat: 450, doku: "i_cekmece", w: 4, h: 1 },
  makyajMasasi: { ad: "Makyaj masası", grup: "dolap", fiyat: 550, doku: "i_makyajMasasi", w: 2, h: 1, yerler: onunde(2), eylem: E.suslen },
  komodinMor: { ad: "Mor komodin", grup: "dolap", fiyat: 200, doku: "i_komodinMor", w: 1, h: 1 },
  lambaKirmizi: { ad: "Kırmızı abajur", grup: "lamba", fiyat: 180, doku: "i_lambaKirmizi", w: 1, h: 1, isik: true },
  lambaMavi: { ad: "Mavi ayaklı lamba", grup: "lamba", fiyat: 200, doku: "i_lambaMavi", w: 1, h: 1, isik: true },
  lambaKrem: { ad: "Krem lamba", grup: "lamba", fiyat: 160, doku: "i_lambaKrem", w: 1, h: 1, isik: true },
  lambaAbajur: { ad: "Uzun abajur", grup: "lamba", fiyat: 220, doku: "i_lambaAbajur", w: 1, h: 1, isik: true },
  lambaMasa: { ad: "Masa lambası", grup: "lamba", fiyat: 90, doku: "i_lambaMasa", w: 1, h: 1, isik: true },
  bitkiKucuk: { ad: "Küçük saksı", grup: "bitki", fiyat: 60, doku: "i_bitkiKucuk", w: 1, h: 1, yerler: [{ dx: 0, dy: 1, yon: "arka" }], eylem: E.sula },
  saksiAgac: { ad: "Saksıda ağaç", grup: "bitki", fiyat: 250, doku: "i_saksiAgac", w: 1, h: 1 },
  saksiAgac2: { ad: "Toprak saksı bitki", grup: "bitki", fiyat: 180, doku: "i_saksiAgac2", w: 1, h: 1, yerler: [{ dx: 0, dy: 1, yon: "arka" }], eylem: E.sula },
  somine: { ad: "Şömine", grup: "sus", fiyat: 1500, doku: "i_somine", w: 2, h: 1, oy: 2, yerler: [{ dx: 0, dy: 1, yon: "arka" }, { dx: 1, dy: 1, yon: "arka" }], eylem: E.somine, birlikte: { sevgi: 15 }, isik: true },
  aynaBoy: { ad: "Boy aynası", grup: "sus", fiyat: 300, doku: "i_aynaBoy", w: 1, h: 1, yerler: onunde(1), eylem: E.ayna },
  aynaBoy2: { ad: "Ayaklı ayna", grup: "sus", fiyat: 300, doku: "i_aynaBoy2", w: 1, h: 1, yerler: onunde(1), eylem: E.ayna },
  kure: { ad: "Dünya küresi", grup: "sus", fiyat: 120, doku: "i_kure", w: 1, h: 1, yerler: onunde(1), eylem: E.kure },
  meyveSepeti: { ad: "Meyve sepeti", grup: "sus", fiyat: 70, doku: "i_meyveSepeti", w: 1, h: 1 },
  vazo: { ad: "Vazo", grup: "sus", fiyat: 90, doku: "i_vazo", w: 1, h: 1 },
  tvKucuk: { ad: "Küçük TV", grup: "eglence", fiyat: 400, doku: "i_tvKucuk", w: 1, h: 1, yerler: [{ dx: 0, dy: -1, yon: "on", alt: [{ dx: 0, dy: 1, yon: "arka" }] }], eylem: E.tv, kanepeye: true },
  // Duvara asılanlar
  tablo1: { ad: "Meyve tablosu", grup: "duvar", fiyat: 120, doku: "i_tablo1", w: 1, tur: "duvar" },
  tablo2: { ad: "Yeşil tablo", grup: "duvar", fiyat: 120, doku: "i_tablo2", w: 1, tur: "duvar" },
  tablo3: { ad: "Deniz tablosu", grup: "duvar", fiyat: 120, doku: "i_tablo3", w: 1, tur: "duvar" },
  tablo4: { ad: "Kedi tablosu", grup: "duvar", fiyat: 150, doku: "i_tablo4", w: 1, tur: "duvar" },
  tablo5: { ad: "Mor poster", grup: "duvar", fiyat: 90, doku: "i_tablo5", w: 1, tur: "duvar" },
  tablo6: { ad: "Gülen poster", grup: "duvar", fiyat: 90, doku: "i_tablo6", w: 1, tur: "duvar" },
  tablo7: { ad: "Renkli tablo", grup: "duvar", fiyat: 110, doku: "i_tablo7", w: 1, tur: "duvar" },
  tablo8: { ad: "Manzara tablosu", grup: "duvar", fiyat: 110, doku: "i_tablo8", w: 1, tur: "duvar" },
  tablo9: { ad: "Çiçek tablosu", grup: "duvar", fiyat: 110, doku: "i_tablo9", w: 1, tur: "duvar" },
  tabloGunbatimi: { ad: "Gün batımı tablosu", grup: "duvar", fiyat: 250, doku: "i_tabloGunbatimi", w: 2, tur: "duvar" },
  tabloDeniz: { ad: "Sahil tablosu", grup: "duvar", fiyat: 250, doku: "i_tabloDeniz", w: 2, tur: "duvar" },
  tabloOrman: { ad: "Orman tablosu", grup: "duvar", fiyat: 200, doku: "i_tabloOrman", w: 1, tur: "duvar" },
  dunyaHaritasi: { ad: "Dünya haritası", grup: "duvar", fiyat: 220, doku: "i_dunyaHaritasi", w: 2, tur: "duvar" },
  // Halılar
  haliMavi: { ad: "Büyük mavi halı", grup: "hali", fiyat: 400, doku: "i_haliMavi", w: 3, h: 4, tur: "hali" },
  haliKirmizi: { ad: "Büyük kırmızı halı", grup: "hali", fiyat: 400, doku: "i_haliKirmizi", w: 4, h: 3, tur: "hali" },
  haliUzun: { ad: "Uzun bordo halı", grup: "hali", fiyat: 380, doku: "i_haliUzun", w: 3, h: 4, tur: "hali" },
  haliCimen: { ad: "Yeşil desenli halı", grup: "hali", fiyat: 300, doku: "i_haliCimen", w: 3, h: 2, tur: "hali" },
  haliHasir: { ad: "Hasır halı", grup: "hali", fiyat: 280, doku: "i_haliHasir", w: 3, h: 2, tur: "hali" },
  haliZeytin: { ad: "Zeytin halı", grup: "hali", fiyat: 200, doku: "i_haliZeytin", w: 2, h: 2, tur: "hali" },
  haliKucukMavi: { ad: "Küçük mavi kilim", grup: "hali", fiyat: 120, doku: "i_haliKucukMavi", w: 2, h: 1, tur: "hali" },
  haliYesil: { ad: "Küçük yeşil kilim", grup: "hali", fiyat: 120, doku: "i_haliYesil", w: 2, h: 1, tur: "hali" },
  haliBordo: { ad: "Küçük bordo kilim", grup: "hali", fiyat: 120, doku: "i_haliBordo", w: 2, h: 1, tur: "hali" },
  haliBuz: { ad: "Buz mavisi paspas", grup: "hali", fiyat: 100, doku: "i_haliBuz", w: 2, h: 1, tur: "hali" },
};

export const GRUPLAR = [
  ["oturma", "Kanepe ve koltuklar 🛋️"], ["yatak", "Yataklar 🛏️"], ["masa", "Masa ve sandalyeler 🪑"], ["dolap", "Dolap ve kitaplıklar 📚"],
  ["mutfak", "Mutfak 🍳"], ["eglence", "Eğlence 🎮"], ["lamba", "Lambalar 💡"], ["bitki", "Bitkiler 🌿"], ["sus", "Süs eşyaları ✨"],
  ["duvar", "Tablo ve posterler 🖼️"], ["hali", "Halılar 🧶"],
];

// ---------- Ev görünümü seçenekleri ----------
const zeminDoku = (ad) => (ad.startsWith("i_zemin") ? (s, r) => `${ad}${(s & 1) + (r & 1) * 2}` : ad);
export const STILLER = {
  zemin: { baslik: "Zemin 🪵", fiyat: 250, liste: [["parke", "Ahşap parke"], ["mutfakKaro", "Dama karo"], ["i_zeminBalikSirti", "Balık sırtı parke"], ["i_zeminTugla", "Kiremit taşı"], ["i_zeminSariKaro", "Krem seramik"], ["i_zeminNaneKaro", "Nane seramik"]] },
  duvar: { baslik: "Duvar 🎨", fiyat: 200, liste: [["duvarEv", "Pembe çizgili"], ["i_duvarSomon", "Somon"], ["i_duvarSari", "Limon sarısı"], ["i_duvarNane", "Nane yeşili"], ["i_duvarAhsap", "Ahşap lambri"], ["i_duvarKoyu", "Koyu ahşap"], ["i_duvarKizil", "Kızıl ahşap"], ["i_duvarGri", "Gri"], ["i_duvarBej", "Bej"]] },
  pencere: { baslik: "Pencere 🪟", fiyat: 150, liste: [["pencere", "Perdeli pembe"], ["i_pencerePerde", "Kalın perdeli"], ["i_pencereAhsap", "Ahşap çerçeve"], ["i_pencereBeyaz", "Beyaz çerçeve"], ["i_pencereGenis", "Geniş cam"]] },
  lamba: { baslik: "Işık 💡", fiyat: 0, liste: [["sicak", "Sıcak sarı"], ["beyaz", "Beyaz"], ["pembe", "Romantik pembe"], ["mavi", "Mavi"], ["mum", "Mum ışığı"]] },
  hali: { baslik: "Orta halı 🧶", fiyat: 120, liste: [["yok", "Halı yok"], ["hali", "Pembe halı"], ...Object.entries(KATALOG).filter(([, c]) => c.tur === "hali").map(([id, c]) => [c.doku, c.ad])] },
};
const ISIK_RENGI = { sicak: [0xffc870, 0.07], beyaz: [0xffffff, 0.04], pembe: [0xff7aa8, 0.1], mavi: [0x6aa8ff, 0.09], mum: [0xff8a30, 0.13] };

// ---------- Büyük evin (ev.js) varsayılan düzeni ----------
const EV_VARSAYILAN = {
  stil: { zemin: "parke", duvar: "duvarEv", pencere: "pencere", lamba: "sicak", hali: "hali" },
  yer: [["buzdolabi", 1, 3], ["ocak", 3, 3], ["tezgah", 4, 3], ["masa", 4, 7], ["yatak", 25, 3], ["komodin", 24, 3], ["gardirop", 29, 3],
    ["kanepe", 14, 11], ["tv", 14, 18], ["lamba", 12, 12], ["radyo", 28, 12], ["kitaplik", 1, 10], ["cicek", 13, 20], ["bitki", 18, 20]],
  // eski sürümde AVM'den alınanların yerleri
  eski: { piyano: [21, 10], akvaryum: [24, 18], konsol: [13, 18], buyukBitki: [30, 19], tablo: ["tabloKalp", 26, 0] },
};

// ---------- Veri ----------
let sayac = 0;
const yeniAnahtar = (u) => `${u}_${Date.now().toString(36)}${(sayac++).toString(36)}`;
const ver = () => OrtakDurum.veri;
export const depo = () => (ver().esyaDepo ||= {});

export function evAnahtari(def) {
  if (def.ad === "ev") return "ev";
  if (def.ad === "evKucuk") return EvKucuk.sonEv;
  if (def.ad === "evUst") return `${EvKucuk.sonEv}_ust`;
  if (def.ad === "evCati") return `${EvKucuk.sonEv}_cati`;
  return null;
}
function tipBilgisi(anahtar) {
  if (anahtar === "ev") return EV_VARSAYILAN;
  if (anahtar.endsWith("_ust")) return evTipi(anahtar.replace(/_ust$/, "")) === "villa" ? EV_TIPLERI.villaUst : EV_TIPLERI.ikikatUst;
  if (anahtar.endsWith("_cati")) return EV_TIPLERI.villaCati;
  return EV_TIPLERI[evTipi(anahtar)];
}

export function dekorVerisi(anahtar) {
  const d = (ver().dekor ||= {});
  if (d[anahtar]) return d[anahtar];
  const t = tipBilgisi(anahtar);
  const kayit = { stil: { ...t.stil }, yer: t.yer.map(([u, s, r]) => ({ k: yeniAnahtar(u), u, s, r })) };
  // Eski sürümden kalan mobilyalar
  if (anahtar === "ev") {
    for (const id of ver().mobilyalar || []) {
      const e = EV_VARSAYILAN.eski[id];
      if (!e) continue;
      const [u, s, r] = typeof e[0] === "string" ? e : [id, ...e];
      kayit.yer.push({ k: yeniAnahtar(u), u, s, r });
    }
  } else {
    for (const id of ver().evMobilya?.[anahtar] || []) {
      const u = id === "tablo" ? "tabloKalp" : id;
      if (KATALOG[u]) depo()[u] = (depo()[u] || 0) + 1;
    }
  }
  d[anahtar] = kayit;
  return kayit;
}

export function esyaVarMi(u) {
  if ((depo()[u] || 0) > 0) return true;
  if (Object.values(ver().dekor || {}).some((d) => d.yer.some((p) => p.u === u))) return true;
  return (ver().mobilyalar || []).includes(u) || Object.values(ver().evMobilya || {}).some((l) => l.includes(u));
}

// ---------- Haritaya uygulama ----------
const zeminHarfi = (h) => h === "." || h === "m";
function durulabilir(def, dolu, s, r) {
  const h = def.plan[r]?.[s];
  return h != null && zeminHarfi(h) && !dolu.has(`${s},${r}`);
}
function doluKareler(def, yer, haric) {
  const dolu = new Set();
  for (const p of yer) {
    const c = KATALOG[p.u];
    if (!c || p.k === haric || c.tur === "duvar" || c.tur === "hali") continue;
    for (let r = p.r; r < p.r + c.h; r++) for (let s = p.s; s < p.s + c.w; s++) dolu.add(`${s},${r}`);
  }
  return dolu;
}
function yerleriCoz(c, p, def, dolu, n) {
  const sonuc = [];
  const YON = { sag: "sol", sol: "sag" };
  // Döndürülmüş (aynalanmış) eşyada oturma yerleri de ters tarafa geçer
  const cevir = (y) => (p.ayna ? { ...y, dx: c.w - 1 - y.dx, yon: YON[y.yon] || y.yon, poz: y.poz && [-y.poz[0], y.poz[1]], alt: y.alt?.map(cevir) } : y);
  for (const y0 of c.yerler) {
    const y = cevir(y0);
    const adaylar = [y, ...(y.alt || [])];
    const sec = adaylar.find((a) => durulabilir(def, dolu, p.s + a.dx, p.r + a.dy)) || y;
    const yer = { kare: [p.s + sec.dx, p.r + sec.dy], yon: sec.yon || y.yon };
    if (y.poz) { yer.poz = [n.x + y.poz[0], n.y + y.poz[1]]; yer.derinlik = n.y + (y.dz || 0); }
    sonuc.push(yer);
  }
  return sonuc;
}

export function nesneYap(p, def, dolu) {
  const c = KATALOG[p.u];
  if (!c) return null;
  const h = c.h || 1;
  const x = (p.s + c.w / 2) * K + (c.ox || 0);
  const y = c.tur === "duvar" ? 42 + (c.oy || 0) : (p.r + h) * K + (c.oy || 0);
  const n = { doku: c.doku, x, y, alan: !c.tur ? [p.s, p.r, c.w, h] : null, dekor: p.k, ayna: !!p.ayna };
  if (c.tur === "duvar") n.derinlik = 1;
  else if (c.tur === "hali") n.derinlik = -6;
  else if (c.dz != null) n.derinlik = y + c.dz;
  if (c.ust) { n.ust = c.ust; n.ustDerinlik = y + c.ustDz; }
  if (c.ekler) n.ekler = c.ekler.map((e) => ({ doku: e.doku, x: x + (p.ayna ? -e.x : e.x), y: y + e.y, derinlik: y + e.dz, ayna: p.ayna ? !e.ayna : e.ayna }));
  if (p.u === "somine") n.ates = p.k; // dokununca: ısın / söndür / yak
  if (c.eylem) {
    n.eylem = c.eylem;
    n.birlikte = c.birlikte;
    n.yerler = yerleriCoz(c, p, def, dolu, n);
  }
  return n;
}

// Harita sahnesi kurulmadan önce çağrılır: plan, stil, eşyalar
export function dekorUygula(sahne, def) {
  if (def.hazirla) def.hazirla();
  const anahtar = evAnahtari(def);
  if (!anahtar) return;
  if (!def._sabitNesneler) def._sabitNesneler = { ...def.nesneler };
  const kayit = dekorVerisi(anahtar);
  const stil = kayit.stil;
  // Zemin ve duvar
  def.karolar["."] = { doku: zeminDoku(stil.zemin) };
  def.karolar.D = { duvar: sahne.textures.exists(stil.duvar) ? stil.duvar : "duvarEv" };
  // Pencereler (stil seçimine göre doku değişir; cam: kar/yağmurun göründüğü yer)
  if (def.hazirla) def._ilkSusler = def.susler;
  else def._ilkSusler ||= def.susler.map((s) => ({ ...s }));
  def.susler = def._ilkSusler.filter((s) => s.doku !== "hali").map((s) => {
    const pencere = s.pencere || s.doku === "pencere";
    if (!pencere) return { ...s };
    if (stil.pencere === "pencere" || !sahne.textures.exists(stil.pencere)) return { ...s, doku: "pencere", pencere, cam: [s.x + 8, s.y + 3, 24, 25] };
    const im = sahne.textures.get(stil.pencere).getSourceImage();
    const x = Math.round(s.x + 20 - im.width / 2), y = Math.round(26 - im.height / 2);
    return { ...s, doku: stil.pencere, x, y, pencere, cam: [x + 3, y + 3, im.width - 6, im.height - 7] };
  });
  // Orta halı
  const haliYeri = def.haliYeri || [120, 300];
  if (stil.hali && stil.hali !== "yok" && sahne.textures.exists(stil.hali)) def.susler.push({ doku: stil.hali, x: haliYeri[0], y: haliYeri[1], derinlik: -7, alt: true });
  // Eşyalar
  const dolu = doluKareler(def, kayit.yer);
  const nesneler = { ...def._sabitNesneler };
  for (const p of kayit.yer) {
    const n = nesneYap(p, def, dolu);
    if (n) nesneler[p.k] = n;
  }
  // TV varsa kanepelerde "TV izle"; TV'ye dokununca en yakın kanepeye
  const tvler = kayit.yer.filter((p) => KATALOG[p.u]?.kanepeye);
  const kanepeler = kayit.yer.filter((p) => KATALOG[p.u]?.tvIzlenir);
  if (tvler.length) for (const p of kanepeler) nesneler[p.k].eylem = { ...KATALOG[p.u].eylem, ...E.tv };
  if (kanepeler.length) for (const t of tvler) {
    const en = kanepeler.slice().sort((a, b) => Math.hypot(a.s - t.s, a.r - t.r) - Math.hypot(b.s - t.s, b.r - t.r))[0];
    nesneler[t.k].yonlendir = en.k;
  }
  def.nesneler = nesneler;
  def._stil = stil;
}

// Sahne kurulduktan sonra: ışık rengi, lamba haleleri, düzenleme düğmesi
export function dekorKur(sahne) {
  const anahtar = evAnahtari(sahne.def);
  dugmeGuncelle(sahne, anahtar);
  if (!anahtar) { sahne._duzenAcik = false; sahne.duzen = null; return duzenBandi(null); }
  const stil = sahne.def._stil || {};
  const [renk, alfa] = ISIK_RENGI[stil.lamba] || ISIK_RENGI.sicak;
  sahne.add.rectangle(0, 0, sahne.G * K, sahne.Y * K, renk, alfa).setOrigin(0).setDepth(3990).setBlendMode(Phaser.BlendModes.ADD);
  // Lambalar gece hafif parlasın
  const gece = sahne.gunIsigi?.lambalar;
  if (gece && sahne.textures.exists("isikHalesi")) {
    for (const p of dekorVerisi(anahtar).yer) {
      const c = KATALOG[p.u];
      if (!c?.isik || p.sonuk) continue;
      const n = sahne.def.nesneler[p.k];
      if (!n) continue;
      const h = sahne.textures.get(c.doku).getSourceImage().height;
      sahne.add.image(n.x, n.y - h + 6, "isikHalesi").setDepth(4001).setBlendMode(Phaser.BlendModes.ADD).setScale(0.9).setTint(renk);
    }
  }
  atesleriKur(sahne, anahtar);
  if (sahne._duzenAcik) duzenBaslat(sahne); else duzenBandi(null);
}

// ---------- Şömine ateşi 🔥 ----------
// Yanıyorsa titreyen alev + kıvılcım + turuncu ışık; söndürülünce kül. Durum ortak: yer kaydında "sonuk".
function atesDokulari(sahne) {
  if (sahne.textures.exists("somineKul")) return;
  const g = sahne.make.graphics({ add: false });
  g.fillStyle(0xff8f40).fillTriangle(0, 12, 6, 0, 12, 12); g.fillStyle(0xffd23f).fillTriangle(3, 12, 6, 4, 9, 12); g.fillStyle(0xfff6c0).fillRect(5, 9, 2, 3);
  g.generateTexture("alevDil", 12, 12); g.clear();
  g.fillStyle(0x1d1414).fillRect(0, 0, 12, 9); g.fillStyle(0x5a3a2a).fillRect(1, 6, 10, 2); g.fillStyle(0x7a5a4a).fillRect(2, 5, 4, 2);
  g.fillStyle(0x8a8a90).fillRect(1, 8, 10, 1); g.fillStyle(0xb0b0b8).fillRect(4, 7, 2, 1);
  g.generateTexture("somineKul", 12, 9); g.clear();
  if (!sahne.textures.exists("kivilcim")) { g.fillStyle(0xffffff).fillRect(0, 0, 2, 2); g.generateTexture("kivilcim", 2, 2); }
  g.destroy();
}
function atesleriKur(sahne, anahtar) {
  atesDokulari(sahne);
  sahne._ateslar = {};
  for (const p of dekorVerisi(anahtar).yer) {
    if (p.u !== "somine") continue;
    const n = sahne.def.nesneler[p.k];
    if (!n) continue;
    const x = n.x, y = n.y - 7, d = n.y + 1;
    const kul = sahne.add.image(x, y + 1, "somineKul").setOrigin(0.5, 1).setDepth(d);
    const alevler = [-3, 0, 3].map((dx, i) => {
      const a = sahne.add.image(x + dx, y, "alevDil").setOrigin(0.5, 1).setDepth(d + 1).setScale(i === 1 ? 0.9 : 0.6);
      sahne.tweens.add({ targets: a, scaleY: { from: a.scaleY * 0.7, to: a.scaleY * 1.25 }, duration: 160 + i * 50, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      return a;
    });
    const kivilcim = sahne.add.particles(x, y - 6, "kivilcim", {
      speedY: { min: -26, max: -10 }, speedX: { min: -6, max: 6 }, lifespan: 700, frequency: 220,
      tint: [0xffd23f, 0xff8f40], alpha: { start: 1, end: 0 }, scale: { start: 0.8, end: 0.3 },
    }).setDepth(d + 2);
    const hale = sahne.add.circle(x, y - 6, 20, 0xffa040, 0.1).setDepth(d + 3).setBlendMode(Phaser.BlendModes.ADD);
    sahne.tweens.add({ targets: hale, scale: 1.15, alpha: 0.16, duration: 260, yoyo: true, repeat: -1 });
    const goster = (yaniyor) => {
      alevler.forEach((a) => a.setVisible(yaniyor)); hale.setVisible(yaniyor); kul.setVisible(!yaniyor);
      if (yaniyor) kivilcim.start(); else kivilcim.stop();
    };
    goster(!p.sonuk);
    sahne._ateslar[p.k] = { p, goster };
  }
}
export function atesMenusu(sahne, id, isin) {
  const a = sahne._ateslar?.[id];
  if (!a) return isin();
  const yaniyor = !a.p.sonuk;
  const degistir = () => {
    a.p.sonuk = yaniyor; a.goster(!yaniyor); ortakKaydet();
    efekt(yaniyor ? "su" : "cizirti");
    UI.bildirim(yaniyor ? "Şömine söndü 🧯 Kül kaldı" : "Çıtır çıtır yanıyor 🔥");
  };
  UI.menuAc("Şömine 🔥", yaniyor
    ? [{ yazi: "🔥 Şöminede ısın", fn: isin }, { yazi: "🧯 Ateşi söndür", fn: degistir }]
    : [{ yazi: "🔥 Ateşi yak", fn: degistir }]);
}

// ---------- 🛠️ Düzenleme düğmesi ----------
function evimizMi(anahtar) {
  if (!anahtar) return false;
  if (anahtar === "ev") return true;
  return (ver().evler || []).includes(anahtar.replace(/_(ust|cati)$/, ""));
}
function dugmeGuncelle(sahne, anahtar) {
  let b = document.getElementById("duzen-dugmesi");
  const goster = evimizMi(anahtar);
  if (!b) {
    if (!goster) return;
    b = document.createElement("button");
    b.id = "duzen-dugmesi";
    b.setAttribute("aria-label", "Evi düzenle");
    b.textContent = "🛠️";
    const yan = document.getElementById("gorev-dugmesi");
    yan.parentNode.insertBefore(b, yan);
  }
  b.hidden = !goster;
  b.onclick = (e) => { e.stopPropagation(); efekt("tik"); evMenusu(sahne); };
  if (!goster) duzenBandi(null);
}

export function evMenusu(sahne) {
  const anahtar = evAnahtari(sahne.def);
  if (!anahtar) return;
  const depoListe = Object.entries(depo()).filter(([, n]) => n > 0);
  UI.menuAc("Evi düzenle 🛠️ · Eşyaları taşı, depodan koy, görünümü değiştir", [
    { yazi: "↔️ Eşya taşı", fn: () => duzenBaslat(sahne, "tasi") },
    { yazi: "🔄 Eşya döndür", fn: () => duzenBaslat(sahne, "dondur") },
    { yazi: `📦 Depodan koy (${depoListe.reduce((t, [, n]) => t + n, 0)})`, fn: () => depoMenusu(sahne) },
    { yazi: "🧺 Eşyayı depoya kaldır", fn: () => duzenBaslat(sahne, "kaldir") },
    ...Object.entries(STILLER).map(([tur, st]) => ({ yazi: `${st.baslik.split(" ").pop()} ${st.baslik.replace(/\s*\S+$/, "")} değiştir`, fn: () => stilMenusu(sahne, tur) })),
    { yazi: "🏡 Evin dış görünüşü", fn: () => disGorunumMenusu(sahne, anahtar.replace(/_(ust|cati)$/, "")) },
  ]);
}

function stilMenusu(sahne, tur) {
  const st = STILLER[tur];
  const kayit = dekorVerisi(evAnahtari(sahne.def));
  UI.menuAc(`${st.baslik}${st.fiyat ? ` · Her değişiklik ${st.fiyat} ₺` : " · Ücretsiz"}`, st.liste.map(([deger, ad]) => ({
    yazi: kayit.stil[tur] === deger ? `${ad} ✓` : ad,
    resim: deger.startsWith("i_") ? `varliklar/interiors/${deger.slice(2)}${tur === "zemin" ? "0" : ""}.png` : null,
    fn: () => {
      if (kayit.stil[tur] === deger) return;
      if (st.fiyat) {
        if (Durum.kayit.para < st.fiyat) { efekt("hata"); return UI.bildirim(`Paran yetmiyor 💸 (${st.fiyat} ₺)`); }
        paraEkle(-st.fiyat);
      }
      kayit.stil[tur] = deger;
      kaydet();
      efekt("tamam");
      UI.bildirim(`${ad} ✨`);
      yenidenKur(sahne);
    },
  })));
}

function depoMenusu(sahne) {
  const liste = Object.entries(depo()).filter(([u, n]) => n > 0 && KATALOG[u]);
  if (!liste.length) return UI.bildirim("Depo boş 📦 AVM'deki mobilya dükkanından eşya alabilirsin 🛋️");
  UI.menuAc("Depodaki eşyalar 📦 · Seç, sonra koymak istediğin yere dokun", liste.map(([u, n]) => ({
    yazi: `${KATALOG[u].ad}${n > 1 ? ` ×${n}` : ""}`,
    resim: resimYolu(u),
    fn: () => duzenBaslat(sahne, "koy", u),
  })));
}

export const resimYolu = (u) => {
  const d = KATALOG[u]?.doku || "";
  return d.startsWith("i_") ? `varliklar/interiors/${d.slice(2)}.png` : null;
};

// ---------- Düzenleme modu ----------
function duzenBandi(metin, sahne) {
  let b = document.getElementById("duzen-bandi");
  if (!metin) { if (b) b.hidden = true; return; }
  if (!b) {
    b = document.createElement("div");
    b.id = "duzen-bandi";
    b.innerHTML = '<span></span><button type="button">Bitti ✓</button>';
    document.body.appendChild(b);
  }
  b.querySelector("span").textContent = metin;
  b.querySelector("button").onclick = (e) => { e.stopPropagation(); efekt("tik"); duzenBitir(sahne); };
  b.hidden = false;
}

function duzenBaslat(sahne, mod, u) {
  if (mod) sahne.duzen = { mod, u, secili: null };
  if (!sahne.duzen) return;
  sahne._duzenAcik = true;
  sahne.ben.durdur();
  const d = sahne.duzen;
  const metin = d.mod === "dondur" ? "Döndürmek istediğin eşyaya dokun 🔄 (her dokunuşta yön değişir)"
    : d.mod === "kaldir" ? "Depoya kaldırmak istediğin eşyaya dokun 🧺"
    : d.mod === "koy" ? `${KATALOG[d.u].ad}: koymak istediğin yere dokun 📍`
      : d.secili ? `${KATALOG[d.secili.u].ad}: yeni yerine dokun 📍` : "Taşımak istediğin eşyaya dokun ↔️";
  duzenBandi(metin, sahne);
  izgaraGoster(sahne);
}

function duzenBitir(sahne) {
  sahne.duzen = null;
  sahne._duzenAcik = false;
  duzenBandi(null);
  sahne._izgara?.destroy(); sahne._izgara = null;
  sahne._golge?.destroy(); sahne._golge = null;
}

function izgaraGoster(sahne) {
  if (sahne._izgara) return;
  const g = sahne.add.graphics().setDepth(3995);
  g.lineStyle(1, 0xffffff, 0.12);
  for (let r = 3; r < sahne.Y; r++) for (let s = 0; s < sahne.G; s++) if (zeminHarfi(sahne.def.plan[r][s])) g.strokeRect(s * K + 0.5, r * K + 0.5, K - 1, K - 1);
  sahne._izgara = g;
}

// Dokunulan karedeki eşya (önce zemin eşyaları, sonra duvar, sonra halı)
function esyaBul(sahne, kayit, x, y) {
  const s = Math.floor(x / K), r = Math.floor(y / K);
  const sira = { zemin: 0, duvar: 1, hali: 2 };
  const adaylar = kayit.yer.filter((p) => {
    const c = KATALOG[p.u];
    if (!c) return false;
    if (c.tur === "duvar") { const sp = sahne.nesneSpritelari[p.k]; return sp?.getBounds().contains(x, y); }
    if (s >= p.s && s < p.s + c.w && r >= p.r && r < p.r + (c.h || 1)) return true;
    const sp = sahne.nesneSpritelari[p.k];
    return c.tur !== "hali" && sp?.getBounds().contains(x, y);
  });
  adaylar.sort((a, b) => sira[KATALOG[a.u].tur || "zemin"] - sira[KATALOG[b.u].tur || "zemin"]);
  return adaylar[0];
}

// Eşya bu kareye (sol üst) konabilir mi?
function konabilirMi(sahne, kayit, u, s, r, haric) {
  const c = KATALOG[u], def = sahne.def;
  if (c.tur === "duvar") {
    for (let x = s; x < s + c.w; x++) if (!"Dd".includes(def.plan[2]?.[x] || "")) return false;
    const merd = def.susler.find((t) => t.doku === "i_merdiven" || t.doku === "merdivenAhsap");
    if (merd && s + c.w > Math.floor(merd.x / K) - 1 && s <= Math.floor(merd.x / K)) return false;
    const pencereUstu = def.susler.some((t) => {
      if (!t.pencere) return false;
      const pw = t.doku === "pencere" ? 40 : sahne.textures.get(t.doku).getSourceImage().width;
      return s * K < t.x + pw && t.x < (s + c.w) * K;
    });
    if (pencereUstu) return false;
    // sabit duvar süsleri (saat, çerçeve, fotoğraf çerçevesi)
    const sabit = [...def.susler.filter((t) => !t.pencere && t.y < 40 && !t.alt).map((t) => [t.x, t.x + sahne.textures.get(t.doku).getSourceImage().width]),
      ...Object.values(def._sabitNesneler || {}).filter((n) => n.derinlik === 1).map((n) => { const w = sahne.textures.exists(n.doku) ? sahne.textures.get(n.doku).getSourceImage().width : 32; return [n.x - w / 2, n.x + w / 2]; })];
    if (sabit.some(([a, b]) => s * K < b && a < (s + c.w) * K)) return false;
    return !kayit.yer.some((p) => p.k !== haric && KATALOG[p.u]?.tur === "duvar" && s < p.s + KATALOG[p.u].w && p.s < s + c.w);
  }
  const h = c.h || 1;
  const dolu = c.tur === "hali" ? new Set() : doluKareler(def, kayit.yer, haric);
  const yasak = new Set(Object.values(def.girisler).map((g) => `${g.kare[0]},${g.kare[1]}`));
  if (def.ad === "ev" && OrtakDurum.veri.bebek?.durum === "dogdu") for (let a = 21; a < 23; a++) for (let b = 4; b < 7; b++) yasak.add(`${a},${b}`);
  for (let y = r; y < r + h; y++) for (let x = s; x < s + c.w; x++) {
    if (!zeminHarfi(def.plan[y]?.[x])) return false;
    if (c.tur !== "hali" && (dolu.has(`${x},${y}`) || yasak.has(`${x},${y}`))) return false;
  }
  // karakterin durduğu kareye konmasın
  if (c.tur !== "hali") {
    const [bs, br] = sahne.ben.kare;
    if (bs >= s && bs < s + c.w && br >= r && br < r + h) return false;
  }
  return true;
}

function hedefKare(c, x, y) {
  const s = Math.floor(x / K) - Math.floor((c.w - 1) / 2);
  const r = c.tur === "duvar" ? 0 : Math.floor(y / K) - ((c.h || 1) - 1);
  return [s, r];
}

// Harita sahnesi dokunmaları önce buraya sorar (düzenleme açıksa)
export function dekorDokunuldu(sahne, x, y) {
  const d = sahne.duzen;
  if (!d) return false;
  const anahtar = evAnahtari(sahne.def);
  const kayit = dekorVerisi(anahtar);
  if (d.mod === "kaldir" || d.mod === "dondur" || (d.mod === "tasi" && !d.secili)) {
    const p = esyaBul(sahne, kayit, x, y);
    if (!p) { efekt("hata"); UI.bildirim("Orada eşya yok 🤔"); return true; }
    if (d.mod === "dondur") {
      p.ayna = !p.ayna;
      if (!p.ayna) delete p.ayna;
      kaydet();
      efekt("pop");
      return yenidenKur(sahne), true;
    }
    if (d.mod === "kaldir") {
      kayit.yer = kayit.yer.filter((q) => q.k !== p.k);
      depo()[p.u] = (depo()[p.u] || 0) + 1;
      kaydet();
      efekt("pop");
      UI.bildirim(`${KATALOG[p.u].ad} depoya kaldırıldı 📦`);
      return yenidenKur(sahne), true;
    }
    d.secili = p;
    efekt("tik");
    const sp = sahne.nesneSpritelari[p.k];
    if (sp) sahne.tweens.add({ targets: sp, alpha: 0.45, duration: 300, yoyo: true, repeat: -1 });
    duzenBaslat(sahne);
    return true;
  }
  const u = d.mod === "koy" ? d.u : d.secili.u;
  const [s, r] = hedefKare(KATALOG[u], x, y);
  if (!konabilirMi(sahne, kayit, u, s, r, d.secili?.k)) {
    efekt("hata");
    golgeGoster(sahne, u, s, r, false);
    UI.bildirim(KATALOG[u].tur === "duvar" ? "Bunu duvara asmalısın 🖼️ Duvara dokun" : "Oraya sığmıyor 🙅 Boş bir yere dokun");
    return true;
  }
  if (d.mod === "koy") {
    depo()[u]--;
    if (depo()[u] <= 0) delete depo()[u];
    kayit.yer.push({ k: yeniAnahtar(u), u, s, r });
    sahne.duzen = { mod: "tasi", secili: null };
    aniKaydet("mobilya", KATALOG[u].ad);
  } else {
    d.secili.s = s; d.secili.r = r;
    d.secili = null;
  }
  kaydet();
  efekt("tamam");
  yenidenKur(sahne);
  return true;
}

function golgeGoster(sahne, u, s, r, uygun) {
  const c = KATALOG[u];
  sahne._golge?.destroy();
  const h = c.tur === "duvar" ? 2 : c.h || 1;
  const y0 = c.tur === "duvar" ? K : r * K;
  sahne._golge = sahne.add.rectangle(s * K, y0, c.w * K, h * K, uygun ? 0x5ad17a : 0xe05050, 0.4).setOrigin(0).setDepth(3996);
  sahne.tweens.add({ targets: sahne._golge, alpha: 0, delay: 500, duration: 500 });
}

function kaydet() { durumKaydet(); Ag.kayitGonder(Durum.kayit); ortakKaydet(); }

function yenidenKur(sahne) {
  const duzen = sahne.duzen;
  sahne.scene.restart({ harita: sahne.def.ad, xy: [sahne.ben.x, sahne.ben.y], duzen });
}

// ---------- AVM mobilya dükkanı ----------
export function mobilyaDukkani(sahne) {
  const secenekler = GRUPLAR.map(([g, ad]) => ({ yazi: ad, fn: () => grupMenusu(sahne, g, ad) }));
  if (Durum.kayit.meslek === "kasiyer") secenekler.unshift({ yazi: "🧾 Kasada mesaiye başla", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "kasiyer" }) });
  else secenekler.push({ yazi: "📝 Kasiyer olarak işe başvur", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "kasiyer" }) });
  UI.menuAc(`Mobilya dükkanı 🛋️ · Aldıkların depoya gelir, evde 🛠️ ile istediğin yere koy · Paran: ${Durum.kayit.para} ₺`, secenekler);
}

function grupMenusu(sahne, g, baslik) {
  const liste = Object.entries(KATALOG).filter(([, c]) => c.grup === g);
  UI.menuAc(`${baslik} · Paran: ${Durum.kayit.para} ₺`, liste.map(([u, c]) => {
    const depoda = depo()[u] || 0;
    return {
      yazi: `${c.ad}${depoda ? ` (depoda ${depoda})` : ""} — ${c.fiyat.toLocaleString("tr-TR")} ₺`,
      resim: resimYolu(u),
      fn: () => {
        if (Durum.kayit.para < c.fiyat) { efekt("hata"); return UI.bildirim(`Paran yetmiyor 💸 (${c.fiyat} ₺ lazım)`); }
        paraEkle(-c.fiyat);
        depo()[u] = depoda + 1;
        aniKaydet("mobilya", c.ad);
        kaydet();
        efekt("para");
        sahne.ben.ikonGoster("yildiz");
        UI.bildirim(`${c.ad} depoya geldi 📦 Evde 🛠️ → Depodan koy`);
      },
    };
  }));
}

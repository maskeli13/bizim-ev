// ============================================================
//  ORTAK DURUM — İkinizin paylaştığı şeyler:
//  evcil hayvanlar, ortak eşyalar (mama, bebek bezi...), ileride
//  bebek, satın alınan ev ve araba.
//
//  Hem iPad'e hem Firebase'e kaydedilir. İki taraf da yazabilir;
//  "zaman"ı daha yeni olan kazanır.
// ============================================================
import { depo, Durum } from "./durum.js";
import { Ag } from "./ag.js";

export const yeniOrtak = () => ({
  zaman: 0,
  evciller: [], // { id, tip: "kedi_hugo", ad: "Hugo", tokluk, mutluluk }
  // mama: evcil hayvan maması, yiyecek: buzdolabındaki öğün, bez / bebekMamasi: bebek için
  esyalar: { mama: 0, yiyecek: 10, bez: 0, bebekMamasi: 0 },
  evler: [], // satın alınan evler (şehirdeki "satilik3" gibi kimlikler)
  araba: null, // satın alınan arabanın dokusu (ör. "arabaKirmizi")
  mobilyalar: [], // (eski sürüm) AVM'den alınan mobilyalar; dekor.js'e taşınır
  evMobilya: {}, // (eski sürüm) satın alınan evlerdeki mobilyalar
  dekor: {}, // her evin eşya düzeni ve görünümü (dekor.js)
  esyaDepo: {}, // alınmış ama henüz yerleştirilmemiş eşyalar
  sepet: {}, // bahçeden toplanıp satılmayı bekleyen ürünler { cilek: 2 }
});

export const OrtakDurum = { veri: yeniOrtak(), degisince: null };

// Harita büyüdü: her ev tipinden artık tek bir ev var. Kaldırılan evleri aynı tipteki eve taşı.
const EV_GOC = { satilik1: "satilik0", satilik2: "satilik3", satilik4: "satilik3", satilik5: "satilik6", satilik7: "satilik6", ikikat2: "ikikat1", villa2: "villa1" };
export const evGoc = (id) => (id ? EV_GOC[id] || id : id);
function evleriTasi(v) {
  v.evler = [...new Set((v.evler || []).map(evGoc))];
  const yeni = {};
  for (const [k, d] of Object.entries(v.dekor || {})) {
    const [ev, ...ek] = k.split("_"), k2 = [evGoc(ev), ...ek].join("_");
    if (!(k2 in yeni) || k2 === k) yeni[k2] = d;
  }
  v.dekor = yeni;
}

export function ortakYukle() {
  const yerel = JSON.parse(depo.al("ortak") || "null");
  OrtakDurum.veri = { ...yeniOrtak(), ...(yerel || {}) };
  OrtakDurum.veri.esyalar = { ...yeniOrtak().esyalar, ...OrtakDurum.veri.esyalar };
  evleriTasi(OrtakDurum.veri);
}

// Sevgilinden gelen ortak durum daha yeniyse onu kullan
export function ortakGeldi(uzak) {
  if (!uzak || (uzak.zaman || 0) <= OrtakDurum.veri.zaman) return;
  OrtakDurum.veri = { ...yeniOrtak(), ...uzak };
  OrtakDurum.veri.evciller ||= [];
  evleriTasi(OrtakDurum.veri);
  depo.yaz("ortak", JSON.stringify(OrtakDurum.veri));
  OrtakDurum.degisince?.();
}

// Yerelde kaydet; internete gönder (gonder=false ise sadece iPad'e)
export function ortakKaydet(gonder = true) {
  if (Durum.sifirlaniyor) return;
  OrtakDurum.veri.zaman = Date.now();
  depo.yaz("ortak", JSON.stringify(OrtakDurum.veri));
  if (gonder) Ag.ortakGonder(OrtakDurum.veri);
}

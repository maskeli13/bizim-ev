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

export function ortakYukle() {
  const yerel = JSON.parse(depo.al("ortak") || "null");
  OrtakDurum.veri = { ...yeniOrtak(), ...(yerel || {}) };
  OrtakDurum.veri.esyalar = { ...yeniOrtak().esyalar, ...OrtakDurum.veri.esyalar };
}

// Sevgilinden gelen ortak durum daha yeniyse onu kullan
export function ortakGeldi(uzak) {
  if (!uzak || (uzak.zaman || 0) <= OrtakDurum.veri.zaman) return;
  OrtakDurum.veri = { ...yeniOrtak(), ...uzak };
  OrtakDurum.veri.evciller ||= [];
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

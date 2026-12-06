// ============================================================
//  DURUM — Oyuncunun kalıcı bilgileri (ihtiyaçlar, para, görünüm,
//  en son nerede olduğu, ses ayarları). Hem iPad'e (localStorage)
//  hem de Firebase'e kaydedilir. Oyun kapalıyken HİÇBİR ŞEY azalmaz:
//  açtığında kaldığın yerden devam edersin.
// ============================================================
import { AYARLAR } from "./ayarlar.js";

// localStorage bazı durumlarda hata verebilir; güvenli sarmalayıcı
export const depo = {
  al: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  yaz: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  sil: (k) => { try { localStorage.removeItem(k); } catch {} },
};

export const IHTIYACLAR = ["aclik", "enerji", "mutluluk", "sevgi"];

export const Durum = {
  benimId: null,
  partnerId: null,
  kayit: null, // { ihtiyac, para, gorunum, konum, zaman }
  ses: { muzik: 0.5, efekt: 0.8 },
};

export const yeniKayit = (id) => ({
  ihtiyac: { aclik: 80, enerji: 80, mutluluk: 80, sevgi: 80 },
  para: AYARLAR.baslangicParasi,
  gorunum: structuredClone(AYARLAR.karakterler[id].gorunum),
  konum: { harita: "ev", giris: "kapi" },
  canta: { cicek: 0, cikolata: 0 }, // sevgiline verebileceğin hediyeler
  zaman: 0,
});

export function durumYukle(id) {
  Durum.benimId = id;
  Durum.partnerId = id === "oyuncu1" ? "oyuncu2" : "oyuncu1";
  const yerel = JSON.parse(depo.al(`kayit_${id}`) || "null");
  Durum.kayit = { ...yeniKayit(id), ...(yerel || {}) };
  Durum.ses = { ...Durum.ses, ...JSON.parse(depo.al("sesAyari") || "{}") };
  gorunumuDuzelt();
}

// Eski sürümdeki (kodla çizilen karakter) görünüm kaydını yeni biçime çevirir
function gorunumuDuzelt() {
  if (typeof Durum.kayit.gorunum?.sayfa !== "string") Durum.kayit.gorunum = structuredClone(AYARLAR.karakterler[Durum.benimId].gorunum);
}

// İnternetteki kayıt daha yeniyse onu kullan (başka cihazdan girildiyse)
export function uzakKayitBirlestir(uzak) {
  if (uzak && (uzak.zaman || 0) > (Durum.kayit.zaman || 0)) {
    Durum.kayit = { ...Durum.kayit, ...uzak };
    gorunumuDuzelt();
    return true;
  }
  return false;
}

export function durumKaydet() {
  if (Durum.sifirlaniyor) return; // oyun sıfırlanırken eski kayıt geri yazılmasın
  Durum.kayit.zaman = Date.now();
  depo.yaz(`kayit_${Durum.benimId}`, JSON.stringify(Durum.kayit));
}

export function sesAyariKaydet() { depo.yaz("sesAyari", JSON.stringify(Durum.ses)); }

export function ihtiyacEkle(etki, carpan = 1) {
  const ih = Durum.kayit.ihtiyac;
  for (const [ad, miktar] of Object.entries(etki)) {
    if (ad in ih) ih[ad] = Math.max(0, Math.min(100, ih[ad] + miktar * carpan));
  }
}

export function paraEkle(miktar) { Durum.kayit.para = Math.max(0, Math.round(Durum.kayit.para + miktar)); }

export const benimAd = () => AYARLAR.karakterler[Durum.benimId].ad;
export const partnerAd = () => AYARLAR.karakterler[Durum.partnerId].ad;

// Türkçe yönelme eki: "Ela" -> "Ela'ya", "Tarık" -> "Tarık'a"
// "Ela'dan", "Tarık'tan" (ayrılma hâli)
export function ayrilma(ad) {
  const unluler = [...ad.toLocaleLowerCase("tr")].filter((h) => "aeıioöuü".includes(h));
  const ek = "aıou".includes(unluler.at(-1) || "e") ? "a" : "e";
  const sert = "çfhkpsşt".includes(ad.at(-1).toLocaleLowerCase("tr"));
  return `${ad}'${sert ? "t" : "d"}${ek}n`;
}

export function yonelme(ad) {
  const unluler = [...ad.toLocaleLowerCase("tr")].filter((h) => "aeıioöuü".includes(h));
  const son = unluler.at(-1) || "e";
  const ek = "aıou".includes(son) ? "a" : "e";
  return "aeıioöuü".includes(ad.at(-1).toLocaleLowerCase("tr")) ? `${ad}'y${ek}` : `${ad}'${ek}`;
}

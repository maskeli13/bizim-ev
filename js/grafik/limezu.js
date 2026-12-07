// ============================================================
//  LIMEZU GÖRSELLERİ — varliklar/limezu/ içindeki PNG'ler
//  (LimeZu "Modern Farm" paketinden araclar/limezu_kes.py ile kesildi)
//
//  Aynı isimde kodla çizilmiş bir doku varsa onun YERİNE geçer.
//  Böylece haritalar değişmeden yeni görselleri kullanır.
//  Kredi: LimeZu — https://limezu.itch.io
// ============================================================

export const LIMEZU_DOSYALARI = [
  // Ağaçlar
  "agac", "agacBuyuk", "agacKucuk", "cicekAgaci", "cam", "husSari", "agacTuruncu",
  // Zemin
  "cim0", "cim1", "cim2", "cim3", "cim4", "cim5", "cim6",
  "su_ust_sol", "su_ust", "su_ust_sag", "su_sol", "su_orta", "su_sag", "su_alt_sol", "su_alt", "su_alt_sag",
  // Evler
  "binaEv", "binaKucukEv1", "binaKucukEv2", "binaKucukEv3", "binaKucukEv4",
  "binaIkiKat1", "binaIkiKat2", "binaVilla1", "binaVilla2", "havuz", // araclar/ev_birlestir.py
  "binaMarket", "binaDisci", "binaSinema", "binaAvm", "binaKafe", "binaGaleri", "binaKutuphane", "binaFirin", "binaSpor", "binaRestoran", "binaMuze", "binaSera", "binaDonmeDolap", "binaFener", "binaOkul", "binaHastane", "binaItfaiye", "binaIstasyon", "binaPastane", // araclar/bina_ciz.py
  // Küçük süsler
  "kaya1", "kaya2", "kutukYigini", "kuyu", "cimTutam1", "cimTutam2", "cimObegi",
  // Market içi
  "tezgahTuruncu", "tezgahYesil", "tezgahMavi", "tezgahPembe", "kasaTezgahi", "kara_tahta",
  "ikon_elma", "ikon_domates", "ikon_karpuz", "ikon_balkabagi", "ikon_cilek", "ikon_marul", "ikon_portakal",
  "ikon_havuc", "ikon_ekmek", "ikon_peynir", "ikon_kruvasan", "ikon_yumurta", "ikon_uzum", "ikon_misir",
  // Aletler ve tohum torbaları
  "ikon_kurek", "ikon_sulama", "ikon_balta", "ikon_canta",
  "tohum_cilek", "tohum_havuc", "tohum_domates", "tohum_misir", "tohum_karpuz", "tohum_balkabagi",
];

// LimeZu "Modern Interiors" (ücretsiz sürüm) parçaları: araclar/interiors_kes.py
// Oyunda "i_" önekiyle kullanılır (ör. "i_kanepeGri")
export const INTERIORS_DOSYALARI = [
  "aynaBoy", "aynaBoy2", "bitkiKucuk", "cekmece", "dolap1", "dolap2", "dolap3", "dolapBuyuk",
  "dolapMor", "dunyaHaritasi", "duvarAhsap", "duvarBej", "duvarGri", "duvarKizil", "duvarKoyu", "duvarNane",
  "duvarSari", "duvarSomon", "haliBordo", "haliBuz", "haliCimen", "haliHasir", "haliKirmizi", "haliKucukMavi",
  "haliLacivert", "haliMavi", "haliUzun", "haliYesil", "haliZeytin", "kanepeBeyaz", "kanepeGri", "kanepeHasir",
  "kanepeKirmizi", "kitaplikBeyaz", "koltukBeyaz", "koltukGri", "koltukKirmizi", "komodinMor", "kure", "lambaAbajur",
  "lambaKirmizi", "lambaKrem", "lambaMasa", "lambaMavi", "makyajMasasi", "masaAcik", "masaBuyuk", "masaMor",
  "masaMorBuyuk", "masaSehpa", "merdiven", "meyveSepeti", "pencereAhsap", "pencereBeyaz", "pencereGenis", "pencereKucuk",
  "pencerePerde", "raf1", "raf2", "raf3", "raf4", "raf5", "raf6", "rafKucuk",
  "saksiAgac", "saksiAgac2", "sandalye1", "sandalye2", "sehpaMor", "somine", "tablo1", "tablo2",
  "tablo3", "tablo4", "tablo5", "tablo6", "tablo7", "tablo8", "tablo9", "tabloDeniz",
  "tabloGunbatimi", "tabloOrman", "tabure", "tvKucuk", "vazo", "zeminBalikSirti0", "zeminBalikSirti1", "zeminBalikSirti2",
  "zeminBalikSirti3", "zeminNaneKaro0", "zeminNaneKaro1", "zeminNaneKaro2", "zeminNaneKaro3", "zeminSariKaro0", "zeminSariKaro1", "zeminSariKaro2",
  "zeminSariKaro3", "zeminTugla0", "zeminTugla1", "zeminTugla2", "zeminTugla3",
];

export function limezuYukle(sahne) {
  for (const ad of LIMEZU_DOSYALARI) sahne.load.image(`lz_${ad}`, `varliklar/limezu/${ad}.png`);
  for (const ad of INTERIORS_DOSYALARI) sahne.load.image(`i_${ad}`, `varliklar/interiors/${ad}.png`);
}

// lz_<ad> dokusunu <ad> adıyla kullanılabilir yapar (eskisini siler)
export function limezuUygula(sahne) {
  const t = sahne.textures;
  for (const ad of LIMEZU_DOSYALARI) {
    if (!t.exists(`lz_${ad}`)) continue;
    if (t.exists(ad)) t.remove(ad);
    t.addImage(ad, t.get(`lz_${ad}`).getSourceImage());
  }
}

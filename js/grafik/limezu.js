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

export function limezuYukle(sahne) {
  for (const ad of LIMEZU_DOSYALARI) sahne.load.image(`lz_${ad}`, `varliklar/limezu/${ad}.png`);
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

// Bahçe ve tarlaların haritadaki yerleri (sehir.js ve bahce.js ortak kullanır)
// ev: evin yanındaki hazır bahçe. Diğerleri parayla alınan tarlalar.
export const TARLALAR = {
  ev: { ad: "Evimizin bahçesi", sol: 19, ust: 18, w: 5, h: 2, fiyat: 0, hazir: true },
  tarla1: { ad: "Küçük tarla", sol: 43, ust: 4, w: 6, h: 4, fiyat: 1500 },
  tarla2: { ad: "Orta tarla", sol: 51, ust: 4, w: 8, h: 4, fiyat: 3000 },
  tarla3: { ad: "Büyük tarla", sol: 61, ust: 3, w: 9, h: 6, fiyat: 6000 },
};
export function tarlaBul(s, r) {
  for (const [id, t] of Object.entries(TARLALAR)) if (s >= t.sol && s < t.sol + t.w && r >= t.ust && r < t.ust + t.h) return id;
  return null;
}

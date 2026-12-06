// ============================================================
//  RENK — Kodla çizilen eşyaların ortak renk yardımcıları
// ============================================================

// Çizimlerdeki koyu kontur rengi (LimeZu karakterlerinin konturuna yakın)
export const KONTUR = "#2b2a3d";

// Renk açma / koyulaştırma: oran < 1 koyulaştırır, > 1 açar
export function tonla(hex, oran) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(oran > 1 ? c + (255 - c) * (oran - 1) : c * oran)));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

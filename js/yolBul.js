// ============================================================
//  YOL BULMA — "Genişlik öncelikli arama" (BFS)
//  Başlangıç karesinden hedefe, engellere çarpmadan en kısa yolu
//  bulur. Oyun dünyasında en çok kullanılan basit yöntemlerden biri.
// ============================================================
import { yurunebilir } from "./ev.js";

export function yolBul([bs, br], [hs, hr]) {
  if (!yurunebilir(hs, hr)) return null;
  const anahtar = (s, r) => `${s},${r}`;
  const nereden = new Map([[anahtar(bs, br), null]]);
  const kuyruk = [[bs, br]];
  const yonler = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (kuyruk.length) {
    const [s, r] = kuyruk.shift();
    if (s === hs && r === hr) {
      // Hedefe vardık: geriye doğru yürüyüp yolu oluştur
      const yol = [];
      let k = [s, r];
      while (k) {
        yol.unshift(k);
        k = nereden.get(anahtar(k[0], k[1]));
      }
      return yol;
    }
    for (const [ds, dr] of yonler) {
      const ys = s + ds, yr = r + dr;
      if (!nereden.has(anahtar(ys, yr)) && yurunebilir(ys, yr)) {
        nereden.set(anahtar(ys, yr), [s, r]);
        kuyruk.push([ys, yr]);
      }
    }
  }
  return null; // ulaşılamıyor
}

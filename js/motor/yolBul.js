// ============================================================
//  YOL BULMA — Genişlik öncelikli arama (BFS)
//  yurunebilir(s, r): o kareye basılabilir mi?
// ============================================================
export function yolBul(yurunebilir, [bs, br], [hs, hr], enFazla = 4000) {
  if (!yurunebilir(hs, hr)) return null;
  const anahtar = (s, r) => s * 10000 + r;
  const nereden = new Map([[anahtar(bs, br), null]]);
  const kuyruk = [[bs, br]];
  const yonler = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let bas = 0;
  while (bas < kuyruk.length && nereden.size < enFazla) {
    const [s, r] = kuyruk[bas++];
    if (s === hs && r === hr) {
      const yol = [];
      let k = [s, r];
      while (k) { yol.unshift(k); k = nereden.get(anahtar(k[0], k[1])); }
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
  return null;
}

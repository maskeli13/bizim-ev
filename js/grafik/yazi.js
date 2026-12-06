// ============================================================
//  PİKSEL YAZI TİPİ — Tabelalar için 3x5'lik minik harfler
//  Türkçe karakterler dahil. "#" = dolu piksel.
// ============================================================

const HARFLER = {
  A: ["###", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."],
  C: ["###", "#..", "#..", "#..", "###"], D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."],
  G: ["###", "#..", "#.#", "#.#", "###"], H: ["#.#", "#.#", "###", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"], J: ["..#", "..#", "..#", "#.#", "###"],
  K: ["#.#", "#.#", "##.", "#.#", "#.#"], L: ["#..", "#..", "#..", "#..", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"], N: ["##.", "#.#", "#.#", "#.#", "#.#"],
  O: ["###", "#.#", "#.#", "#.#", "###"], P: ["###", "#.#", "###", "#..", "#.."],
  R: ["##.", "#.#", "##.", "#.#", "#.#"], S: ["###", "#..", "###", "..#", "###"],
  T: ["###", ".#.", ".#.", ".#.", ".#."], U: ["#.#", "#.#", "#.#", "#.#", "###"],
  V: ["#.#", "#.#", "#.#", "#.#", ".#."], Y: ["#.#", "#.#", ".#.", ".#.", ".#."],
  Z: ["###", "..#", ".#.", "#..", "###"], W: ["#.#", "#.#", "###", "###", "#.#"],
  X: ["#.#", "#.#", ".#.", "#.#", "#.#"], Q: ["###", "#.#", "#.#", "##.", "..#"],
  0: ["###", "#.#", "#.#", "#.#", "###"], 1: [".#.", "##.", ".#.", ".#.", "###"],
  2: ["##.", "..#", ".#.", "#..", "###"], 3: ["##.", "..#", ".#.", "..#", "##."],
  4: ["#.#", "#.#", "###", "..#", "..#"], 5: ["###", "#..", "##.", "..#", "##."],
  6: [".##", "#..", "###", "#.#", "###"], 7: ["###", "..#", ".#.", ".#.", ".#."],
  8: ["###", "#.#", "###", "#.#", "###"], 9: ["###", "#.#", "###", "..#", "##."],
  " ": ["...", "...", "...", "...", "..."], "!": [".#.", ".#.", ".#.", "...", ".#."],
  ".": ["...", "...", "...", "...", ".#."], "-": ["...", "...", "###", "...", "..."],
  "'": [".#.", ".#.", "...", "...", "..."], "♥": ["#.#", "###", "###", ".#.", "..."],
  "&": [".#.", "#.#", ".#.", "#.#", ".##"], ":": ["...", ".#.", "...", ".#.", "..."],
};
// Türkçe harfler: temel harf + işaret (üstte nokta/şapka, altta çengel)
const TURKCE = { Ç: ["C", "alt"], Ş: ["S", "alt"], Ğ: ["G", "sapka"], İ: ["I", "nokta"], Ö: ["O", "iki"], Ü: ["U", "iki"] };

// Yazıyı Phaser dokusuna çevirir. olcek: her piksel kaç piksel olsun
export function yaziDokusu(sahne, anahtar, metin, renk = "#ffffff", golge = "#1d1626", olcek = 1) {
  metin = metin.toLocaleUpperCase("tr-TR");
  const genislik = metin.length * 4 + 2;
  const yukseklik = 9;
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  const doku = sahne.textures.createCanvas(anahtar, genislik * olcek, yukseklik * olcek);
  const ctx = doku.context;
  const nokta = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x * olcek, y * olcek, olcek, olcek); };

  const harfCiz = (harf, ox, c) => {
    let temel = harf, isaret = null;
    if (TURKCE[harf]) [temel, isaret] = TURKCE[harf];
    const desen = HARFLER[temel] || HARFLER[" "];
    desen.forEach((satir, y) => [...satir].forEach((ch, x) => ch === "#" && nokta(ox + x, y + 2, c)));
    if (isaret === "alt") nokta(ox + 1, 7, c);
    if (isaret === "nokta") nokta(ox + 1, 0, c);
    if (isaret === "iki") { nokta(ox, 0, c); nokta(ox + 2, 0, c); }
    if (isaret === "sapka") { nokta(ox, 0, c); nokta(ox + 2, 0, c); nokta(ox + 1, 1, c); }
  };
  // önce 1 piksel sağ-alta gölge, sonra asıl yazı
  if (golge) { ctx.save(); ctx.translate(olcek, olcek); [...metin].forEach((h, i) => harfCiz(h, i * 4 + 1, golge)); ctx.restore(); }
  [...metin].forEach((harf, i) => harfCiz(harf, i * 4 + 1, renk));
  doku.refresh();
  return doku;
}

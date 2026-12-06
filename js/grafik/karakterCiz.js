// ============================================================
//  KARAKTER ÇİZİCİ — 16 x 32 piksel (büyük kafalı, tıknaz), kodla çizilir
//
//  Görünüm bir nesne:
//  {
//    ten: "#f2c79b",
//    sac: { stil: "kisa" | "uzun" | "topuz", renk: "#3b2a20" },
//    ust: { tip: "tisort" | "kazak" | "ceket" | "elbise", renk: "#3f7fd9" },
//    alt: { tip: "pantolon" | "sort" | "etek", renk: "#2e3a59" },
//    ayakkabi: "#222034",
//    aksesuar: null | "fiyonk" | "gozluk",
//  }
//  Kıyafeti değiştirince dokuları yeniden üretmek yeterli
//  (AVM'den kıyafet alınca böyle yapacağız).
// ============================================================

export const KONTUR = "#1d1626";
const GOZ = "#1d1626";

// Renk açma / koyulaştırma
export function tonla(hex, oran) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(oran > 1 ? c + (255 - c) * (oran - 1) : c * oran)));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Tek bir kare çizer. yon: "on" | "arka" | "sag", kare: 0 duruş, 1-2 adım
// Oranlar: büyük kafa, kısa gövde (sevimli "chibi" tarzı). Ayaklar en altta (y=31).
function kareCiz(ctx, g, yon, kare) {
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const p = (x, y, c) => r(x, y, 1, 1, c);

  const S = g.ten, s = tonla(g.ten, 0.86), sl = tonla(g.ten, 1.12);
  const T = g.ust.renk, t = tonla(T, 0.78), tl = tonla(T, 1.2);
  const altTip = g.ust.tip === "elbise" ? "etek" : g.alt.tip;
  const P = g.ust.tip === "elbise" ? T : g.alt.renk, pk = tonla(P, 0.78);
  const B = g.ayakkabi, bk = tonla(B, 0.7);
  const H = g.sac.renk, h = tonla(H, 0.72), hl = tonla(H, 1.4);
  const uzunKol = g.ust.tip === "kazak" || g.ust.tip === "ceket";
  const solAdim = kare === 1, sagAdim = kare === 2;

  if (yon === "on" || yon === "arka") {
    const on = yon === "on";
    // Uzun saçın omuz arkasında kalan kısmı
    if (g.sac.stil === "uzun" && on) { r(0, 10, 16, 16, KONTUR); r(1, 10, 14, 15, h); }

    // --- KOLLAR ---
    const kol = (x, dy) => {
      r(x - 1, 18 + dy, 3, 9, KONTUR);
      const kb = uzunKol ? 5 : 2;
      r(x, 19 + dy, 1, kb, T);
      r(x, 19 + dy + kb, 1, 7 - kb, S);
      p(x, 25 + dy, s);
    };
    kol(2, solAdim ? 1 : sagAdim ? -1 : 0);
    kol(13, sagAdim ? 1 : solAdim ? -1 : 0);

    // --- BACAKLAR ---
    const bacak = (x, kalk) => {
      const y = 27 - kalk;
      r(x - 1, y - 1, 5, 6 - (kalk ? 0 : 0), KONTUR);
      if (altTip === "pantolon") r(x, y, 3, 2, P); else r(x, y, 3, 2, S);
      if (altTip === "pantolon") p(x + 2, y, pk);
      r(x - 1, y + 2, 4, 2, KONTUR); r(x - (x < 8 ? 0 : -0), y + 2, 3, 1, B); p(x + (x < 8 ? 0 : 2), y + 2, bk);
    };
    bacak(4, solAdim ? 1 : 0);
    bacak(9, sagAdim ? 1 : 0);

    // --- GÖVDE ---
    r(3, 18, 10, 9, KONTUR);
    r(4, 19, 8, 7, T);
    r(4, 19, 8, 1, tl);
    r(10, 20, 2, 5, t);
    if (on) {
      if (g.ust.tip === "ceket") { r(7, 19, 2, 6, "#f4f4f4"); r(6, 19, 1, 6, t); r(9, 19, 1, 6, t); }
      else if (g.ust.tip === "kazak") { r(4, 25, 8, 1, t); r(6, 19, 4, 1, t); }
      else if (g.ust.tip === "elbise") { r(5, 19, 6, 1, tl); r(7, 21, 2, 1, tl); }
      else { r(6, 19, 4, 1, t); r(7, 20, 2, 1, t); }
    }
    // Kalça / etek
    r(4, 25, 8, 2, P); r(4, 26, 8, 1, pk);
    if (altTip === "etek") { r(2, 24, 12, 5, KONTUR); r(3, 24, 10, 4, P); r(3, 27, 10, 1, pk); r(4, 24, 2, 3, tonla(P, 1.15)); }
    else if (altTip !== "etek") r(7, 27, 2, 1, KONTUR);

    // --- KAFA (büyük) ---
    r(3, 5, 10, 1, KONTUR); p(2, 6, KONTUR); p(13, 6, KONTUR);
    r(1, 7, 1, 10, KONTUR); r(14, 7, 1, 10, KONTUR);
    p(2, 17, KONTUR); p(13, 17, KONTUR); r(3, 18, 10, 1, KONTUR);
    r(3, 6, 10, 1, S); r(2, 7, 12, 10, S); r(3, 17, 10, 1, s);
    r(12, 8, 2, 9, s); r(3, 8, 1, 2, sl);
    if (on) {
      r(4, 11, 2, 3, GOZ); p(4, 11, "#ffffff"); p(5, 13, "#4a3a5a");
      r(10, 11, 2, 3, GOZ); p(10, 11, "#ffffff"); p(11, 13, "#4a3a5a");
      r(3, 14, 2, 1, "#f4a0b0"); r(11, 14, 2, 1, "#f4a0b0");
      r(7, 15, 2, 1, "#c0505a");
      if (g.aksesuar === "gozluk") {
        r(3, 10, 4, 5, KONTUR); r(9, 10, 4, 5, KONTUR); r(7, 11, 2, 1, KONTUR);
        r(4, 11, 2, 3, "#bfe3ff"); r(10, 11, 2, 3, "#bfe3ff"); p(5, 12, GOZ); p(11, 12, GOZ); p(4, 11, "#ffffff"); p(10, 11, "#ffffff");
      }
    }
    sacCiz(r, p, g, on ? "on" : "arka", H, h, hl);
  } else {
    // ========== YANDAN (sağa bakıyor) ==========
    if (g.sac.stil === "uzun") { r(1, 10, 7, 15, KONTUR); r(2, 10, 5, 14, h); }
    // Bacaklar
    const bacakRengi = altTip === "pantolon" ? P : S;
    const ayak = (x, y, renk) => { r(x - 1, y - 1, 5, 6, KONTUR); r(x, y, 3, 2, renk); r(x, y + 2, 4, 1, B); r(x + 3, y + 1, 1, 1, KONTUR); };
    if (kare === 1) { ayak(4, 27, tonla(bacakRengi, 0.85)); ayak(9, 27, bacakRengi); }
    else ayak(6, 27, bacakRengi);
    // Gövde
    r(4, 18, 8, 9, KONTUR);
    r(5, 19, 6, 7, T); r(5, 19, 6, 1, tl);
    r(5, 25, 6, 2, P);
    if (altTip === "etek") { r(3, 24, 10, 5, KONTUR); r(4, 24, 8, 4, P); r(4, 27, 8, 1, pk); }
    // Kol (öne arkaya sallanır)
    const kx = kare === 1 ? 8 : kare === 2 ? 6 : 7;
    r(kx - 1, 18, 4, 9, KONTUR);
    r(kx, 19, 2, uzunKol ? 5 : 2, t);
    r(kx, uzunKol ? 24 : 21, 2, uzunKol ? 2 : 5, S);
    // Kafa
    r(4, 5, 8, 1, KONTUR); p(3, 6, KONTUR); p(12, 6, KONTUR);
    r(2, 7, 1, 10, KONTUR); r(13, 7, 1, 10, KONTUR);
    p(3, 17, KONTUR); p(12, 17, KONTUR); r(4, 18, 8, 1, KONTUR);
    r(4, 6, 8, 1, S); r(3, 7, 10, 10, S); r(4, 17, 8, 1, s);
    p(14, 12, KONTUR); p(13, 12, S); // burun
    r(10, 11, 2, 3, GOZ); p(10, 11, "#ffffff");
    r(11, 14, 2, 1, "#f4a0b0");
    p(11, 16, "#c0505a");
    if (g.aksesuar === "gozluk") { r(9, 10, 4, 5, KONTUR); r(10, 11, 2, 3, "#bfe3ff"); p(11, 12, GOZ); r(4, 11, 5, 1, KONTUR); }
    sacCiz(r, p, g, "yan", H, h, hl);
  }
}

// Saç stilleri (büyük kafaya göre)
function sacCiz(r, p, g, yon, H, h, hl) {
  const stil = g.sac.stil;
  if (yon === "on") {
    r(3, 4, 10, 1, KONTUR); p(2, 5, KONTUR); p(13, 5, KONTUR);
    r(1, 6, 1, 6, KONTUR); r(14, 6, 1, 6, KONTUR);
    r(3, 5, 10, 1, H); r(2, 6, 12, 4, H);
    r(4, 6, 3, 1, hl); r(3, 7, 2, 1, hl); r(10, 6, 2, 1, hl);
    r(2, 10, 4, 1, H); r(9, 10, 5, 1, H); r(6, 10, 3, 1, h);
    r(2, 11, 1, 2, H); r(13, 11, 1, 2, H); p(5, 11, h); p(9, 11, h);
    if (stil === "uzun") {
      r(1, 10, 2, 15, H); r(13, 10, 2, 15, H); r(0, 10, 1, 16, KONTUR); r(15, 10, 1, 16, KONTUR);
      r(1, 25, 2, 1, KONTUR); r(13, 25, 2, 1, KONTUR); r(1, 14, 1, 6, hl); r(14, 14, 1, 6, h);
    }
    if (stil === "topuz") { r(5, 0, 6, 1, KONTUR); r(4, 1, 1, 3, KONTUR); r(11, 1, 1, 3, KONTUR); r(5, 1, 6, 3, H); r(6, 1, 2, 1, hl); }
  } else if (yon === "arka") {
    r(3, 4, 10, 1, KONTUR); p(2, 5, KONTUR); p(13, 5, KONTUR);
    r(1, 6, 1, 11, KONTUR); r(14, 6, 1, 11, KONTUR);
    r(3, 5, 10, 1, H); r(2, 6, 12, 11, H); r(3, 17, 10, 1, h);
    r(4, 6, 3, 1, hl); r(3, 7, 2, 2, hl); r(8, 8, 1, 8, h); r(5, 12, 1, 4, h); r(11, 11, 1, 5, h);
    if (stil === "uzun") { r(1, 17, 14, 6, KONTUR); r(2, 17, 12, 5, H); r(5, 18, 1, 4, h); r(10, 18, 1, 4, h); r(3, 18, 1, 3, hl); }
    if (stil === "topuz") { r(5, 0, 6, 1, KONTUR); r(4, 1, 1, 3, KONTUR); r(11, 1, 1, 3, KONTUR); r(5, 1, 6, 3, H); r(6, 1, 2, 1, hl); }
  } else {
    r(4, 4, 8, 1, KONTUR); p(3, 5, KONTUR); p(12, 5, KONTUR); r(2, 6, 1, 7, KONTUR); r(1, 8, 1, 5, KONTUR);
    r(4, 5, 8, 1, H); r(3, 6, 10, 4, H); r(2, 8, 6, 6, H); r(3, 14, 4, 1, h);
    r(10, 10, 3, 1, H); r(5, 6, 3, 1, hl); r(4, 7, 2, 1, hl);
    p(8, 11, h); r(3, 12, 3, 1, h);
    if (stil === "uzun") { r(2, 14, 5, 10, H); r(1, 13, 1, 12, KONTUR); r(2, 24, 5, 1, KONTUR); r(3, 16, 1, 6, hl); }
    if (stil === "topuz") { r(1, 2, 6, 1, KONTUR); r(0, 3, 1, 3, KONTUR); r(1, 3, 5, 3, H); r(2, 3, 2, 1, hl); }
  }
  if (g.aksesuar === "fiyonk") {
    const fx = yon === "yan" ? 3 : 10;
    r(fx, 3, 5, 4, KONTUR); r(fx + 1, 4, 1, 2, "#e83b5a"); r(fx + 3, 4, 1, 2, "#e83b5a"); p(fx + 2, 4, "#a0203a"); p(fx + 1, 4, "#ff8fa8");
  }
}

// Bir görünüm için 9 doku üretir: "<anahtar>_<yon>_<kare>"
// Aynı anahtar varsa önce silinir (kıyafet değişimi için).
export function karakterDokusuUret(sahneVeyaOyun, anahtar, gorunum) {
  const textures = sahneVeyaOyun.textures;
  for (const yon of ["on", "arka", "sag"]) {
    for (let kare = 0; kare < 3; kare++) {
      const ad = `${anahtar}_${yon}_${kare}`;
      if (textures.exists(ad)) textures.remove(ad);
      const doku = textures.createCanvas(ad, 16, 32);
      const ctx = doku.context;
      kareCiz(ctx, gorunum, yon, kare);
      doku.refresh();
    }
  }
}

// Rastgele görünüm (NPC'ler için)
const TENLER = ["#f6d0aa", "#f2c79b", "#e0ac7e", "#c68a5c", "#8d5a3b"];
const SACLAR = ["#1d1626", "#3b2a20", "#6b3a26", "#c98b3a", "#e8d27a", "#9a9a9a", "#b0412e"];
const RENKLER = ["#3f7fd9", "#e0607e", "#5fb35f", "#ffd23f", "#8a5fd0", "#ff8f40", "#4ab3a8", "#f4f4f4", "#333344"];
export function rastgeleGorunum(rnd = Math.random) {
  const sec = (a) => a[Math.floor(rnd() * a.length)];
  const ust = sec(["tisort", "tisort", "kazak", "ceket", "elbise"]);
  return {
    ten: sec(TENLER),
    sac: { stil: sec(["kisa", "kisa", "uzun", "topuz"]), renk: sec(SACLAR) },
    ust: { tip: ust, renk: sec(RENKLER) },
    alt: { tip: sec(["pantolon", "pantolon", "sort", "etek"]), renk: sec(["#2e3a59", "#3a2b3f", "#5a4636", "#7a3d6b", "#4a6a8a"]) },
    ayakkabi: sec(["#222034", "#5a3a2a", "#f4f4f4", "#b0303a"]),
    aksesuar: rnd() < 0.2 ? sec(["fiyonk", "gozluk"]) : null,
  };
}

// HTML canvas'a önizleme çizer (gardırop ekranı için)
export function onizlemeCiz(canvas, gorunum, yon = "on") {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  kareCiz(ctx, gorunum, yon, 0);
}

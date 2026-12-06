// ============================================================
//  KARAKTER ÇİZİCİ — 16 x 32 piksel, parça parça kodla çizilir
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
function kareCiz(ctx, g, yon, kare) {
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const p = (x, y, c) => r(x, y, 1, 1, c);

  const S = g.ten, s = tonla(g.ten, 0.85);
  const T = g.ust.renk, t = tonla(T, 0.78);
  const altRenk = g.ust.tip === "elbise" ? T : g.alt.renk;
  const P = altRenk, pk = tonla(P, 0.78);
  const B = g.ayakkabi;
  const H = g.sac.renk, h = tonla(H, 0.75), hl = tonla(H, 1.35);
  const uzunKol = g.ust.tip === "kazak" || g.ust.tip === "ceket";
  const altTip = g.ust.tip === "elbise" ? "etek" : g.alt.tip;

  // Yürürken kol ve bacak kaymaları
  const solAdim = kare === 1, sagAdim = kare === 2;

  if (yon === "on" || yon === "arka") {
    const on = yon === "on";
    // --- uzun saç arkada kalan kısım (önden bakınca omuz arkası) ---
    if (g.sac.stil === "uzun" && on) {
      r(1, 8, 14, 12, KONTUR);
      r(2, 8, 12, 11, h);
    }
    // --- KAFA ---
    r(4, 2, 8, 1, KONTUR); p(3, 3, KONTUR); p(12, 3, KONTUR);
    r(2, 4, 1, 9, KONTUR); r(13, 4, 1, 9, KONTUR);
    p(3, 13, KONTUR); p(12, 13, KONTUR); r(4, 14, 8, 1, KONTUR);
    r(4, 3, 8, 1, S); r(3, 4, 10, 9, S); r(4, 13, 8, 1, s);
    if (on) {
      r(5, 9, 2, 2, GOZ); p(5, 9, "#ffffff");
      r(9, 9, 2, 2, GOZ); p(9, 9, "#ffffff");
      r(4, 11, 2, 1, "#f4a0b0"); r(10, 11, 2, 1, "#f4a0b0");
      r(7, 12, 2, 1, "#c0505a");
      if (g.aksesuar === "gozluk") {
        r(4, 8, 4, 4, KONTUR); r(8, 9, 1, 1, KONTUR); r(9, 8, 4, 4, KONTUR);
        r(5, 9, 2, 2, "#bfe3ff"); r(10, 9, 2, 2, "#bfe3ff"); p(6, 10, GOZ); p(11, 10, GOZ);
      }
    }

    // --- KOLLAR (gövdenin yanında) ---
    const kol = (x, dy) => {
      r(x - 1, 15 + dy, 3, 9, KONTUR);
      const kolBoy = uzunKol ? 6 : 3;
      r(x, 16 + dy, 1, kolBoy, T);
      r(x, 16 + dy + kolBoy, 1, 7 - kolBoy, S);
    };
    kol(2, solAdim ? 1 : sagAdim ? -1 : 0);
    kol(13, sagAdim ? 1 : solAdim ? -1 : 0);

    // --- GÖVDE ---
    r(3, 15, 10, 9, KONTUR);
    r(4, 16, 8, 7, T);
    r(5, 15, 6, 1, T); // omuz çizgisi yerine kumaş (sakal gibi durmasın)
    r(4, 22, 8, 1, t);
    if (on) {
      r(7, 15, 2, 1, s); // boyun
      if (g.ust.tip === "ceket") { r(7, 16, 2, 6, "#f4f4f4"); r(6, 16, 1, 6, t); r(9, 16, 1, 6, t); }
      else if (g.ust.tip === "elbise") { r(5, 16, 6, 1, t); }
      else r(6, 16, 4, 1, t); // yaka
    }

    // --- ALT (pantolon / şort / etek) ---
    const bacak = (x, kalk) => {
      const y = 25 - kalk;
      r(x - 1, y, 5, 6, KONTUR);
      if (altTip === "pantolon") { r(x, y, 3, 4, P); p(x + 2, y, pk); }
      else { r(x, y, 3, altTip === "sort" ? 1 : 0, P); r(x, y + (altTip === "sort" ? 1 : 0), 3, altTip === "sort" ? 3 : 4, S); }
      r(x, y + 4, 3, 1, B);
    };
    bacak(4, solAdim ? 1 : 0);
    bacak(9, sagAdim ? 1 : 0);
    r(3, 23, 10, 2, KONTUR);
    r(4, 23, 8, 2, P);
    r(7, 25, 2, 1, KONTUR);
    if (altTip === "etek") {
      r(2, 23, 12, 4, KONTUR);
      r(3, 23, 10, 3, P);
      r(3, 25, 10, 1, pk);
    }

    // --- SAÇ ---
    sacCiz(r, p, g, on ? "on" : "arka", H, h, hl);
  } else {
    // ========== YANDAN (sağa bakıyor) ==========
    if (g.sac.stil === "uzun") { r(2, 7, 6, 13, KONTUR); r(3, 7, 4, 12, h); }
    // Kafa
    r(5, 2, 7, 1, KONTUR); p(4, 3, KONTUR); p(12, 3, KONTUR);
    r(3, 4, 1, 9, KONTUR); r(13, 4, 1, 9, KONTUR);
    p(4, 13, KONTUR); p(12, 13, KONTUR); r(5, 14, 7, 1, KONTUR);
    r(5, 3, 7, 1, S); r(4, 4, 9, 9, S); r(5, 13, 7, 1, s);
    r(10, 9, 2, 2, GOZ); p(10, 9, "#ffffff");
    r(11, 11, 2, 1, "#f4a0b0");
    if (g.aksesuar === "gozluk") { r(9, 8, 4, 4, KONTUR); r(10, 9, 2, 2, "#bfe3ff"); p(11, 10, GOZ); r(5, 9, 4, 1, KONTUR); }

    // Bacaklar
    const ayak = (x, y, renk) => { r(x - 1, y - 1, 5, 7, KONTUR); r(x, y, 3, 4, renk); r(x, y + 4, 4, 1, B); };
    const bacakRengi = altTip === "pantolon" ? P : S;
    if (kare === 1) { ayak(4, 25, tonla(bacakRengi, 0.85)); ayak(9, 25, bacakRengi); }
    else { ayak(6, 25, bacakRengi); }
    // Gövde
    r(4, 15, 8, 10, KONTUR);
    r(5, 16, 6, 7, T);
    r(6, 15, 4, 1, T);
    r(5, 23, 6, 1, P);
    if (altTip === "etek") { r(3, 22, 10, 4, KONTUR); r(4, 22, 8, 3, P); }
    if (altTip === "sort" || altTip === "pantolon") r(5, 23, 6, 1, P);
    // Kol (öne arkaya sallanır)
    const kx = kare === 1 ? 8 : kare === 2 ? 6 : 7;
    r(kx - 1, 15, 4, 9, KONTUR);
    r(kx, 16, 2, uzunKol ? 6 : 3, t);
    r(kx, uzunKol ? 22 : 19, 2, uzunKol ? 1 : 4, S);

    sacCiz(r, p, g, "yan", H, h, hl);
  }
}

// Saç stilleri
function sacCiz(r, p, g, yon, H, h, hl) {
  const stil = g.sac.stil;
  if (yon === "on") {
    // Üst kısım (tüm stillerde ortak)
    r(4, 1, 8, 1, KONTUR); p(3, 2, KONTUR); p(12, 2, KONTUR);
    r(2, 3, 1, 6, KONTUR); r(13, 3, 1, 6, KONTUR);
    r(4, 2, 8, 1, H); r(3, 3, 10, 4, H);
    r(5, 3, 3, 1, hl);
    r(3, 7, 4, 1, H); r(10, 7, 3, 1, H); p(3, 8, H); p(12, 8, H);
    r(7, 7, 3, 1, h);
    if (stil === "uzun") { r(2, 8, 2, 11, H); r(12, 8, 2, 11, H); r(1, 8, 1, 12, KONTUR); r(14, 8, 1, 12, KONTUR); r(2, 19, 2, 1, KONTUR); r(12, 19, 2, 1, KONTUR); }
    if (stil === "topuz") { r(5, 0, 6, 1, KONTUR); r(6, -1, 4, 1, KONTUR); r(6, 0, 4, 1, H); p(7, 0, hl); }
  } else if (yon === "arka") {
    r(4, 1, 8, 1, KONTUR); p(3, 2, KONTUR); p(12, 2, KONTUR);
    r(2, 3, 1, 10, KONTUR); r(13, 3, 1, 10, KONTUR);
    r(4, 2, 8, 1, H); r(3, 3, 10, 10, H); r(4, 13, 8, 1, h);
    r(5, 3, 3, 1, hl); r(7, 6, 1, 6, h);
    if (stil === "uzun") { r(2, 13, 12, 7, KONTUR); r(3, 13, 10, 6, H); r(5, 14, 1, 5, h); r(10, 14, 1, 5, h); }
    if (stil === "topuz") { r(5, 0, 6, 1, KONTUR); r(6, -1, 4, 1, KONTUR); r(6, 0, 4, 2, H); }
  } else {
    r(5, 1, 7, 1, KONTUR); p(4, 2, KONTUR); p(12, 2, KONTUR); r(2, 3, 1, 9, KONTUR);
    r(5, 2, 7, 1, H); r(3, 3, 10, 4, H); r(3, 7, 5, 4, H); r(4, 11, 3, 1, h);
    r(10, 7, 3, 1, H); r(6, 3, 3, 1, hl);
    p(8, 8, h);
    if (stil === "uzun") { r(3, 11, 4, 8, H); r(2, 12, 1, 8, KONTUR); }
    if (stil === "topuz") { r(2, 0, 5, 1, KONTUR); r(2, 1, 4, 3, H); r(1, 1, 1, 3, KONTUR); }
  }
  if (g.aksesuar === "fiyonk") {
    const fx = yon === "yan" ? 3 : 10;
    if (yon !== "arka" || true) { r(fx, 1, 4, 3, KONTUR); r(fx + 1, 2, 1, 1, "#e83b5a"); r(fx + 3, 2, 1, 1, "#e83b5a"); p(fx + 2, 2, "#a0203a"); }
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
      ctx.save();
      ctx.translate(0, 1); // topuz için üstte 1 piksel yer
      kareCiz(ctx, gorunum, yon, kare);
      ctx.restore();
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
  ctx.save();
  ctx.translate(0, 1);
  kareCiz(ctx, gorunum, yon, 0);
  ctx.restore();
}

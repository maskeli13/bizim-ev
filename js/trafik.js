// ============================================================
//  TRAFİK 🚗🚆 — şehirde yolda giden arabalar ve tren
//  Arabalar şeritlerinde gider, önünde biri (sen, sevgilin ya da
//  başka araba) varsa durur ve korna çalar. Tren güneydeki raylardan
//  ara ara geçer. Sadece görsel: kayıt ya da ağ yok.
// ============================================================
import { ARABALAR } from "./arabalar.js";
import { efekt } from "./ses.js";

const RENKLER = Object.keys(ARABALAR);
const HIZ = 0.055; // px/ms
const TREN_ARALIK = 75000;

export function trafikKur(sahne) {
  const d = sahne.def;
  if (d.ad !== "sehir" || !d.trafik) return;
  const { yatay, dikey, sinir, ray } = d.trafik;
  const arabalar = [];
  const ekle = (yon, sabit, bas, son, adet) => {
    for (let i = 0; i < adet; i++) {
      const doku = RENKLER[(arabalar.length * 3 + 1) % RENKLER.length];
      const gorunus = yon === "on" ? `${doku}_on` : yon === "arka" ? `${doku}_arka` : doku;
      const sp = sahne.add.image(0, 0, sahne.textures.exists(gorunus) ? gorunus : doku).setOrigin(0.5, 1).setFlipX(yon === "sag");
      const t = bas + ((son - bas) * (i + Math.random() * 0.5)) / adet;
      arabalar.push({ sp, yon, sabit, bas, son, t, hiz: HIZ * (0.85 + Math.random() * 0.3), bekle: 0, korna: 0 });
    }
  };
  for (const r of yatay) {
    ekle("sol", r * 16 + 14, 0, sinir * 16, 3);
    ekle("sag", (r + 1) * 16 + 14, 0, sinir * 16, 3);
  }
  for (const [v, r0, n] of dikey) {
    ekle("on", v * 16 + 8, r0 * 16, (r0 + n) * 16, 2);
    ekle("arka", (v + 1) * 16 + 8, r0 * 16, (r0 + n) * 16, 2);
  }
  const konum = (a) => (a.yon === "sol" || a.yon === "sag" ? [a.t, a.sabit] : [a.sabit, a.t + 20]);
  const ileri = (a) => (a.yon === "sag" || a.yon === "on" ? 1 : -1);
  const yaya = () => [sahne.ben, sahne.partner?.sprite?.visible ? sahne.partner : null, ...(sahne.npcler || [])].filter(Boolean);

  // Tren
  let tren = null, trenSayac = 12000;
  const trenKur = () => {
    const y = (ray + 2) * 16 - 2;
    const parcalar = [sahne.add.image(0, y, "lokomotif"), ...[0, 1, 2].map(() => sahne.add.image(0, y, "vagon"))].map((p) => p.setOrigin(0, 1).setDepth(y));
    tren = { x: sinir * 16 + 20, parcalar };
    efekt("korna");
  };

  const guncelle = (_, dtHam) => {
    const dt = Math.min(dtHam, 50);
    for (const a of arabalar) {
      const [x, y] = konum(a), f = ileri(a);
      // önü dolu mu? (yaya ya da aynı şeritte araba)
      let dur = false;
      for (const k of yaya()) {
        const dx = (k.x - x) * (a.yon === "sol" || a.yon === "sag" ? f : 0), dy = (k.y - y) * (a.yon === "on" || a.yon === "arka" ? f : 0);
        if (a.yon === "sol" || a.yon === "sag" ? dx > 0 && dx < 40 && Math.abs(k.y - (y - 6)) < 14 : dy > -10 && dy < 40 && Math.abs(k.x - x) < 14) { dur = true; if (k === sahne.ben && a.korna <= 0) { a.korna = 4000; if (Math.hypot(sahne.ben.x - x, sahne.ben.y - y) < 120) efekt("korna"); } break; }
      }
      if (!dur) for (const b of arabalar) if (b !== a && b.yon === a.yon && b.sabit === a.sabit && (b.t - a.t) * f > 0 && (b.t - a.t) * f < 34) { dur = true; break; }
      a.korna -= dt;
      if (!dur) {
        a.t += f * a.hiz * dt;
        if (a.t > a.son + 30) a.t = a.bas - 30; else if (a.t < a.bas - 30) a.t = a.son + 30;
      }
      const [nx, ny] = konum(a);
      a.sp.setPosition(Math.round(nx), Math.round(ny)).setDepth(ny);
    }
    // tren
    trenSayac -= dt;
    if (!tren && trenSayac <= 0) trenKur();
    if (tren) {
      tren.x -= 0.12 * dt;
      let x = tren.x;
      for (const p of tren.parcalar) { p.x = Math.round(x); x += p.width + 2; }
      if (x < -20) { tren.parcalar.forEach((p) => p.destroy()); tren = null; trenSayac = TREN_ARALIK; }
    }
  };
  sahne.events.on("update", guncelle);
  sahne.events.once("shutdown", () => sahne.events.off("update", guncelle));
}

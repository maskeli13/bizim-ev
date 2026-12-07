// ============================================================
//  GÜNDÜZ / GECE — Oyundaki ışık gerçek saate göre değişir
//
//  Sabah aydınlık, akşamüstü turuncu, gece lacivert.
//  Gece sokak lambaları yanar, ev içinde loş bir ışık olur.
//  Test için adrese ?saat=22 eklersen saati elle seçebilirsin.
// ============================================================
const SAAT_PARAM = new URLSearchParams(location.search).get("saat");

export function simdikiSaat() {
  if (SAAT_PARAM !== null && !isNaN(+SAAT_PARAM)) return +SAAT_PARAM;
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}

// Saat → örtü rengi ve koyuluğu; lambalar yansın mı
const NOKTALAR = [
  // [saat, renk, dış alfa]
  [0, 0x14163a, 0.5],
  [5, 0x14163a, 0.48],
  [6.5, 0xff9a6a, 0.16],
  [8, 0xffffff, 0],
  [17, 0xffffff, 0],
  [18.5, 0xff8a40, 0.18],
  [19.5, 0x8a3a7a, 0.28],
  [21, 0x14163a, 0.45],
  [24, 0x14163a, 0.5],
];

function karistir(a, b, t) {
  const r = ((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t;
  const g = ((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t;
  const bl = (a & 255) * (1 - t) + (b & 255) * t;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
}

export function isikDurumu(saat = simdikiSaat()) {
  saat = ((saat % 24) + 24) % 24;
  let i = 0;
  while (i < NOKTALAR.length - 2 && saat >= NOKTALAR[i + 1][0]) i++;
  const [s0, r0, a0] = NOKTALAR[i], [s1, r1, a1] = NOKTALAR[i + 1];
  const t = (saat - s0) / (s1 - s0 || 1);
  // beyaz (gündüz) ile karışırken rengi ötekinden al ki solgunlaşmasın
  const renk = a0 === 0 ? r1 : a1 === 0 ? r0 : karistir(r0, r1, t);
  return { renk, alfa: a0 + (a1 - a0) * t, lambalar: saat >= 18.75 || saat < 6.25, gece: saat >= 21 || saat < 5.5 };
}

// Lamba halesi dokusu (yumuşak sarı daire)
function haleDokusu(sahne) {
  if (sahne.textures.exists("isikHalesi")) return;
  const boy = 96;
  const doku = sahne.textures.createCanvas("isikHalesi", boy, boy);
  const ctx = doku.context;
  const g = ctx.createRadialGradient(boy / 2, boy / 2, 0, boy / 2, boy / 2, boy / 2);
  g.addColorStop(0, "rgba(255,230,150,0.75)");
  g.addColorStop(0.35, "rgba(255,210,120,0.3)");
  g.addColorStop(1, "rgba(255,200,100,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, boy, boy);
  doku.refresh();
}

export function gunIsigiKur(sahne) {
  haleDokusu(sahne);
  const dis = sahne.def.ad === "sehir";
  const w = sahne.G * 16, h = sahne.Y * 16;
  const ortu = sahne.add.rectangle(-64, -64, w + 128, h + 128, 0x000000, 0).setOrigin(0).setDepth(4000);
  // Sokak lambaları: lambanın başında yanan hale
  const haleler = [];
  if (dis) {
    const lamba = sahne.textures.exists("sokakLambasi") ? sahne.textures.get("sokakLambasi").getSourceImage() : null;
    for (const s of sahne.def.susler || []) {
      if (s.doku !== "sokakLambasi") continue;
      const ust = s.y - (lamba?.height || 40) + 6;
      haleler.push(sahne.add.image(s.x, ust, "isikHalesi").setDepth(4001).setBlendMode(Phaser.BlendModes.ADD).setScale(1.1));
      // yere düşen ışık
      haleler.push(sahne.add.image(s.x, s.y - 2, "isikHalesi").setDepth(4001).setBlendMode(Phaser.BlendModes.ADD).setScale(1.4, 0.6).setAlpha(0.5));
    }
  }
  // İçeride pencereler: gece dışarısı lacivert görünsün
  const pencereDokulari = new Set((sahne.def.susler || []).filter((s) => s.pencere || s.doku === "pencere").map((s) => s.doku));
  const pencereler = dis ? [] : sahne.children.list.filter((o) => pencereDokulari.has(o.texture?.key));
  const uygula = () => {
    const d = isikDurumu();
    for (const p of pencereler) d.gece ? p.setTint(0x4a4a9a) : d.lambalar ? p.setTint(0xffb08a) : p.clearTint();
    // içeride ışıklar açık: karanlık çok daha hafif ve sıcak
    const alfa = dis ? d.alfa : d.gece ? 0.14 : d.alfa * 0.35;
    const renk = dis ? d.renk : d.gece ? 0x2a2a5a : d.renk;
    ortu.setFillStyle(renk, alfa);
    for (const hale of haleler) hale.setVisible(d.lambalar);
    sahne.gunIsigi = d;
  };
  uygula();
  // Lambalar hafifçe titreşsin
  if (haleler.length) sahne.tweens.add({ targets: haleler.filter((_, i) => i % 2 === 0), alpha: 0.85, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  sahne.time.addEvent({ delay: 30000, loop: true, callback: uygula });
}

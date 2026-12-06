// ============================================================
//  DOĞA — Şehirde kuşlar ve kelebekler
//  - Kuşlar çimende sekip yem toplar; yanlarına gidince uçar kaçarlar,
//    bir süre sonra başka bir yere konarlar.
//  - Kelebekler gündüz çiçeklerin etrafında uçuşur (kışın, yağmurda ve
//    gece yoklar). Kuşlar gece uyur, yağmurda saklanır.
// ============================================================
import { isikDurumu } from "./gunIsigi.js";
import { havaDurumu } from "./hava.js";
import { mevsim } from "./mevsim.js";

const KARE = 16;
const KUS_SURU = 5, KELEBEK_SAYI = 10;
const KACMA_MESAFE = 34;

function dokular(sahne) {
  const T = sahne.textures;
  if (!T.exists("kelebekDoku")) {
    // 2 kare: kanatlar açık / kapalı (beyaz çizilir, tint ile boyanır)
    const d = T.createCanvas("kelebekDoku", 14, 6);
    const c = d.context;
    const p = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
    // açık
    p(0, 0, 3, 3, "#fff"); p(4, 0, 3, 3, "#fff"); p(1, 3, 2, 2, "#ddd"); p(4, 3, 2, 2, "#ddd");
    p(3, 1, 1, 4, "#2a2030"); p(1, 1, 1, 1, "#2a2030"); p(5, 1, 1, 1, "#2a2030");
    // kapalı (yan görünüş)
    p(9, 0, 2, 3, "#fff"); p(10, 3, 1, 2, "#ddd"); p(11, 1, 1, 4, "#2a2030");
    d.add(0, 0, 0, 0, 7, 6); d.add(1, 0, 7, 0, 7, 6);
    d.refresh();
  }
  if (!T.exists("kusDoku")) {
    // 4 kare (8x7): duruş, gagalama, uçuş kanat yukarı, uçuş kanat aşağı
    const d = T.createCanvas("kusDoku", 32, 7);
    const c = d.context;
    const p = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
    const govde = "#8a5a3a", acik = "#c89a6a", koyu = "#4a3020", gaga = "#f0a030";
    // 0 duruş
    p(1, 2, 3, 3, govde); p(2, 4, 4, 1, acik); p(4, 3, 2, 1, govde); p(1, 1, 2, 2, govde);
    p(0, 2, 1, 1, gaga); p(1, 2, 1, 1, koyu); p(5, 2, 2, 1, koyu); p(3, 5, 1, 2, gaga);
    // 1 gagalama (baş aşağıda)
    const o = 8;
    p(o + 2, 2, 3, 3, govde); p(o + 2, 4, 4, 1, acik); p(o + 5, 2, 2, 1, koyu);
    p(o + 1, 4, 2, 2, govde); p(o + 0, 6, 1, 1, gaga); p(o + 1, 4, 1, 1, koyu); p(o + 4, 5, 1, 2, gaga);
    // 2 uçuş kanat yukarı
    const u = 16;
    p(u + 2, 3, 4, 2, govde); p(u + 1, 3, 1, 1, govde); p(u + 0, 3, 1, 1, gaga); p(u + 6, 3, 2, 1, koyu);
    p(u + 3, 0, 2, 3, koyu);
    // 3 uçuş kanat aşağı
    const a = 24;
    p(a + 2, 2, 4, 2, govde); p(a + 1, 2, 1, 1, govde); p(a + 0, 2, 1, 1, gaga); p(a + 6, 2, 2, 1, koyu);
    p(a + 3, 4, 2, 3, koyu);
    for (let i = 0; i < 4; i++) d.add(i, 0, i * 8, 0, 8, 7);
    d.refresh();
  }
}

// Haritada kuş/kelebek konabilecek çimen kareleri
function cimKareleri(sahne) {
  const plan = sahne.def.plan, kareler = [];
  for (let r = 2; r < sahne.Y - 2; r++)
    for (let s = 2; s < sahne.G - 2; s++)
      if (plan[r][s] === "g" && sahne.yurunebilir(s, r)) kareler.push([s, r]);
  return kareler;
}

const rastgele = (dizi) => dizi[Math.floor(Math.random() * dizi.length)];

export function dogaKur(sahne) {
  if (sahne.def.ad !== "sehir") return;
  dokular(sahne);
  const cim = cimKareleri(sahne);
  if (!cim.length) return;
  const m = mevsim();

  // ---------- KUŞLAR ----------
  const kuslar = [];
  const suruKondur = (suru, ekranDisi) => {
    const cam = sahne.cameras.main.worldView;
    let kare = rastgele(cim);
    for (let i = 0; i < 20 && ekranDisi; i++) {
      const [x, y] = [kare[0] * KARE + 8, kare[1] * KARE + 8];
      if (!cam.contains(x, y)) break;
      kare = rastgele(cim);
    }
    const [mx, my] = [kare[0] * KARE + 8, kare[1] * KARE + 10];
    for (const k of suru) {
      k.x = mx + Phaser.Math.Between(-14, 14);
      k.y = my + Phaser.Math.Between(-8, 8);
      k.durum = "yer"; k.sayac = Math.random() * 1500; k.yukseklik = 0;
      k.sprite.setAlpha(1).setVisible(true).setFrame(0);
    }
  };
  for (let g = 0; g < KUS_SURU; g++) {
    const suru = [];
    const adet = Phaser.Math.Between(2, 4);
    for (let i = 0; i < adet; i++) {
      const sprite = sahne.add.sprite(0, 0, "kusDoku", 0).setOrigin(0.5, 1);
      const golge = sahne.add.ellipse(0, 0, 5, 2, 0x000000, 0.2);
      if (Math.random() < 0.4) sprite.setTint(Phaser.Utils.Array.GetRandom([0xb0b0b8, 0xe8d8c0, 0x9090a0]));
      suru.push({ sprite, golge, suru, x: 0, y: 0, vx: 0, vy: 0, yukseklik: 0, durum: "yer", sayac: 0 });
    }
    suruKondur(suru, false);
    kuslar.push(...suru);
  }

  // ---------- KELEBEKLER ----------
  const cicekler = (sahne.def.susler || []).filter((s) => /cicek|lale|gul/i.test(s.doku)).map((s) => [s.x ?? s.kare?.[0] * KARE + 8, s.y ?? s.kare?.[1] * KARE + 8]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  const RENKLER = [0xffffff, 0xffe066, 0xff9ec8, 0x8fd0ff, 0xffa040, 0xc8a0ff];
  const kelebekler = [];
  for (let i = 0; i < KELEBEK_SAYI; i++) {
    const sprite = sahne.add.sprite(0, 0, "kelebekDoku", 0).setTint(rastgele(RENKLER));
    const ev = cicekler.length && Math.random() < 0.7 ? rastgele(cicekler) : (([s, r]) => [s * KARE + 8, r * KARE + 8])(rastgele(cim));
    kelebekler.push({ sprite, evX: ev[0], evY: ev[1], x: ev[0], y: ev[1], hx: ev[0], hy: ev[1], faz: Math.random() * 10, hiz: 14 + Math.random() * 10 });
  }

  const gorunurluk = () => {
    const isik = isikDurumu(), hava = havaDurumu();
    const kusVar = !isik.gece && hava !== "yagmur";
    const kelebekVar = !isik.lambalar && hava === "acik" && m !== "kis";
    for (const k of kuslar) { k.sprite.setVisible(kusVar && k.durum !== "gitti"); k.golge.setVisible(kusVar && k.durum === "yer"); }
    for (const k of kelebekler) k.sprite.setVisible(kelebekVar);
    return { kusVar, kelebekVar };
  };
  let acik = gorunurluk();
  let kontrol = 30000;

  const guncelle = (_, dt) => {
    if (!sahne.ben || sahne.gecisYapiliyor) return;
    dt = Math.min(dt, 100);
    kontrol -= dt;
    if (kontrol <= 0) { kontrol = 30000; acik = gorunurluk(); }
    const t = sahne.time.now;
    const kisiler = [sahne.ben, sahne.partner?.sprite?.visible ? sahne.partner : null, ...(sahne.npcler || [])].filter(Boolean);

    if (acik.kusVar) for (const k of kuslar) {
      if (k.durum === "yer") {
        // yakınına biri gelirse bütün sürü uçar
        const yakin = kisiler.some((p) => Math.hypot(p.x - k.x, p.y - k.y) < (p === sahne.ben && p.kosuyor ? KACMA_MESAFE * 1.6 : KACMA_MESAFE));
        if (yakin) {
          for (const b of k.suru) if (b.durum === "yer") {
            const kacan = kisiler.reduce((a, p) => (Math.hypot(p.x - b.x, p.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? p : a));
            const aci = Math.atan2(b.y - kacan.y, b.x - kacan.x) + (Math.random() - 0.5) * 0.8;
            b.vx = Math.cos(aci) * (60 + Math.random() * 30);
            b.vy = Math.sin(aci) * 30 - 10;
            b.durum = "uc"; b.sayac = 2200; b.golge.setVisible(false);
            b.sprite.setFlipX(b.vx > 0);
          }
          continue;
        }
        // sek, gagala
        k.sayac -= dt;
        if (k.sayac <= 0) {
          k.sayac = 500 + Math.random() * 1600;
          if (Math.random() < 0.5) {
            const dx = Phaser.Math.Between(-5, 5), dy = Phaser.Math.Between(-3, 3);
            const ns = Math.floor((k.x + dx) / KARE), nr = Math.floor((k.y + dy) / KARE);
            if (sahne.def.plan[nr]?.[ns] === "g") { k.x += dx; k.y += dy; k.sprite.setFlipX(dx > 0); k.zipla = t; }
            k.sprite.setFrame(0);
          } else k.sprite.setFrame(1);
        }
        const hop = k.zipla && t - k.zipla < 180 ? Math.sin(((t - k.zipla) / 180) * Math.PI) * 2 : 0;
        k.sprite.setPosition(Math.round(k.x), Math.round(k.y - hop)).setDepth(k.y);
        k.golge.setPosition(Math.round(k.x), Math.round(k.y)).setDepth(k.y - 0.5);
      } else if (k.durum === "uc") {
        k.x += (k.vx * dt) / 1000;
        k.y += (k.vy * dt) / 1000;
        k.yukseklik += (40 * dt) / 1000;
        k.sayac -= dt;
        k.sprite.setFrame(Math.floor(t / 90) % 2 ? 2 : 3);
        k.sprite.setPosition(Math.round(k.x), Math.round(k.y - k.yukseklik)).setDepth(4400);
        k.sprite.setAlpha(Math.min(1, k.sayac / 600));
        if (k.sayac <= 0) { k.durum = "gitti"; k.sprite.setVisible(false); k.sayac = 8000 + Math.random() * 9000; }
      } else if (k.durum === "gitti") {
        k.sayac -= dt;
        // sürünün hepsi gittiyse ve süre dolduysa başka yere kon
        if (k.sayac <= 0 && k.suru.every((b) => b.durum === "gitti" && b.sayac <= 0)) {
          suruKondur(k.suru, true);
          for (const b of k.suru) { b.golge.setVisible(true); }
        }
      }
    }

    if (acik.kelebekVar) for (const k of kelebekler) {
      // evinin etrafında rastgele hedeflere süzül
      const dx = k.hx - k.x, dy = k.hy - k.y, d = Math.hypot(dx, dy);
      if (d < 3) { k.hx = k.evX + Phaser.Math.Between(-40, 40); k.hy = k.evY + Phaser.Math.Between(-28, 28); }
      else { k.x += (dx / d) * k.hiz * dt / 1000; k.y += (dy / d) * k.hiz * dt / 1000; }
      k.faz += dt / 1000;
      const yy = k.y - 12 + Math.sin(k.faz * 5) * 3;
      k.sprite.setFrame(Math.floor(t / 110 + k.faz) % 2).setFlipX(dx > 0);
      k.sprite.setPosition(Math.round(k.x + Math.sin(k.faz * 2.3) * 2), Math.round(yy)).setDepth(k.y + 30);
    }
  };
  sahne.events.on("update", guncelle);
  sahne.events.once("shutdown", () => sahne.events.off("update", guncelle));
}

// ============================================================
//  BAHÇEMİZ 🌱 — Evin yanındaki tarlada sebze meyve yetiştirin
//
//  Boş toprağa dokun → tohum ek. Bitkiler GERÇEK zamanla büyür,
//  ama sadece sulandıktan sonraki 6 saat boyunca: arada uğrayıp
//  sulamayı unutmayın 💧 Olgunlaşınca topla: buzdolabına koy ya da sat.
//  Bahçe ikinizin ortak bahçesi (Firebase'de ortak/bahce).
// ============================================================
import { Durum, paraEkle, durumKaydet, ihtiyacEkle } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";
import { gorevIlerle } from "./gorevler.js";
import { mevsimBilgi, mevsim } from "./mevsim.js";

const DK = 60 * 1000;
export const SU_SURESI = 6 * 60 * DK; // sulandıktan sonra bu kadar büyür

// sure: toplam büyüme süresi (sulu geçen zaman), h: kare yüksekliği
export const BITKILER = {
  cilek: { ad: "Çilek 🍓", sure: 20 * DK, tohum: 15, yiyecek: 2, satis: 45, h: 16 },
  havuc: { ad: "Havuç 🥕", sure: 40 * DK, tohum: 20, yiyecek: 3, satis: 70, h: 16 },
  domates: { ad: "Domates 🍅", sure: 60 * DK, tohum: 25, yiyecek: 3, satis: 95, h: 32 },
  misir: { ad: "Mısır 🌽", sure: 90 * DK, tohum: 30, yiyecek: 4, satis: 130, h: 32 },
  karpuz: { ad: "Karpuz 🍉", sure: 150 * DK, tohum: 40, yiyecek: 5, satis: 190, h: 32 },
  balkabagi: { ad: "Balkabağı 🎃", sure: 180 * DK, tohum: 45, yiyecek: 6, satis: 230, h: 32 },
};

// Şehirde bahçenin yeri (sehir.js ile aynı): sol üst kare ve boyut
export const BAHCE = { sol: 19, ust: 18, w: 5, h: 2 };

export function bahceYukle(sahne) {
  sahne.load.image("bahceTarla", "varliklar/limezu/bahceTarla.png");
  sahne.load.image("islakToprak", "varliklar/limezu/islakToprak.png");
  for (const [id, b] of Object.entries(BITKILER)) sahne.load.spritesheet(`ekin_${id}`, `varliklar/limezu/ekin_${id}.png`, { frameWidth: 16, frameHeight: b.h });
}

const parseller = () => (OrtakDurum.veri.bahce ||= {});
const anahtar = (s, r) => `${s},${r}`;
export const bahcedeMi = (s, r) => s >= BAHCE.sol && s < BAHCE.sol + BAHCE.w && r >= BAHCE.ust && r < BAHCE.ust + BAHCE.h;

// Şu ana kadar ne kadar büyüdü (0..1); sadece sulu geçen zaman sayılır
export function buyume(p, simdi = Date.now()) {
  const b = BITKILER[p.bitki];
  if (!b) return 0;
  const sulu = Math.max(0, Math.min(simdi, p.sonSulama + SU_SURESI) - p.guncelleme) * mevsimBilgi().buyume;
  return Math.min(1, (p.ilerleme + sulu) / b.sure);
}
const isliMi = (p, simdi = Date.now()) => simdi - p.sonSulama < SU_SURESI;

function kareSec(oran) {
  if (oran >= 1) return 5;
  return Math.min(4, Math.floor(oran * 5));
}

// ---------- Sahnede çizim ----------
export function bahceOlustur(sahne) {
  sahne.bahce = null;
  if (sahne.def.ad !== "sehir") return;
  const x0 = BAHCE.sol * 16, y0 = BAHCE.ust * 16;
  const tarla = sahne.add.image(x0, y0, "bahceTarla").setOrigin(0).setDepth(1);
  const ton = { kis: 0xe4ecf8, sonbahar: 0xf8e0a0 }[mevsim()];
  if (ton) tarla.setTint(ton);
  const tabela = sahne.textures.exists("tabelaBahce") ? sahne.add.image(x0 + 40, y0 - 6, "tabelaBahce").setDepth(y0) : null;
  const kareler = {};
  for (let r = BAHCE.ust; r < BAHCE.ust + BAHCE.h; r++) {
    for (let s = BAHCE.sol; s < BAHCE.sol + BAHCE.w; s++) {
      const islak = sahne.add.image(s * 16, r * 16, "islakToprak").setOrigin(0).setDepth(2).setAlpha(0.85).setVisible(false);
      const bitki = sahne.add.sprite(s * 16 + 8, r * 16 + 15, "ekin_cilek", 0).setOrigin(0.5, 1).setDepth(r * 16 + 15).setVisible(false);
      const parilti = sahne.add.text(s * 16 + 12, r * 16 - 2, "✨", { fontSize: "8px" }).setOrigin(0.5).setDepth(r * 16 + 16).setVisible(false);
      kareler[anahtar(s, r)] = { islak, bitki, parilti };
    }
  }
  sahne.bahce = { kareler, tabela, sayac: 0 };
  bahceYenile(sahne);
}

export function bahceYenile(sahne) {
  if (!sahne?.bahce) return;
  const simdi = Date.now();
  for (const [k, g] of Object.entries(sahne.bahce.kareler)) {
    const p = parseller()[k];
    if (!p || !BITKILER[p.bitki]) { g.bitki.setVisible(false); g.islak.setVisible(false); g.parilti.setVisible(false); continue; }
    const oran = buyume(p, simdi);
    g.bitki.setTexture(`ekin_${p.bitki}`, kareSec(oran)).setVisible(true);
    g.islak.setVisible(isliMi(p, simdi));
    g.parilti.setVisible(oran >= 1);
  }
}

export function bahceGuncelle(sahne, dt) {
  const b = sahne.bahce;
  if (!b) return;
  b.sayac += dt;
  if (b.sayac > 4000) { b.sayac = 0; bahceYenile(sahne); }
  // olgun bitkilerin parıltısı yanıp söner
  const yan = Math.floor(sahne.time.now / 500) % 2 === 0;
  for (const g of Object.values(b.kareler)) if (g.parilti.visible) g.parilti.setAlpha(yan ? 1 : 0.4);
}

// ---------- Dokunma ----------
export function bahceDokunuldu(sahne, x, y) {
  if (!sahne.bahce) return false;
  const s = Math.floor(x / 16), r = Math.floor(y / 16);
  if (!bahcedeMi(s, r)) return false;
  efekt("tik");
  // Parselin hemen altına (ya da üstüne) yürü, sonra menüyü aç
  const hedefler = [[s, BAHCE.ust + BAHCE.h], [s, r], [s, BAHCE.ust - 1]];
  for (const h of hedefler) if (sahne.yurunebilir(...h) && sahne.ben.yuru(h, () => parselMenusu(sahne, s, r))) return true;
  parselMenusu(sahne, s, r);
  return true;
}

function kaydet(sahne) {
  ortakKaydet();
  durumKaydet();
  Ag.kayitGonder(Durum.kayit);
  bahceYenile(sahne);
}

function sureYazi(ms) {
  const dk = Math.ceil(ms / DK);
  return dk >= 60 ? `${Math.floor(dk / 60)} sa ${dk % 60 ? (dk % 60) + " dk" : ""}`.trim() : `${dk} dk`;
}

export function parselMenusu(sahne, s, r) {
  const k = anahtar(s, r);
  const p = parseller()[k];
  const simdi = Date.now();
  if (!p) {
    return UI.menuAc(`Boş toprak 🌱 Ne ekelim? (ekince sulanır) · ${mevsimBilgi().ikon} ${mevsimBilgi().ad}: bitkiler ${mevsimBilgi().buyume > 1 ? "daha hızlı" : mevsimBilgi().buyume < 1 ? "daha yavaş" : "normal"} büyür`, Object.entries(BITKILER).map(([id, b]) => ({
      yazi: `${b.ad} — ${b.tohum} ₺ · ${sureYazi(b.sure)}`,
      fn: () => {
        if (Durum.kayit.para < b.tohum) { efekt("hata"); return UI.bildirim(`Paran yetmiyor 💸 (${b.tohum} ₺ lazım)`); }
        paraEkle(-b.tohum);
        parseller()[k] = { bitki: id, ilerleme: 0, guncelleme: simdi, sonSulama: simdi, eken: Durum.benimId };
        kaydet(sahne);
        efekt("su");
        sahne.ben.ikonGoster("yildiz");
        UI.bildirim(`${b.ad.split(" ")[0]} ekildi ve sulandı 💧 ${sureYazi(b.sure)} sonra toplanır (sulamayı unutma!)`);
      },
    })));
  }
  const b = BITKILER[p.bitki];
  const oran = buyume(p, simdi);
  if (oran >= 1) {
    const olgunlar = Object.keys(parseller()).filter((x) => buyume(parseller()[x], simdi) >= 1);
    return UI.menuAc(`${b.ad} olgunlaştı! 🧺`, [
      { yazi: `Sepete koy 🧺 (sonra markette satarsın)`, fn: () => hasat(sahne, k, "sepet") },
      ...(olgunlar.length > 1 ? [{ yazi: `Olgun olanların hepsini topla (${olgunlar.length}) 🧺`, fn: () => olgunlar.forEach((x, i) => hasat(sahne, x, "sepet", i > 0)) }] : []),
      { yazi: `Buzdolabına koy (+${b.yiyecek} öğün) 🧊`, fn: () => hasat(sahne, k, "yiyecek") },
      { yazi: `Hemen sat (+${satisFiyati(p.bitki)} ₺) 💰`, fn: () => hasat(sahne, k, "sat") },
    ]);
  }
  const kalan = (1 - oran) * b.sure;
  const islak = isliMi(p, simdi);
  const durum = islak ? `💧 sulu (${sureYazi(p.sonSulama + SU_SURESI - simdi)} daha)` : "🥀 susuz, büyümüyor!";
  UI.menuAc(`${b.ad} · %${Math.floor(oran * 100)} · ${durum} · ${islak ? "~" + sureYazi(kalan) + " kaldı" : ""}`, [
    { yazi: "Sula 💧", fn: () => sula(sahne, [k]) },
    ...(Object.keys(parseller()).length > 1 ? [{ yazi: "Bütün bahçeyi sula 🚿", fn: () => sula(sahne, Object.keys(parseller())) }] : []),
    { yazi: "Sök 🗑️", fn: () => { delete parseller()[k]; kaydet(sahne); efekt("pop"); UI.bildirim("Toprak boşaldı"); } },
  ]);
}

function sula(sahne, anahtarlar) {
  const simdi = Date.now();
  let n = 0;
  for (const k of anahtarlar) {
    const p = parseller()[k];
    if (!p || buyume(p, simdi) >= 1) continue;
    p.ilerleme = buyume(p, simdi) * BITKILER[p.bitki].sure;
    p.guncelleme = simdi;
    p.sonSulama = simdi;
    n++;
  }
  if (!n) return;
  gorevIlerle("sula");
  kaydet(sahne);
  efekt("su");
  ihtiyacEkle({ mutluluk: 2 });
  UI.bildirim(n > 1 ? `${n} bitki sulandı 💧 6 saat boyunca büyüyecekler` : "Sulandı 💧 6 saat boyunca büyüyecek");
}

function hasat(sahne, k, ne, sessiz = false) {
  const p = parseller()[k];
  if (!p || buyume(p) < 1) return;
  const b = BITKILER[p.bitki];
  delete parseller()[k];
  if (ne === "yiyecek") {
    OrtakDurum.veri.esyalar.yiyecek = (OrtakDurum.veri.esyalar.yiyecek || 0) + b.yiyecek;
    UI.bildirim(`${b.ad} buzdolabına kondu 🧊 (${OrtakDurum.veri.esyalar.yiyecek} öğün)`);
  } else if (ne === "sepet") {
    const sepet = (OrtakDurum.veri.sepet ||= {});
    sepet[p.bitki] = (sepet[p.bitki] || 0) + 1;
    const toplam = Object.values(sepet).reduce((a, x) => a + x, 0);
    if (!sessiz) UI.bildirim(`${b.ad} sepete kondu 🧺 (sepette ${toplam} ürün) Markette satabilirsin`);
    else UI.bildirim(`Hepsi toplandı 🧺 Sepette ${toplam} ürün var, markette satabilirsin`);
  } else {
    paraEkle(satisFiyati(p.bitki));
    UI.bildirim(`${b.ad} satıldı +${satisFiyati(p.bitki)} ₺ 💰`);
  }
  ihtiyacEkle({ mutluluk: 8 });
  aniKaydet("hasat", b.ad);
  kaydet(sahne);
  efekt(ne === "sat" ? "para" : "pop");
  sahne.ben.ikonGoster(ne === "sat" ? "para" : "yemek");
}


// ---------- Satış (market) ----------
// Mevsimine göre fiyat: kışın taze ürün az, daha pahalı; yazın bol, biraz ucuz
const FIYAT_CARPANI = { ilkbahar: 1, yaz: 0.9, sonbahar: 1.1, kis: 1.3 };
export const satisFiyati = (id) => Math.round(BITKILER[id].satis * FIYAT_CARPANI[mevsim()]);

export function urunSatisMenusu(sahne) {
  const sepet = (OrtakDurum.veri.sepet ||= {});
  const urunler = Object.entries(sepet).filter(([id, n]) => n > 0 && BITKILER[id]);
  if (!urunler.length) return UI.menuAc("🧺 Sepetin boş. Bahçede olgunlaşan ürünleri \"Sepete koy\" deyip buraya getir", []);
  const toplam = urunler.reduce((a, [id, n]) => a + satisFiyati(id) * n, 0);
  const sat = (liste) => {
    let kazanc = 0;
    for (const [id, n] of liste) { kazanc += satisFiyati(id) * n; sepet[id] -= n; }
    paraEkle(kazanc);
    kaydet(sahne);
    efekt("para");
    sahne.ben.ikonGoster("para");
    UI.bildirim(`Satıldı! +${kazanc} ₺ 💰`);
  };
  const m = mevsimBilgi(), c = FIYAT_CARPANI[mevsim()];
  UI.menuAc(`🧺 Bahçe ürünlerini sat · ${m.ikon} ${m.ad} fiyatları${c !== 1 ? ` (%${Math.round((c - 1) * 100) > 0 ? "+" : ""}${Math.round((c - 1) * 100)})` : ""}`, [
    { yazi: `Hepsini sat — ${toplam} ₺ 💰`, fn: () => sat(urunler) },
    ...urunler.map(([id, n]) => ({ yazi: `${BITKILER[id].ad} ×${n} — tanesi ${satisFiyati(id)} ₺`, fn: () => sat([[id, 1]]) })),
    { yazi: "Hepsini buzdolabına koy 🧊", fn: () => {
      let o = 0;
      for (const [id, n] of urunler) { o += BITKILER[id].yiyecek * n; sepet[id] = 0; }
      OrtakDurum.veri.esyalar.yiyecek = (OrtakDurum.veri.esyalar.yiyecek || 0) + o;
      kaydet(sahne); efekt("pop");
      UI.bildirim(`Buzdolabına +${o} öğün 🧊`);
    } },
  ]);
}

// ============================================================
//  BAHÇE VE TARLALAR 🌱
//
//  - Evin yanında hazır bir bahçe var; şehrin kuzeyinde parayla
//    alınabilen 3 tarla daha var (tabelasına dokun → satın al).
//  - Aletler önce satın alınır (Çiftçi Necla'nın tezgahı):
//      ⛏️ Kürek: yeni tarlada toprağı kazmak için
//      💧 Sulama kabı: ekinleri sulamak için
//  - Tohumlar çantaya girer (🎒); kazılmış toprağa dokun → ek.
//  - Bitkiler GERÇEK zamanla büyür, ama sadece sulandıktan sonraki
//    6 saat boyunca. Olgunlaşınca topla: çantaya, buzdolabına ya da sat.
//  - Bahçe ve tarlalar ikinizin ortak malı (ortak/bahce, ortak/tarlalar).
// ============================================================
import { Durum, paraEkle, durumKaydet, ihtiyacEkle } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";
import { gorevIlerle } from "./gorevler.js";
import { mevsimBilgi, mevsim } from "./mevsim.js";
import { TARLALAR, tarlaBul } from "./tarlalar.js";
import { esyaTanimla, ekle, sil, sayi, envanter } from "./envanter.js";
import { fidanSecenekleri } from "./agaclar.js";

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
const sade = (b) => b.ad.replace(/\s*\p{Extended_Pictographic}.*$/u, "");

export const ALETLER = {
  alet_kurek: { ad: "Kürek", fiyat: 150, resim: "varliklar/limezu/ikon_kurek.png", aciklama: "Yeni tarlada toprağı kazmak için" },
  alet_sulama: { ad: "Sulama kabı", fiyat: 120, resim: "varliklar/limezu/ikon_sulama.png", aciklama: "Ekinleri sulamak için" },
};

// ---- Çantaya tanıt ----
esyaTanimla([
  ...Object.entries(ALETLER).map(([id, a]) => ({ id, ad: a.ad, ikon: "🧰", resim: a.resim, tur: "alet", aciklama: a.aciklama })),
  ...Object.entries(BITKILER).map(([id, b]) => ({ id: `tohum_${id}`, ad: `${sade(b)} tohumu`, ikon: "🌱", resim: `varliklar/limezu/tohum_${id}.png`, tur: "tohum", aciklama: `Kazılmış toprağa ek · ${sureYazi(b.sure)}` })),
  ...Object.entries(BITKILER).map(([id, b]) => ({ id: `urun_${id}`, ad: sade(b), ikon: b.ad.match(/\p{Extended_Pictographic}/u)?.[0] || "🧺", resim: `varliklar/limezu/ikon_${id}.png`, tur: "urun", satis: b.satis, yenir: true, aciklama: `Bahçeden taze · ${b.satis} ₺` })),
]);

// Eski adlar (başka dosyalar kullanıyor)
export const BAHCE = TARLALAR.ev;

export function bahceYukle(sahne) {
  sahne.load.image("bahceTarla", "varliklar/limezu/bahceTarla.png");
  sahne.load.image("islakToprak", "varliklar/limezu/islakToprak.png");
  for (const [id, b] of Object.entries(BITKILER)) sahne.load.spritesheet(`ekin_${id}`, `varliklar/limezu/ekin_${id}.png`, { frameWidth: 16, frameHeight: b.h });
}

const parseller = () => (OrtakDurum.veri.bahce ||= {});
const anahtar = (s, r) => `${s},${r}`;
export const tarlaninMi = (id) => TARLALAR[id]?.hazir || (OrtakDurum.veri.tarlalar || []).includes(id);
export const bahcedeMi = (s, r) => !!tarlaBul(s, r);
const kaziliMi = (k, tarla) => TARLALAR[tarla]?.hazir || !!parseller()[k];

// Şu ana kadar ne kadar büyüdü (0..1); sadece sulu geçen zaman sayılır
export function buyume(p, simdi = Date.now()) {
  const b = BITKILER[p?.bitki];
  if (!b) return 0;
  const sulu = Math.max(0, Math.min(simdi, p.sonSulama + SU_SURESI) - p.guncelleme) * mevsimBilgi().buyume;
  return Math.min(1, (p.ilerleme + sulu) / b.sure);
}
const isliMi = (p, simdi = Date.now()) => simdi - p.sonSulama < SU_SURESI;
const kareSec = (oran) => (oran >= 1 ? 5 : Math.min(4, Math.floor(oran * 5)));

function sureYazi(ms) {
  const dk = Math.ceil(ms / DK);
  return dk >= 60 ? `${Math.floor(dk / 60)} sa ${dk % 60 ? (dk % 60) + " dk" : ""}`.trim() : `${dk} dk`;
}

// ---------- Sahnede çizim ----------
function toprakDokusu(sahne) {
  const d = sahne.textures.get("bahceTarla");
  if (!d.has("orta")) d.add("orta", 0, 32, 8, 16, 16);
}

export function bahceOlustur(sahne) {
  sahne.bahce = null;
  if (sahne.def.ad !== "sehir") return;
  toprakDokusu(sahne);
  const ton = { kis: 0xe4ecf8, sonbahar: 0xf8e0a0 }[mevsim()];
  const kareler = {}, tabelalar = {};
  const cizgi = sahne.add.graphics().setDepth(1);
  for (const [id, t] of Object.entries(TARLALAR)) {
    const x0 = t.sol * 16, y0 = t.ust * 16;
    if (t.hazir) {
      const tarla = sahne.add.image(x0, y0, "bahceTarla", "__BASE").setOrigin(0).setDepth(1);
      if (ton) tarla.setTint(ton);
      if (sahne.textures.exists("tabelaBahce")) sahne.add.image(x0 + 40, y0 - 6, "tabelaBahce").setDepth(y0);
    } else {
      // Satılık tabelası (alınınca gizlenir)
      const tab = sahne.add.image(x0 + 8, y0 - 2, "satilikTabela").setOrigin(0.5, 1).setDepth(y0);
      const yazi = sahne.add.image(x0 + 8, y0 - 21, "tabelaSatilik").setDepth(y0 + 1);
      tabelalar[id] = [tab, yazi];
    }
    for (let r = t.ust; r < t.ust + t.h; r++) {
      for (let s = t.sol; s < t.sol + t.w; s++) {
        const toprak = t.hazir ? null : sahne.add.image(s * 16, r * 16, "bahceTarla", "orta").setOrigin(0).setDepth(1).setVisible(false);
        if (toprak && ton) toprak.setTint(ton);
        const islak = sahne.add.image(s * 16, r * 16, "islakToprak").setOrigin(0).setDepth(2).setAlpha(0.85).setVisible(false);
        const bitki = sahne.add.sprite(s * 16 + 8, r * 16 + 15, "ekin_cilek", 0).setOrigin(0.5, 1).setDepth(r * 16 + 15).setVisible(false);
        const parilti = sahne.add.text(s * 16 + 12, r * 16 - 2, "✨", { fontSize: "8px" }).setOrigin(0.5).setDepth(r * 16 + 16).setVisible(false);
        kareler[anahtar(s, r)] = { tarla: id, toprak, islak, bitki, parilti };
      }
    }
  }
  sahne.bahce = { kareler, tabelalar, cizgi, sayac: 0 };
  bahceYenile(sahne);
}

export function bahceYenile(sahne) {
  if (!sahne?.bahce) return;
  const simdi = Date.now();
  const { kareler, tabelalar, cizgi } = sahne.bahce;
  // Satılık/sahipli tarla sınırları
  cizgi.clear();
  for (const [id, t] of Object.entries(TARLALAR)) {
    if (t.hazir) continue;
    const bizim = tarlaninMi(id);
    tabelalar[id]?.forEach((x) => x.setVisible(!bizim));
    cizgi.lineStyle(1, bizim ? 0x8a5a2a : 0xffffff, bizim ? 0.7 : 0.45);
    // kesikli çerçeve
    const x0 = t.sol * 16, y0 = t.ust * 16, x1 = x0 + t.w * 16, y1 = y0 + t.h * 16;
    for (let x = x0; x < x1; x += 6) { cizgi.lineBetween(x, y0, Math.min(x + 3, x1), y0); cizgi.lineBetween(x, y1, Math.min(x + 3, x1), y1); }
    for (let y = y0; y < y1; y += 6) { cizgi.lineBetween(x0, y, x0, Math.min(y + 3, y1)); cizgi.lineBetween(x1, y, x1, Math.min(y + 3, y1)); }
  }
  for (const [k, g] of Object.entries(kareler)) {
    const p = parseller()[k];
    g.toprak?.setVisible(!!p && tarlaninMi(g.tarla));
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
  const yan = Math.floor(sahne.time.now / 500) % 2 === 0;
  for (const g of Object.values(b.kareler)) if (g.parilti.visible) g.parilti.setAlpha(yan ? 1 : 0.4);
}

// ---------- Dokunma ----------
export function bahceDokunuldu(sahne, x, y) {
  if (!sahne.bahce) return false;
  const s = Math.floor(x / 16), r = Math.floor(y / 16);
  const tarla = tarlaBul(s, r);
  if (!tarla) return false;
  efekt("tik");
  const t = TARLALAR[tarla];
  const ac = () => parselMenusu(sahne, s, r);
  // Kareye ya da yanına yürü, sonra menüyü aç
  const hedefler = [[s, r], [s, t.ust + t.h], [s, t.ust - 1], [s - 1, r], [s + 1, r]];
  for (const h of hedefler) if (sahne.yurunebilir(...h) && sahne.ben.yuru(h, ac)) return true;
  ac();
  return true;
}

function kaydet(sahne) {
  ortakKaydet();
  durumKaydet();
  Ag.kayitGonder(Durum.kayit);
  bahceYenile(sahne);
}

const tarlaKareleri = (id) => { const t = TARLALAR[id], l = []; for (let r = t.ust; r < t.ust + t.h; r++) for (let s = t.sol; s < t.sol + t.w; s++) l.push(anahtar(s, r)); return l; };

export function parselMenusu(sahne, s, r) {
  const tarla = tarlaBul(s, r), t = TARLALAR[tarla];
  const k = anahtar(s, r);
  const p = parseller()[k];
  const simdi = Date.now();

  // 1) Satılık tarla
  if (!tarlaninMi(tarla)) {
    return UI.menuAc(`${t.ad} satılık 🌾 · ${t.w}×${t.h} = ${t.w * t.h} parsel · Paran: ${Durum.kayit.para} ₺`, [
      { yazi: `🌾 Tarlayı satın al — ${t.fiyat} ₺`, fn: () => {
        if (Durum.kayit.para < t.fiyat) { efekt("hata"); return UI.bildirim("Paran yetmiyor 💸"); }
        paraEkle(-t.fiyat);
        OrtakDurum.veri.tarlalar = [...(OrtakDurum.veri.tarlalar || []), tarla];
        aniKaydet("tarla", t.ad);
        kaydet(sahne);
        efekt("tamam");
        UI.bildirim(`${t.ad} artık bizim! 🌾 Kürekle toprağı kazıp ekebilirsiniz`);
      } },
    ]);
  }

  // 2) Kazılmamış toprak
  if (!kaziliMi(k, tarla)) {
    const kazilmamis = tarlaKareleri(tarla).filter((x) => !parseller()[x]);
    return UI.menuAc(`${t.ad} · Çimenli toprak · Ekmeden önce kürekle kazmalısın`, [
      { yazi: "Toprağı kaz", resim: ALETLER.alet_kurek.resim, fn: () => kaz(sahne, [k]) },
      ...(kazilmamis.length > 1 ? [{ yazi: `Bütün tarlayı kaz (${kazilmamis.length} parsel, biraz yorar)`, resim: ALETLER.alet_kurek.resim, fn: () => kaz(sahne, kazilmamis) }] : []),
    ]);
  }

  // 3) Boş (kazılmış) toprak → ek
  if (!p?.bitki) {
    const tohumlar = Object.keys(BITKILER).filter((id) => sayi(`tohum_${id}`));
    const m = mevsimBilgi();
    const bosKareler = tarlaKareleri(tarla).filter((x) => kaziliMi(x, tarla) && !parseller()[x]?.bitki);
    const secenekler = tohumlar.map((id) => ({
      yazi: `${sade(BITKILER[id])} ek ×${sayi(`tohum_${id}`)} · ${sureYazi(BITKILER[id].sure)}`,
      resim: `varliklar/limezu/tohum_${id}.png`,
      fn: () => ek(sahne, [k], id),
    }));
    for (const id of tohumlar) if (bosKareler.length > 1 && sayi(`tohum_${id}`) > 1) {
      const n = Math.min(bosKareler.length, sayi(`tohum_${id}`));
      secenekler.push({ yazi: `Boş ${n} parsele ${sade(BITKILER[id]).toLowerCase()} ek`, resim: `varliklar/limezu/tohum_${id}.png`, fn: () => ek(sahne, [k, ...bosKareler.filter((x) => x !== k)].slice(0, n), id) });
    }
    if (!secenekler.length) secenekler.push({ yazi: "🌱 Hiç tohumun yok. Çiftçi Necla'dan alabilirsin (tarlaların yanında)", fn: () => {} });
    return UI.menuAc(`Kazılmış toprak 🌱 Ne ekelim? · ${m.ikon} ${m.ad}: bitkiler ${m.buyume > 1 ? "daha hızlı" : m.buyume < 1 ? "daha yavaş" : "normal"} büyür`, secenekler);
  }

  // 4) Olgun
  const b = BITKILER[p.bitki];
  const oran = buyume(p, simdi);
  if (oran >= 1) {
    const olgunlar = Object.keys(parseller()).filter((x) => buyume(parseller()[x], simdi) >= 1);
    return UI.menuAc(`${b.ad} olgunlaştı! 🧺`, [
      { yazi: "🎒 Çantaya koy (sonra sat ya da buzdolabına koy)", fn: () => hasat(sahne, k, "canta") },
      ...(olgunlar.length > 1 ? [{ yazi: `🧺 Olgun olanların hepsini topla (${olgunlar.length})`, fn: () => { olgunlar.forEach((x) => hasat(sahne, x, "canta", true)); UI.bildirim(`${olgunlar.length} ürün çantaya kondu 🎒`); } }] : []),
      { yazi: `🧊 Buzdolabına koy (+${b.yiyecek} öğün)`, fn: () => hasat(sahne, k, "yiyecek") },
      { yazi: `💰 Hemen sat (+${satisFiyati(p.bitki)} ₺)`, fn: () => hasat(sahne, k, "sat") },
    ]);
  }

  // 5) Büyüyor
  const kalan = (1 - oran) * b.sure;
  const islak = isliMi(p, simdi);
  const durum = islak ? `💧 sulu (${sureYazi(p.sonSulama + SU_SURESI - simdi)} daha)` : "🥀 susuz, büyümüyor!";
  const ekili = Object.keys(parseller()).filter((x) => parseller()[x]?.bitki);
  UI.menuAc(`${b.ad} · %${Math.floor(oran * 100)} · ${durum} · ${islak ? "~" + sureYazi(kalan) + " kaldı" : ""}`, [
    { yazi: "Sula", resim: ALETLER.alet_sulama.resim, fn: () => sula(sahne, [k]) },
    ...(ekili.length > 1 ? [{ yazi: `Bütün ekinleri sula (${ekili.length})`, resim: ALETLER.alet_sulama.resim, fn: () => sula(sahne, ekili) }] : []),
    { yazi: "🗑️ Sök", fn: () => { parseller()[k] = { kazili: true }; kaydet(sahne); efekt("pop"); UI.bildirim("Toprak boşaldı"); } },
  ]);
}

function aletVarMi(id) {
  if (sayi(id)) return true;
  efekt("hata");
  UI.bildirim(`${ALETLER[id].ad} lazım! Çiftçi Necla'dan alabilirsin 🧰`);
  return false;
}

function kaz(sahne, anahtarlar) {
  if (!aletVarMi("alet_kurek")) return;
  const enerji = Durum.kayit.ihtiyac.enerji;
  const n = Math.min(anahtarlar.length, Math.max(0, Math.floor((enerji - 5) / 1.5)));
  if (!n) return UI.bildirim("Kazacak halim kalmadı 😮‍💨 Biraz dinlen");
  for (const k of anahtarlar.slice(0, n)) parseller()[k] = { kazili: true };
  ihtiyacEkle({ enerji: -1.5 * n });
  kaydet(sahne);
  efekt("firca");
  sahne.ben.ikonGoster("yildiz");
  UI.bildirim(n < anahtarlar.length ? `${n} parsel kazıldı, gerisine enerjin yetmedi 😅` : n > 1 ? `${n} parsel kazıldı ⛏️ Şimdi tohum ekebilirsin` : "Toprak kazıldı ⛏️ Şimdi tohum ekebilirsin");
}

function ek(sahne, anahtarlar, id) {
  const simdi = Date.now();
  let n = 0;
  for (const k of anahtarlar) {
    if (parseller()[k]?.bitki || !sil(`tohum_${id}`)) continue;
    parseller()[k] = { bitki: id, ilerleme: 0, guncelleme: simdi, sonSulama: simdi, eken: Durum.benimId };
    n++;
  }
  if (!n) return;
  kaydet(sahne);
  efekt("su");
  sahne.ben.ikonGoster("yildiz");
  const b = BITKILER[id];
  UI.bildirim(`${n > 1 ? `${n} parsele ` : ""}${sade(b)} ekildi 💧 ${sureYazi(b.sure)} sonra toplanır (sulamayı unutma!)`);
}

function sula(sahne, anahtarlar) {
  if (!aletVarMi("alet_sulama")) return;
  const simdi = Date.now();
  let n = 0;
  for (const k of anahtarlar) {
    const p = parseller()[k];
    if (!p?.bitki || buyume(p, simdi) >= 1) continue;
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
  parseller()[k] = { kazili: true };
  if (ne === "yiyecek") {
    OrtakDurum.veri.esyalar.yiyecek = (OrtakDurum.veri.esyalar.yiyecek || 0) + b.yiyecek;
    UI.bildirim(`${b.ad} buzdolabına kondu 🧊 (${OrtakDurum.veri.esyalar.yiyecek} öğün)`);
  } else if (ne === "canta") {
    ekle(`urun_${p.bitki}`);
    if (!sessiz) UI.bildirim(`${b.ad} çantana kondu 🎒`);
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

// ---------- Çiftçi Necla'nın tezgahı ----------
export function ciftciDukkani(sahne) {
  const s = [];
  for (const [id, a] of Object.entries(ALETLER)) {
    s.push(sayi(id)
      ? { yazi: `${a.ad} ✓ (sende var)`, resim: a.resim, fn: () => ciftciDukkani(sahne) }
      : { yazi: `${a.ad} — ${a.fiyat} ₺`, resim: a.resim, fn: () => satinAl(sahne, id, 1, a.fiyat, a.ad) });
  }
  for (const [id, b] of Object.entries(BITKILER)) {
    s.push({ yazi: `${sade(b)} tohumu ×5 · ${sureYazi(b.sure)} — ${b.tohum * 5} ₺`, resim: `varliklar/limezu/tohum_${id}.png`, fn: () => satinAl(sahne, `tohum_${id}`, 5, b.tohum * 5, `5 ${sade(b).toLowerCase()} tohumu`) });
  }
  s.push({ yazi: "🌳 Ağaç fidanları (evinin etrafına dik)", fn: () => UI.menuAc("Fidanlar 🌳 · Sulayınca 1 saatte genç, 1 saat daha sulayınca yetişkin ağaç olur", [...fidanSecenekleri(() => ciftciDukkani(sahne)), { yazi: "◀ Geri", fn: () => ciftciDukkani(sahne) }]) });
  const urunler = Object.keys(BITKILER).filter((id) => sayi(`urun_${id}`));
  if (urunler.length) {
    const toplam = urunler.reduce((a, id) => a + satisFiyati(id) * sayi(`urun_${id}`), 0);
    s.push({ yazi: `💰 Bahçe ürünlerimi sat — ${toplam} ₺`, fn: () => {
      for (const id of urunler) sil(`urun_${id}`, sayi(`urun_${id}`));
      paraEkle(toplam); durumKaydet(); efekt("para"); sahne.ben.ikonGoster("para");
      UI.bildirim(`Necla hepsini aldı +${toplam} ₺ 💰`);
    } });
  }
  const tarlaSayisi = Object.keys(TARLALAR).filter(tarlaninMi).length;
  UI.menuAc(`Çiftçi Necla 🌱 · Paran: ${Durum.kayit.para} ₺ · ${tarlaSayisi}/${Object.keys(TARLALAR).length} tarla bizim`, s);
}

function satinAl(sahne, id, adet, fiyat, ad) {
  if (Durum.kayit.para < fiyat) { efekt("hata"); return UI.bildirim("Paran yetmiyor 💸"); }
  paraEkle(-fiyat);
  ekle(id, adet);
  efekt("para");
  UI.bildirim(`Aldın: ${ad} ✨`);
  ciftciDukkani(sahne);
}

// ---------- Satış (market) ----------
// Mevsimine göre fiyat: kışın taze ürün az, daha pahalı; yazın bol, biraz ucuz
const FIYAT_CARPANI = { ilkbahar: 1, yaz: 0.9, sonbahar: 1.1, kis: 1.3 };
export const satisFiyati = (id) => Math.round(BITKILER[id].satis * FIYAT_CARPANI[mevsim()]);

// Eski sürümdeki ortak sepeti çantaya aktar
function sepetiAktar() {
  const sepet = OrtakDurum.veri.sepet;
  if (!sepet) return;
  let var_ = false;
  for (const [id, n] of Object.entries(sepet)) if (n > 0 && BITKILER[id]) { envanter()[`urun_${id}`] = (envanter()[`urun_${id}`] || 0) + n; var_ = true; }
  OrtakDurum.veri.sepet = {};
  if (var_) { ortakKaydet(); durumKaydet(); }
}

export function urunSatisMenusu(sahne) {
  sepetiAktar();
  const urunler = Object.keys(BITKILER).filter((id) => sayi(`urun_${id}`)).map((id) => [id, sayi(`urun_${id}`)]);
  if (!urunler.length) return UI.menuAc("🧺 Çantanda bahçe ürünü yok. Olgunlaşan ürünleri toplayıp buraya getir", []);
  const toplam = urunler.reduce((a, [id, n]) => a + satisFiyati(id) * n, 0);
  const sat = (liste) => {
    let kazanc = 0;
    for (const [id, n] of liste) { if (sil(`urun_${id}`, n)) kazanc += satisFiyati(id) * n; }
    paraEkle(kazanc);
    kaydet(sahne);
    efekt("para");
    sahne.ben.ikonGoster("para");
    UI.bildirim(`Satıldı! +${kazanc} ₺ 💰`);
  };
  const m = mevsimBilgi(), c = FIYAT_CARPANI[mevsim()];
  UI.menuAc(`🧺 Bahçe ürünlerini sat · ${m.ikon} ${m.ad} fiyatları${c !== 1 ? ` (%${Math.round((c - 1) * 100) > 0 ? "+" : ""}${Math.round((c - 1) * 100)})` : ""}`, [
    { yazi: `Hepsini sat — ${toplam} ₺ 💰`, fn: () => sat(urunler) },
    ...urunler.map(([id, n]) => ({ yazi: `${sade(BITKILER[id])} ×${n} — tanesi ${satisFiyati(id)} ₺`, resim: `varliklar/limezu/ikon_${id}.png`, fn: () => sat([[id, 1]]) })),
    { yazi: "Hepsini buzdolabına koy 🧊", fn: () => {
      let o = 0;
      for (const [id, n] of urunler) { if (sil(`urun_${id}`, n)) o += BITKILER[id].yiyecek * n; }
      OrtakDurum.veri.esyalar.yiyecek = (OrtakDurum.veri.esyalar.yiyecek || 0) + o;
      kaydet(sahne); efekt("pop");
      UI.bildirim(`Buzdolabına +${o} öğün 🧊`);
    } },
  ]);
}

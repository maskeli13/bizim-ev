// ============================================================
//  GÖLET 🎣 — Şehirdeki göle dokun: balık tut.
//  - Tutulan balık çantaya girer (🎒), çantadan satılır / buzdolabına konur
//  - Olta ve yem kalitesi hangi balıkların çıkacağını belirler
//  - Gölün yanında Balıkçı Rıza'nın tezgahı: olta, yem, balık satışı
//  - Koleksiyon ikinizin ortak (OrtakDurum.veri.baliklar)
// ============================================================
import { Durum, paraEkle, ihtiyacEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";
import { BALIKLAR, COPLER, OLTALAR, YEMLER, YEMSIZ, SEVIYE_ADI, neTakilir, balikVarMi, ortamBilgisi } from "./baliklar.js";
import { esyaTanimla, turEylemi, ekle, sil, sayi, envanter, cantaAc } from "./envanter.js";

// ---- Eşyaları çantaya tanıt ----
esyaTanimla([
  ...BALIKLAR.map((b) => ({ id: `balik_${b.id}`, ad: b.ad, ikon: b.ikon, tur: "balik", satis: b.fiyat, yenir: true, aciklama: `${SEVIYE_ADI[b.seviye]} · ${b.fiyat} ₺` })),
  ...COPLER.map((c) => ({ id: `cop_${c.id}`, ad: c.ad, ikon: c.ikon, tur: "cop", satis: c.fiyat, aciklama: "Gölden çıktı… 😅" })),
  ...OLTALAR.map((o) => ({ id: o.id, ad: o.ad, ikon: o.ikon, tur: "olta", aciklama: o.aciklama })),
  ...YEMLER.map((y) => ({ id: y.id, ad: y.ad, ikon: y.ikon, tur: "yem", aciklama: `Kalite ${"★".repeat(y.kalite + 1)}` })),
]);
turEylemi("olta", (id) => [Durum.kayit.olta === id
  ? { yazi: "✅ Şu an bu olta takılı", fn: () => cantaAc() }
  : { yazi: "🎣 Bu oltayı kullan", fn: () => { Durum.kayit.olta = id; durumKaydet(); UI.bildirim(`${oltaBilgi(id).ad} takıldı 🎣`); cantaAc(); } }]);
turEylemi("yem", (id) => [Durum.kayit.yem === id
  ? { yazi: "🪝 Yemi çıkar (yemsiz at)", fn: () => { Durum.kayit.yem = null; durumKaydet(); cantaAc(); } }
  : { yazi: "🪱 Bu yemi tak", fn: () => { Durum.kayit.yem = id; durumKaydet(); UI.bildirim(`${yemBilgi(id).ad} takıldı`); cantaAc(); } }]);

const koleksiyon = () => (OrtakDurum.veri.baliklar ||= {});
const oltaBilgi = (id) => OLTALAR.find((o) => o.id === id) || OLTALAR[0];
const yemBilgi = (id) => YEMLER.find((y) => y.id === id) || YEMSIZ;

// Bambu olta herkeste var; takılı yem bittiyse otomatik başka yem seç
function takim() {
  const k = Durum.kayit;
  if (!sayi("olta_bambu")) envanter().olta_bambu = 1;
  if (!k.olta || !sayi(k.olta)) k.olta = "olta_bambu";
  if (k.yem && !sayi(k.yem)) {
    const baska = [...YEMLER].reverse().find((y) => sayi(y.id));
    k.yem = baska?.id || null;
  }
  if (k.yem === undefined) { const ilk = YEMLER.find((y) => sayi(y.id)); k.yem = ilk?.id || null; }
  return { olta: oltaBilgi(k.olta), yem: k.yem ? yemBilgi(k.yem) : YEMSIZ };
}

export function golDokunuldu(sahne, x, y) {
  if (sahne.def.ad !== "sehir") return false;
  const s = Math.floor(x / 16), r = Math.floor(y / 16);
  if (!["w", "d"].includes(sahne.def.plan[r]?.[s])) return false;
  efekt("su");
  // Göle en yakın yürünebilir kıyı karesine git
  let en = null, enD = Infinity;
  for (let dr = -6; dr <= 6; dr++) for (let ds = -8; ds <= 8; ds++) {
    const k = [s + ds, r + dr];
    if (!sahne.yurunebilir(...k)) continue;
    const kiyi = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => ["w", "d"].includes(sahne.def.plan[k[1] + b]?.[k[0] + a]));
    const d = ds * ds + dr * dr;
    if (kiyi && d < enD) { en = k; enD = d; }
  }
  const ac = () => golMenusu(sahne);
  if (!en || !sahne.ben.yuru(en, ac)) ac();
  return true;
}

export function golMenusu(sahne) {
  const { olta, yem } = takim();
  const k = koleksiyon();
  const yemYazi = yem.id ? `${yem.ikon} ${yem.ad} (${sayi(yem.id)})` : "🪝 Yemsiz";
  UI.menuAc(`Gölet 🎣 · ${olta.ad} · ${yem.id ? `${yem.ad} ×${sayi(yem.id)}` : "yem yok"}`, [
    { yazi: "🎣 Olta at", fn: () => balikTut(sahne) },
    { yazi: `🪱 Yem seç: ${yemYazi}`, fn: () => yemSec(sahne) },
    { yazi: `📖 Balık ansiklopedisi (${Object.keys(k).filter((id) => BALIKLAR.some((b) => b.id === id)).length}/${BALIKLAR.length})`, fn: () => koleksiyonGoster(sahne) },
    { yazi: "🎒 Çantam", fn: () => cantaAc() },
  ]);
}

function yemSec(sahne) {
  const s = YEMLER.filter((y) => sayi(y.id)).map((y) => ({
    yazi: `${y.ikon} ${y.ad} ×${sayi(y.id)}${Durum.kayit.yem === y.id ? " ✓" : ""}`,
    fn: () => { Durum.kayit.yem = y.id; durumKaydet(); golMenusu(sahne); },
  }));
  s.push({ yazi: `🪝 Yemsiz at (çok çöp çıkar)${Durum.kayit.yem ? "" : " ✓"}`, fn: () => { Durum.kayit.yem = null; durumKaydet(); golMenusu(sahne); } });
  if (s.length === 1) UI.bildirim("Hiç yemin yok. Balıkçı Rıza'dan alabilirsin 🪱");
  UI.menuAc("Yem seç · İyi yem = nadir balık, çabuk ısırır", s);
}

function koleksiyonGoster(sahne, sayfa = 0) {
  const k = koleksiyon();
  const ortam = ortamBilgisi();
  const BOY = 8, son = Math.ceil(BALIKLAR.length / BOY) - 1;
  const s = BALIKLAR.slice(sayfa * BOY, sayfa * BOY + BOY).map((b) => ({
    yazi: k[b.id]
      ? `${b.ikon} ${b.ad} ×${k[b.id]} · ${SEVIYE_ADI[b.seviye]}${balikVarMi(b, ortam) ? " · şu an gölde" : ""}`
      : `❔ ??? · ${SEVIYE_ADI[b.seviye]} · ${ipucu(b)}`,
    fn: () => koleksiyonGoster(sahne, sayfa),
  }));
  if (sayfa < son) s.push({ yazi: "▶ Sonraki sayfa", fn: () => koleksiyonGoster(sahne, sayfa + 1) });
  if (sayfa > 0) s.push({ yazi: "◀ Önceki sayfa", fn: () => koleksiyonGoster(sahne, sayfa - 1) });
  UI.menuAc(`Balık ansiklopedisi 📖 · Sayfa ${sayfa + 1}/${son + 1}`, s);
}

function ipucu(b) {
  const p = [];
  if (b.mevsim) p.push(b.mevsim.map((m) => ({ ilkbahar: "ilkbahar", yaz: "yaz", sonbahar: "sonbahar", kis: "kış" })[m]).join("/"));
  if (b.saat) p.push({ gece: "gece", aksam: "akşam", gunduz: "gündüz" }[b.saat]);
  if (b.hava) p.push(b.hava === "yagmur" ? "yağmurda" : "açık havada");
  return p.length ? p.join(", ") : "her zaman";
}

// ---------- Balıkçı Rıza'nın tezgahı ----------
export function balikciDukkani(sahne) {
  const olta = Durum.kayit.olta;
  const s = [];
  for (const o of OLTALAR.slice(1)) {
    if (sayi(o.id)) s.push({ yazi: `${o.ikon} ${o.ad} ✓ (sende var)`, fn: () => balikciDukkani(sahne) });
    else s.push({ yazi: `${o.ikon} ${o.ad} — ${o.fiyat} ₺`, fn: () => satinAl(sahne, o.id, 1, o.fiyat, () => { Durum.kayit.olta = o.id; }) });
  }
  for (const y of YEMLER) s.push({ yazi: `${y.ikon} ${y.ad} ×${y.paket} — ${y.fiyat} ₺`, fn: () => satinAl(sahne, y.id, y.paket, y.fiyat, () => { if (!Durum.kayit.yem || yemBilgi(Durum.kayit.yem).kalite < y.kalite) Durum.kayit.yem = y.id; }) });
  const baliklar = Object.keys(envanter()).filter((id) => id.startsWith("balik_") || id.startsWith("cop_"));
  if (baliklar.length) {
    const toplam = baliklar.reduce((a, id) => a + sayi(id) * (BALIKLAR.find((b) => `balik_${b.id}` === id)?.fiyat ?? COPLER.find((c) => `cop_${c.id}` === id)?.fiyat ?? 0), 0);
    s.push({ yazi: `💰 Tuttuğum balıkları sat — ${toplam} ₺`, fn: () => {
      for (const id of baliklar) sil(id, sayi(id));
      paraEkle(toplam); efekt("para"); UI.bildirim(`Rıza Amca hepsini aldı +${toplam} ₺ 💰`); sahne.ben.ikonGoster("para");
    } });
  }
  UI.menuAc(`Balıkçı Rıza 🎣 · Takılı: ${oltaBilgi(olta).ad} · ${Durum.kayit.para} ₺`, s);
}

function satinAl(sahne, id, adet, fiyat, sonra) {
  if (Durum.kayit.para < fiyat) { efekt("hata"); return UI.bildirim("Paran yetmiyor 💸"); }
  paraEkle(-fiyat);
  ekle(id, adet);
  sonra?.();
  durumKaydet();
  efekt("para");
  UI.bildirim(`Aldın: ${adet > 1 ? `${adet} ` : ""}${id.startsWith("olta") ? oltaBilgi(id).ad : yemBilgi(id).ad} ✨`);
  balikciDukkani(sahne);
}

// ---------- Olta atma ----------
export function balikTut(sahne) {
  if (Durum.kayit.ihtiyac.enerji < 8) return UI.bildirim("Çok yorgunsun 😴 Önce biraz dinlen");
  const { olta, yem } = takim();
  if (yem.id) sil(yem.id); // her atış bir yem
  const balik = neTakilir(olta, yem);
  sahne.ben.durdur();
  sahne.scene.pause();
  sahne.scene.launch("balikOyunu", {
    balik, olta, yem,
    bitince: (tutulan, secim, devam) => {
      sahne.scene.stop("balikOyunu");
      ihtiyacEkle({ enerji: -2, mutluluk: tutulan && !tutulan.cop ? 6 : 1 });
      if (tutulan) {
        let yeniTur = false;
        if (!tutulan.cop) {
          const k = koleksiyon();
          yeniTur = !k[tutulan.id];
          k[tutulan.id] = (k[tutulan.id] || 0) + 1;
          aniKaydet("balik", tutulan.ad);
          ortakKaydet();
        }
        const esya = `${tutulan.cop ? "cop" : "balik"}_${tutulan.id}`;
        if (secim === "sat") paraEkle(tutulan.fiyat);
        else if (secim !== "satildi") ekle(esya);
        durumKaydet();
        Ag.kayitGonder(Durum.kayit);
        if (yeniTur) setTimeout(() => UI.bildirim(`Ansiklopediye yeni tür: ${tutulan.ikon} ${tutulan.ad}!`), devam ? 0 : 2200);
      }
      if (devam) return balikTut(sahne);
      sahne.scene.resume();
      if (tutulan) {
        const satti = secim === "sat" || secim === "satildi";
        efekt(satti ? "para" : "pop");
        UI.bildirim(satti ? `${tutulan.ad} satıldı +${tutulan.fiyat} ₺ 💰` : `${tutulan.ad} çantana kondu 🎒`);
        sahne.ben.ikonGoster(satti ? "para" : "yemek");
      }
    },
  });
}

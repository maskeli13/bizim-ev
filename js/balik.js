// ============================================================
//  GÖLET 🎣 — Şehirdeki göle dokun: balık tut, koleksiyonuna ekle.
//  Koleksiyon ikinizin ortak (OrtakDurum.veri.baliklar).
// ============================================================
import { Durum, paraEkle, ihtiyacEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";
import { BALIKLAR } from "./oyunlar/balikOyunu.js";

const koleksiyon = () => (OrtakDurum.veri.baliklar ||= {});

export function golDokunuldu(sahne, x, y) {
  if (sahne.def.ad !== "sehir") return false;
  const s = Math.floor(x / 16), r = Math.floor(y / 16);
  if (sahne.def.plan[r]?.[s] !== "w") return false;
  efekt("su");
  // Göle en yakın yürünebilir kıyı karesine git
  let en = null, enD = Infinity;
  for (let dr = -6; dr <= 6; dr++) for (let ds = -8; ds <= 8; ds++) {
    const k = [s + ds, r + dr];
    if (!sahne.yurunebilir(...k)) continue;
    const kiyi = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => sahne.def.plan[k[1] + b]?.[k[0] + a] === "w");
    const d = ds * ds + dr * dr;
    if (kiyi && d < enD) { en = k; enD = d; }
  }
  const ac = () => golMenusu(sahne);
  if (!en || !sahne.ben.yuru(en, ac)) ac();
  return true;
}

export function golMenusu(sahne) {
  const k = koleksiyon();
  const toplam = Object.values(k).reduce((a, b) => a + b, 0);
  UI.menuAc("Gölet 🎣", [
    { yazi: "Balık tut 🎣", fn: () => balikTut(sahne) },
    { yazi: `Balık koleksiyonumuz (${Object.keys(k).length}/${BALIKLAR.length} tür, ${toplam} balık)`, fn: () => koleksiyonGoster() },
  ]);
}

function koleksiyonGoster() {
  const k = koleksiyon();
  UI.menuAc("Balık koleksiyonumuz 🐟", BALIKLAR.map((b) => ({
    yazi: k[b.id] ? `${b.ikon} ${b.ad} × ${k[b.id]}` : "❔ ??? (henüz tutulmadı)",
    fn: () => koleksiyonGoster(),
  })));
}

export function balikTut(sahne) {
  if (Durum.kayit.ihtiyac.enerji < 8) return UI.bildirim("Çok yorgunsun 😴 Önce biraz dinlen");
  sahne.ben.durdur();
  sahne.scene.pause();
  sahne.scene.launch("balikOyunu", {
    bitince: (balik, secim, devam) => {
      sahne.scene.stop("balikOyunu");
      ihtiyacEkle({ enerji: -2, mutluluk: balik ? 6 : 1 });
      if (balik) {
        const k = koleksiyon();
        const yeniTur = !k[balik.id];
        k[balik.id] = (k[balik.id] || 0) + 1;
        if (secim === "ye") OrtakDurum.veri.esyalar.yiyecek = (OrtakDurum.veri.esyalar.yiyecek || 0) + 1;
        else paraEkle(balik.fiyat);
        aniKaydet("balik", balik.ad);
        ortakKaydet();
        durumKaydet();
        Ag.kayitGonder(Durum.kayit);
        if (yeniTur) setTimeout(() => UI.bildirim(`Koleksiyona yeni tür: ${balik.ikon} ${balik.ad}!`), devam ? 0 : 2200);
      }
      if (devam) return balikTut(sahne);
      sahne.scene.resume();
      if (balik) { efekt(secim === "ye" ? "pop" : "para"); UI.bildirim(secim === "ye" ? `${balik.ad} buzdolabına kondu 🧊` : `${balik.ad} satıldı +${balik.fiyat} ₺ 💰`); sahne.ben.ikonGoster(secim === "ye" ? "yemek" : "para"); }
    },
  });
}

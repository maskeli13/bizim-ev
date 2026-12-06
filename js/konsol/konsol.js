// ============================================================
//  OYUN KONSOLU 🎮 — Karşılıklı oyunlar: Ping pong, Satranç, XOX
//
//  Sevgilin de oyundaysa (Firebase bağlı) ona davet gider, kabul
//  edince ikiniz aynı oyunu canlı oynarsınız. Değilse bilgisayara
//  karşı oynarsın. Oyun verisi: odalar/<oda>/konsol/<oturum>
//  Davet eden "ev sahibi"dir (pong'da topu o yönetir, satrançta beyaz).
// ============================================================
import { Ag } from "../ag.js";
import { Durum, ihtiyacEkle, partnerAd, durumKaydet } from "../durum.js";
import { efekt } from "../ses.js";
import * as UI from "../arayuz.js";
import { aniKaydet } from "../anilar.js";
import { pongBaslat } from "./pong.js";
import { satrancBaslat } from "./satranc.js";
import { xoxBaslat } from "./xox.js";

export const OYUNLAR = {
  pong: { ad: "Ping pong 🏓", baslat: pongBaslat },
  satranc: { ad: "Satranç ♟️", baslat: satrancBaslat },
  xox: { ad: "XOX ❌⭕", baslat: xoxBaslat },
};

let aktif = null; // { sahne, kapat }
let bekleyen = null; // gönderdiğim davet { oturum, oyun, zamanlayici }

export const partnerCevrimici = (sahne) => !Ag.yerel && !!sahne.partner?.sprite?.visible && sahne.partner.cevrimici !== false;

// Konsola dokununca
export function konsolMenusu(sahne, tekBasina) {
  efekt("tik");
  const ikili = partnerCevrimici(sahne);
  UI.menuAc(`🎮 Oyun konsolu · ${ikili ? `${partnerAd()} ile oyna` : "Bilgisayara karşı (sevgilin çevrimdışı)"}`, [
    ...Object.entries(OYUNLAR).map(([id, o]) => ({ yazi: o.ad, fn: () => (ikili ? davetEt(sahne, id) : baslat(sahne, id, { rol: "ev", yapay: true, oturum: `yerel_${id}` })) })),
    ...(tekBasina ? [{ yazi: "Tek başına oyun oyna 🕹️", fn: tekBasina }] : []),
  ]);
}

function davetEt(sahne, oyun) {
  const oturum = `${oyun}_${Date.now().toString(36)}`;
  Ag.konsolYaz(oturum, null);
  Ag.olayGonder({ tip: "konsolDavet", oyun, oturum });
  clearTimeout(bekleyen?.zamanlayici);
  bekleyen = {
    oturum, oyun,
    zamanlayici: setTimeout(() => {
      if (!bekleyen || bekleyen.oturum !== oturum) return;
      bekleyen = null;
      UI.menuAc(`${partnerAd()} cevap vermedi 🥺`, [{ yazi: "Bilgisayara karşı oyna 🤖", fn: () => baslat(sahne, oyun, { rol: "ev", yapay: true, oturum: `yerel_${oyun}` }) }]);
    }, 30000),
  };
  UI.menuAc(`${OYUNLAR[oyun].ad} daveti gönderildi 💌 ${partnerAd()} bekleniyor…`, [], () => { clearTimeout(bekleyen?.zamanlayici); bekleyen = null; Ag.olayGonder({ tip: "konsolIptal", oturum }); });
}

// Sevgilinden gelen konsol olayları (haritaSahnesi.olayGeldi buraya yollar)
export function konsolOlayi(sahne, o) {
  if (o.tip === "konsolDavet") {
    if (aktif) return Ag.olayGonder({ tip: "konsolRed", oturum: o.oturum, sebep: "oyunda" });
    efekt("bildirim");
    return UI.menuAc(`🎮 ${partnerAd()} seni ${OYUNLAR[o.oyun]?.ad || "oyuna"} oynamaya çağırıyor!`, [
      { yazi: "Hadi oynayalım! 🎉", fn: () => { Ag.olayGonder({ tip: "konsolKabul", oturum: o.oturum }); baslat(sahne, o.oyun, { rol: "misafir", oturum: o.oturum }); } },
    ], () => Ag.olayGonder({ tip: "konsolRed", oturum: o.oturum }));
  }
  if (o.tip === "konsolKabul" && bekleyen?.oturum === o.oturum) {
    clearTimeout(bekleyen.zamanlayici);
    const { oyun, oturum } = bekleyen;
    bekleyen = null;
    UI.menuKapat();
    return baslat(sahne, oyun, { rol: "ev", oturum });
  }
  if (o.tip === "konsolRed" && bekleyen?.oturum === o.oturum) {
    clearTimeout(bekleyen.zamanlayici);
    bekleyen = null;
    return UI.bildirim(o.sebep === "oyunda" ? `${partnerAd()} şu an başka bir oyunda 🎮` : `${partnerAd()} şimdi oynayamıyor 🙂`);
  }
  if (o.tip === "konsolIptal") UI.menuKapat();
}

function baslat(sahne, oyun, ayar) {
  const kok = document.getElementById("mini");
  sahne.scene.pause();
  kok.hidden = false;
  kok.innerHTML = "";
  const bitir = (sonuc) => {
    // sonuc: "kazandim" | "kaybettim" | "berabere" | null (yarıda bırakıldı)
    if (!aktif) return;
    aktif.temizle?.();
    aktif = null;
    kok.hidden = true; kok.innerHTML = "";
    sahne.scene.resume();
    if (!sonuc) return;
    aniKaydet("konsol", OYUNLAR[oyun].ad);
    const k = Durum.kayit.konsol ||= {};
    const s = (k[oyun] ||= { kazandi: 0, kaybetti: 0 });
    if (sonuc === "kazandim") s.kazandi++;
    if (sonuc === "kaybettim") s.kaybetti++;
    durumKaydet();
    ihtiyacEkle({ mutluluk: sonuc === "kazandim" ? 20 : 12, ...(ayar.yapay ? {} : { sevgi: 10 }) });
  };
  aktif = { sahne };
  aktif.temizle = OYUNLAR[oyun].baslat(kok, { ...ayar, benimId: Durum.benimId, rakipAd: ayar.yapay ? "Bilgisayar 🤖" : partnerAd(), bitir });
}

// Oyunların ortak sonuç ekranı
export function sonucGoster(kok, sonuc, metin, bitir, tekrar) {
  efekt(sonuc === "kazandim" ? "tamam" : sonuc === "kaybettim" ? "hata" : "pop");
  const div = document.createElement("div");
  div.className = "mini-sonuc konsol-sonuc";
  div.innerHTML = `<div style="font-size:44px">${sonuc === "kazandim" ? "🏆" : sonuc === "kaybettim" ? "😅" : "🤝"}</div><div></div>
    <div class="dugmeler">${tekrar ? `<button data-s="tekrar">Rövanş 🔁</button>` : ""}<button data-s="kapat">Konsolu kapat</button></div>`;
  div.children[1].textContent = metin;
  kok.appendChild(div);
  div.querySelector('[data-s="kapat"]').onclick = (e) => { e.stopPropagation(); efekt("tik"); bitir(sonuc); };
  div.querySelector('[data-s="tekrar"]')?.addEventListener("click", (e) => { e.stopPropagation(); efekt("tik"); div.remove(); tekrar(); });
}

// ============================================================
//  PİYANO 🎹 — Evdeki piyanoya dokununca klavye açılır.
//  İstediğini çal; sevgilin aynı evdeyse o da duyar 🎶
//  "Çalmayı öğret" ile kısa bir melodiyi tuşlar yanıp sönerek gösterir.
// ============================================================
import { piyanoNotasi, efekt } from "./ses.js";
import { Ag } from "./ag.js";
import { ihtiyacEkle, partnerAd } from "./durum.js";
import * as UI from "./arayuz.js";

// C4'ten E5'e (beyaz ve siyah tuşlar)
const BEYAZ = [["Do", 60], ["Re", 62], ["Mi", 64], ["Fa", 65], ["Sol", 67], ["La", 69], ["Si", 71], ["Do", 72], ["Re", 74], ["Mi", 76]];
const SIYAH = [[61, 0], [63, 1], [66, 3], [68, 4], [70, 5], [73, 7], [75, 8]]; // [midi, solundaki beyaz tuşun sırası]
const frekans = (m) => 440 * 2 ** ((m - 69) / 12);

// Kendi bestemiz: "Bizim Ev" (kısa, tatlı bir ezgi)
const MELODI = [64, 67, 72, 71, 69, 67, 64, 65, 67, 69, 67, 64, 62, 60];

export function piyanoAc(sahne, bitince) {
  const kok = document.getElementById("mini");
  sahne.scene.pause();
  kok.hidden = false;
  let calinan = 0;
  kok.innerHTML = `
    <div class="mini-gorev kart">🎹 Piyano · ${Ag.yerel ? "İstediğini çal" : `${partnerAd()} da duyuyor 🎶`}</div>
    <div class="piyano">
      ${BEYAZ.map(([ad, m]) => `<button class="beyaz" data-m="${m}"><span>${ad}</span></button>`).join("")}
      ${SIYAH.map(([m, i]) => `<button class="siyah" data-m="${m}" style="left:calc(${(i + 1) * 10}% - 3.2%)"></button>`).join("")}
    </div>
    <div class="mini-araclar"><button data-s="ogret">✨ Bizim şarkıyı öğret</button><button data-s="kapat">Kalk 🚶</button></div>`;
  const tuslar = kok.querySelectorAll(".piyano button");
  const bas = (m, gonder = true) => {
    piyanoNotasi(frekans(m));
    const t = kok.querySelector(`.piyano [data-m="${m}"]`);
    t?.classList.add("basili");
    setTimeout(() => t?.classList.remove("basili"), 180);
    calinan++;
    ogretim?.(m);
    if (gonder) Ag.olayGonder({ tip: "piyano", m, harita: sahne.def.ad });
  };
  tuslar.forEach((t) => t.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); bas(+t.dataset.m); }));
  let ogretim = null; // "öğret" modunda her basışta çağrılır
  kok.querySelector('[data-s="ogret"]').onclick = (e) => {
    e.stopPropagation();
    let i = 0;
    // Sıradaki tuş parlar; sen basınca bir sonrakine geçer
    const isaretle = () => { tuslar.forEach((t) => t.classList.remove("siradaki")); kok.querySelector(`.piyano [data-m="${MELODI[i]}"]`)?.classList.add("siradaki"); };
    isaretle();
    UI.bildirim("Parlayan tuşa bas ✨");
    ogretim = (m) => {
      if (m !== MELODI[i]) return;
      i++;
      if (i >= MELODI.length) {
        tuslar.forEach((t) => t.classList.remove("siradaki"));
        ogretim = null;
        efekt("tamam");
        UI.bildirim("Bizim şarkıyı çaldın! 🎶💕");
        ihtiyacEkle({ mutluluk: 10, sevgi: 5 });
        return;
      }
      isaretle();
    };
  };
  kok.querySelector('[data-s="kapat"]').onclick = (e) => {
    e.stopPropagation();
    efekt("tik");
    kok.hidden = true; kok.innerHTML = "";
    sahne.scene.resume();
    if (calinan >= 8) ihtiyacEkle({ mutluluk: Math.min(25, calinan) });
    bitince?.(calinan);
  };
}

// Sevgilin çalarken (aynı haritadaysan duyarsın)
export function piyanoDuyuldu(sahne, o) {
  if (o.harita !== sahne.def.ad) return;
  piyanoNotasi(frekans(o.m));
  if (!sahne._piyanoBildirim || Date.now() - sahne._piyanoBildirim > 15000) {
    sahne._piyanoBildirim = Date.now();
    UI.bildirim(`🎹 ${partnerAd()} piyano çalıyor…`);
    sahne.partner?.ikonGoster?.("nota");
  }
}

// ============================================================
//  KOŞMA + ZIPLAMA
//  - Sağ alttaki 🏃 düğmesi koşmayı açar/kapatır (bilgisayarda Shift basılı tut)
//  - ⤴️ düğmesi zıplatır (bilgisayarda Boşluk tuşu)
//  - Koşmak ve zıplamak biraz enerji götürür; enerji azsa koşamazsın
// ============================================================
import { Durum, ihtiyacEkle } from "./durum.js";
import * as UI from "./arayuz.js";

const KOSU_CARPANI = 1.8;
const KOSU_ENERJI = 0.4;   // koşarken saniyede giden enerji
const ZIPLA_ENERJI = 0.6;  // her zıplamada
const MIN_ENERJI = 6;

let kutu = null, kosDugme = null;
let kosuAcik = false, shiftBasili = false;
let sahne = null;
let yorgunUyarildi = 0;

function dugmeleriKur() {
  if (kutu) return;
  kutu = document.createElement("div");
  kutu.id = "hareket-dugmeleri";
  kutu.hidden = true;
  kutu.innerHTML = `<button id="kos-dugmesi" aria-label="Koş">🏃</button><button id="zipla-dugmesi" aria-label="Zıpla">⤴️</button>`;
  document.body.appendChild(kutu);
  kosDugme = kutu.querySelector("#kos-dugmesi");
  const dur = (e) => { e.preventDefault(); e.stopPropagation(); };
  kosDugme.addEventListener("pointerdown", (e) => { dur(e); kosuAcik = !kosuAcik; kosDugme.classList.toggle("acik", kosuAcik); });
  kutu.querySelector("#zipla-dugmesi").addEventListener("pointerdown", (e) => { dur(e); zipla(); });
  for (const b of kutu.querySelectorAll("button")) b.addEventListener("click", dur);

  const yaziyor = () => ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
  window.addEventListener("keydown", (e) => {
    if (yaziyor()) return;
    if (e.key === "Shift") shiftBasili = true;
    if (e.code === "Space" && !e.repeat && !kutu.hidden) { e.preventDefault(); zipla(); }
  });
  window.addEventListener("keyup", (e) => { if (e.key === "Shift") shiftBasili = false; });
  window.addEventListener("blur", () => { shiftBasili = false; });
}

export function hareketKur(s) {
  dugmeleriKur();
  sahne = s;
  kutu.hidden = false;
  const gizle = () => { kutu.hidden = true; };
  const goster = () => { if (sahne === s) kutu.hidden = false; };
  s.events.on("pause", gizle);
  s.events.on("sleep", gizle);
  s.events.on("resume", goster);
  s.events.on("wake", goster);
  s.events.once("shutdown", () => {
    gizle();
    s.events.off("pause", gizle); s.events.off("sleep", gizle);
    s.events.off("resume", goster); s.events.off("wake", goster);
  });
}

const kosuyorMu = () => kosuAcik || shiftBasili;

function zipla() {
  const ben = sahne?.ben;
  if (!ben || !Durum.kayit || sahne.gecisYapiliyor) return;
  if (ben.arac) return UI.bildirim("Arabadayken zıplayamazsın 😅");
  if (Durum.kayit.ihtiyac.enerji < 3) return UI.bildirim("Zıplayacak halim yok 😮‍💨");
  if (ben.zipla()) ihtiyacEkle({ enerji: -ZIPLA_ENERJI });
}

// Her karede, karakter güncellenmeden önce çağrılır
export function hareketOnce(s) {
  const ben = s.ben;
  if (ben.arac) { ben.animCarpan = 1; return; }
  let kos = kosuyorMu();
  if (kos && Durum.kayit.ihtiyac.enerji < MIN_ENERJI) {
    kos = false;
    if (ben.yuruyor && s.time.now - yorgunUyarildi > 8000) {
      yorgunUyarildi = s.time.now;
      UI.bildirim("Çok yoruldum, koşamıyorum 😮‍💨");
    }
  }
  ben.kosuyor = kos;
  ben.hiz = s.yurumeHizi * (kos ? KOSU_CARPANI : 1);
  ben.animCarpan = kos ? 1.7 : 1;
}

// Karakter güncellendikten sonra: koşarken enerji gider
export function hareketSonra(s, dt) {
  const ben = s.ben;
  if (ben.kosuyor && ben.yuruyor && !ben.arac) ihtiyacEkle({ enerji: -(KOSU_ENERJI * dt) / 1000 });
}

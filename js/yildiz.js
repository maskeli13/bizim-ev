// ============================================================
//  KAYAN YILDIZ 🌠 — Gece şehirde sevgilinle yan yanayken
//  "Yıldızlara bakalım" de: gökyüzünden yıldızlar kayar,
//  bir dilek tutarsın. Dilek sadece sende saklanır (sır 🤫).
// ============================================================
import { Durum, ihtiyacEkle, durumKaydet } from "./durum.js";
import { simdikiSaat } from "./gunIsigi.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { aniKaydet } from "./anilar.js";

export const geceMi = () => { const s = simdikiSaat(); return s >= 20 || s < 6; };
export const yildizIzlenebilir = (sahne) => sahne.def.ad === "sehir" && geceMi();

// Gökyüzü: ekranın üstüne koyu, yıldızlı bir perde ve kayan yıldızlar (CSS)
function gokyuzuAc() {
  const g = document.createElement("div");
  g.id = "gokyuzu";
  for (let i = 0; i < 40; i++) {
    const y = document.createElement("i");
    y.style.left = `${Math.random() * 100}%`; y.style.top = `${Math.random() * 55}%`;
    y.style.animationDelay = `${Math.random() * 2}s`;
    g.appendChild(y);
  }
  for (let i = 0; i < 5; i++) {
    const k = document.createElement("b");
    k.style.left = `${20 + Math.random() * 70}%`; k.style.top = `${Math.random() * 25}%`;
    k.style.animationDelay = `${0.5 + i * 0.75 + Math.random() * 0.3}s`;
    g.appendChild(k);
  }
  document.body.appendChild(g);
  return () => { g.classList.add("kapan"); setTimeout(() => g.remove(), 600); };
}

export function yildizlaraBak(sahne) {
  sahne.ben.durdur?.();
  sahne.ben.yon = "arka";
  efekt("pop");
  UI.bildirim("Gökyüzüne bakıyorsunuz… 🌌");
  const kapat = gokyuzuAc();
  sahne.time.delayedCall(3200, async () => {
    efekt("kalp");
    const dilek = await UI.metinSor("🌠 Yıldız kaydı! Bir dilek tut", "Dileğin sadece sende saklanır, kimse görmez 🤫", "", { cokSatir: true, enFazla: 200 });
    kapat();
    ihtiyacEkle({ sevgi: 15, mutluluk: 10 });
    if (dilek?.trim()) {
      Durum.kayit.dilekler = [...(Durum.kayit.dilekler || []), { metin: dilek.trim(), zaman: Date.now() }].slice(-30);
      durumKaydet();
      UI.bildirim("Dileğin yıldızlara emanet ✨");
    } else UI.bildirim("Gökyüzü çok güzel ✨");
    sahne.kalpYagmuru(6);
    aniKaydet("yildiz");
  });
}

// ============================================================
//  XOX ❌⭕ — Davet eden X, ilk o başlar. Rövanşta sıra değişir.
// ============================================================
import { Ag } from "../ag.js";
import { efekt } from "../ses.js";
import { sonucGoster } from "./konsol.js";

const HATLAR = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const kazanan = (t) => { for (const [a, b, c] of HATLAR) if (t[a] !== "." && t[a] === t[b] && t[a] === t[c]) return { isaret: t[a], hat: [a, b, c] }; return t.includes(".") ? null : { isaret: "=" }; };

function yapayHamle(t, ben, o) {
  const bos = [...t].map((x, i) => (x === "." ? i : -1)).filter((i) => i >= 0);
  const dene = (isaret) => bos.find((i) => { const y = t.slice(0, i) + isaret + t.slice(i + 1); return kazanan(y)?.isaret === isaret; });
  return dene(ben) ?? dene(o) ?? (t[4] === "." ? 4 : null) ?? bos[Math.floor(Math.random() * bos.length)];
}

export function xoxBaslat(kok, { rol, yapay, oturum, rakipAd, bitir }) {
  const ben = rol === "ev" ? "X" : "O", o = ben === "X" ? "O" : "X";
  let t = ".........", sira = "X", bitti = false;
  kok.innerHTML = `
    <div class="mini-gorev kart xox-bilgi"></div>
    <div class="xox">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}"></button>`).join("")}</div>
    <div class="mini-araclar"><button data-s="cik">Çık</button></div>`;
  const bilgi = kok.querySelector(".xox-bilgi"), kutular = kok.querySelectorAll(".xox button");
  const ciz = (hat = []) => {
    kutular.forEach((b, i) => { b.textContent = t[i] === "X" ? "❌" : t[i] === "O" ? "⭕" : ""; b.classList.toggle("kazanan", hat.includes(i)); });
    bilgi.textContent = `Sen ${ben === "X" ? "❌" : "⭕"} · ${sira === ben ? "Sıra sende" : `${rakipAd} düşünüyor…`}`;
  };
  const kontrol = () => {
    const k = kazanan(t);
    if (!k) return;
    bitti = true;
    ciz(k.hat || []);
    setTimeout(() => sonucGoster(kok, k.isaret === "=" ? "berabere" : k.isaret === ben ? "kazandim" : "kaybettim",
      k.isaret === "=" ? "Berabere 🤝" : k.isaret === ben ? "Kazandın! 🏆" : `${rakipAd} kazandı!`, bitir,
      yapay ? () => { t = "........."; sira = "X"; bitti = false; ciz(); } : null), 600);
  };
  const oyna = (i, isaret, gonder) => {
    t = t.slice(0, i) + isaret + t.slice(i + 1);
    sira = isaret === "X" ? "O" : "X";
    efekt("pop");
    if (gonder && !yapay) Ag.konsolYaz(oturum, { t, sira });
    ciz(); kontrol();
    if (!bitti && yapay && sira === o) setTimeout(() => oyna(yapayHamle(t, o, ben), o, false), 500);
  };
  kutular.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); if (bitti || sira !== ben || t[i] !== ".") return; oyna(i, ben, true); }));
  let kapat = () => {};
  if (!yapay) kapat = Ag.konsolDinle(oturum, (v) => {
    if (!v || bitti) return;
    if (v.cikti && v.cikti !== ben) { bitti = true; return sonucGoster(kok, null, `${rakipAd} oyundan çıktı`, () => bitir(null)); }
    if (v.t && v.t !== t) { t = v.t; sira = v.sira; efekt("pop"); ciz(); kontrol(); }
  });
  kok.querySelector('[data-s="cik"]').onclick = (e) => { e.stopPropagation(); efekt("tik"); if (!yapay && !bitti) Ag.konsolGuncelle(oturum, { cikti: ben }); bitti = true; bitir(null); };
  ciz();
  return () => kapat();
}

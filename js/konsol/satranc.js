// ============================================================
//  SATRANÇ ♟️ — Tam kurallar: rok, geçerken alma, terfi (vezir),
//  şah, mat ve pat. Davet eden beyaz oynar. Siyah tahtayı
//  kendi tarafından (ters) görür.
//  Tahta 64 karakterlik metin: büyük harf beyaz, küçük siyah, "." boş.
// ============================================================
import { Ag } from "../ag.js";
import { efekt } from "../ses.js";
import { sonucGoster } from "./konsol.js";

const BASLANGIC = "rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR";
const SEMBOL = Object.fromEntries(Object.entries({ K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" }).map(([k, v]) => [k, v + "\uFE0E"])); // FE0E: iPad emoji olarak çizmesin
const DEGER = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const beyazMi = (t) => t !== "." && t === t.toUpperCase();
const renk = (t) => (t === "." ? null : beyazMi(t) ? "w" : "b");

// ---------- Kurallar ----------
// d: { tahta, sira: "w"|"b", rok: "KQkq", ep: -1 | kare }
function hamleler(d, sadeceYasal = true) {
  const sonuc = [], T = d.tahta, s = d.sira;
  const ekle = (a, b, ek = {}) => sonuc.push({ a, b, ...ek });
  for (let i = 0; i < 64; i++) {
    const t = T[i];
    if (renk(t) !== s) continue;
    const r = i >> 3, c = i & 7, tip = t.toLowerCase();
    const kay = (dr, dc, tekrar) => {
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const j = rr * 8 + cc, h = T[j];
        if (h === ".") ekle(i, j);
        else { if (renk(h) !== s) ekle(i, j); break; }
        if (!tekrar) break;
        rr += dr; cc += dc;
      }
    };
    if (tip === "p") {
      const yon = s === "w" ? -1 : 1, bas = s === "w" ? 6 : 1, son = s === "w" ? 0 : 7;
      const ileri = i + yon * 8;
      if (ileri >= 0 && ileri < 64 && T[ileri] === ".") {
        ekle(i, ileri, (ileri >> 3) === son ? { terfi: true } : {});
        if (r === bas && T[ileri + yon * 8] === ".") ekle(i, ileri + yon * 8, { cift: true });
      }
      for (const dc of [-1, 1]) {
        const cc = c + dc, rr = r + yon;
        if (cc < 0 || cc > 7 || rr < 0 || rr > 7) continue;
        const j = rr * 8 + cc;
        if (T[j] !== "." && renk(T[j]) !== s) ekle(i, j, rr === son ? { terfi: true } : {});
        if (j === d.ep) ekle(i, j, { gecerken: true });
      }
    }
    if (tip === "n") for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) kay(dr, dc, false);
    if (tip === "b" || tip === "q") for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) kay(dr, dc, true);
    if (tip === "r" || tip === "q") for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) kay(dr, dc, true);
    if (tip === "k") {
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) kay(dr, dc, false);
      // Rok
      const [kisa, uzun, satir] = s === "w" ? ["K", "Q", 7] : ["k", "q", 0];
      const e = satir * 8 + 4;
      if (sadeceYasal && i === e && !tehditte(d, e, s)) {
        if (d.rok.includes(kisa) && T[e + 1] === "." && T[e + 2] === "." && !tehditte(d, e + 1, s) && !tehditte(d, e + 2, s)) ekle(e, e + 2, { rok: "kisa" });
        if (d.rok.includes(uzun) && T[e - 1] === "." && T[e - 2] === "." && T[e - 3] === "." && !tehditte(d, e - 1, s) && !tehditte(d, e - 2, s)) ekle(e, e - 2, { rok: "uzun" });
      }
    }
  }
  if (!sadeceYasal) return sonuc;
  return sonuc.filter((h) => { const y = uygula(d, h); return !sahTehditte(y, s); });
}
function tehditte(d, kare, s) {
  const rakip = { ...d, sira: s === "w" ? "b" : "w", ep: -1 };
  return hamleler(rakip, false).some((h) => h.b === kare);
}
function sahTehditte(d, s) {
  const sah = d.tahta.indexOf(s === "w" ? "K" : "k");
  return tehditte(d, sah, s);
}
function uygula(d, h) {
  const T = d.tahta.split("");
  const t = T[h.a];
  T[h.b] = h.terfi ? (beyazMi(t) ? "Q" : "q") : t;
  T[h.a] = ".";
  if (h.gecerken) T[h.b + (beyazMi(t) ? 8 : -8)] = ".";
  if (h.rok === "kisa") { T[h.a + 1] = T[h.a + 3]; T[h.a + 3] = "."; }
  if (h.rok === "uzun") { T[h.a - 1] = T[h.a - 4]; T[h.a - 4] = "."; }
  let rok = d.rok;
  const sil = (k) => (rok = rok.replace(k, ""));
  if (t === "K") { sil("K"); sil("Q"); } if (t === "k") { sil("k"); sil("q"); }
  for (const [kare, k] of [[63, "K"], [56, "Q"], [7, "k"], [0, "q"]]) if (h.a === kare || h.b === kare) sil(k);
  return { tahta: T.join(""), sira: d.sira === "w" ? "b" : "w", rok, ep: h.cift ? (h.a + h.b) / 2 : -1, son: [h.a, h.b] };
}
function durumu(d) {
  if (hamleler(d).length) return sahTehditte(d, d.sira) ? "sah" : null;
  return sahTehditte(d, d.sira) ? "mat" : "pat";
}

// Bilgisayar: 2 hamle derinlik, malzeme + biraz rastgelelik
function malzeme(d) {
  let p = 0;
  for (const t of d.tahta) if (t !== ".") p += (beyazMi(t) ? 1 : -1) * DEGER[t.toLowerCase()];
  return p;
}
function yapayHamle(d) {
  const isaret = d.sira === "w" ? 1 : -1;
  let enIyi = null, enIyiPuan = -Infinity;
  for (const h of hamleler(d)) {
    const y = uygula(d, h);
    const cevaplar = hamleler(y);
    let puan;
    if (!cevaplar.length) puan = sahTehditte(y, y.sira) ? 1000 : 0;
    else puan = Math.min(...cevaplar.map((c) => isaret * malzeme(uygula(y, c))));
    puan += Math.random() * 0.6;
    if (puan > enIyiPuan) { enIyiPuan = puan; enIyi = h; }
  }
  return enIyi;
}

// ---------- Arayüz ----------
export function satrancBaslat(kok, { rol, yapay, oturum, rakipAd, bitir }) {
  const benim = rol === "ev" ? "w" : "b";
  let d = { tahta: BASLANGIC, sira: "w", rok: "KQkq", ep: -1, son: null };
  let secili = -1, bitti = false;
  kok.innerHTML = `
    <div class="mini-gorev kart satranc-bilgi"></div>
    <div class="satranc"></div>
    <div class="mini-araclar"><button data-s="cik">Pes et / çık</button></div>`;
  const tahtaDiv = kok.querySelector(".satranc"), bilgi = kok.querySelector(".satranc-bilgi");
  const kareler = [];
  for (let g = 0; g < 64; g++) {
    const b = document.createElement("button");
    const i = benim === "w" ? g : 63 - g; // siyah ters görür
    b.dataset.i = i;
    b.className = ((i >> 3) + (i & 7)) % 2 ? "koyu" : "acik";
    b.onclick = (e) => { e.stopPropagation(); tikla(i); };
    tahtaDiv.appendChild(b);
    kareler[i] = b;
  }
  function ciz() {
    const yasal = secili >= 0 ? hamleler(d).filter((h) => h.a === secili).map((h) => h.b) : [];
    for (let i = 0; i < 64; i++) {
      const t = d.tahta[i], b = kareler[i];
      b.textContent = t === "." ? "" : SEMBOL[t];
      b.classList.toggle("beyaz-tas", beyazMi(t));
      b.classList.toggle("secili", i === secili);
      b.classList.toggle("hedef", yasal.includes(i));
      b.classList.toggle("son", !!d.son && d.son.includes(i));
    }
    const dr = durumu(d);
    const siraBende = d.sira === benim;
    bilgi.textContent = bitti ? "Oyun bitti" : `${benim === "w" ? "Beyazsın ♔" : "Siyahsın ♚"} · ${siraBende ? "Sıra sende" : `${rakipAd} düşünüyor…`}${dr === "sah" ? " · ŞAH! ⚠️" : ""}`;
  }
  function hamleYap(h, gonder) {
    const yiyor = d.tahta[h.b] !== "." || h.gecerken;
    d = uygula(d, h);
    efekt(yiyor ? "pop" : "tik");
    secili = -1;
    if (gonder && !yapay) Ag.konsolYaz(oturum, { ...d, ep: d.ep, son: d.son, kim: benim });
    ciz();
    kontrol();
    if (!bitti && yapay && d.sira !== benim) setTimeout(() => { const y = yapayHamle(d); if (y && !bitti) hamleYap(y, false); }, 450);
  }
  function kontrol() {
    const dr = durumu(d);
    if (dr !== "mat" && dr !== "pat") return;
    bitti = true;
    ciz();
    if (dr === "pat") return sonucGoster(kok, "berabere", "Pat! Berabere 🤝", bitir, yapay ? yeniden : null);
    const kazandim = d.sira !== benim;
    sonucGoster(kok, kazandim ? "kazandim" : "kaybettim", kazandim ? "Şah mat! Kazandın 🏆" : `Şah mat… ${rakipAd} kazandı`, bitir, yapay ? yeniden : null);
  }
  function yeniden() { d = { tahta: BASLANGIC, sira: "w", rok: "KQkq", ep: -1, son: null }; bitti = false; secili = -1; ciz(); }
  function tikla(i) {
    if (bitti || d.sira !== benim) return;
    if (secili >= 0) {
      const h = hamleler(d).find((x) => x.a === secili && x.b === i);
      if (h) return hamleYap(h, true);
    }
    secili = renk(d.tahta[i]) === benim ? i : -1;
    if (secili >= 0) efekt("tik");
    ciz();
  }
  let kapat = () => {};
  if (!yapay) {
    kapat = Ag.konsolDinle(oturum, (v) => {
      if (!v || bitti) return;
      if (v.cikti && v.cikti !== benim) { bitti = true; return sonucGoster(kok, "kazandim", `${rakipAd} pes etti, kazandın 🏆`, bitir); }
      if (v.tahta && v.kim !== benim && v.tahta !== d.tahta) {
        const yiyor = v.tahta.replace(/\./g, "").length < d.tahta.replace(/\./g, "").length;
        d = { tahta: v.tahta, sira: v.sira, rok: v.rok ?? "", ep: v.ep ?? -1, son: v.son || null };
        efekt(yiyor ? "pop" : "tik");
        ciz(); kontrol();
      }
    });
  }
  kok.querySelector('[data-s="cik"]').onclick = (e) => {
    e.stopPropagation(); efekt("tik");
    if (!yapay && !bitti) Ag.konsolGuncelle(oturum, { cikti: benim });
    bitti = true; bitir(null);
  };
  ciz();
  return () => kapat();
}

// Testler için
export const _satranc = { hamleler, uygula, durumu, BASLANGIC };

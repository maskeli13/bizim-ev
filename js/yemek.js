// ============================================================
//  YEMEK PİŞİRME 🍳 — Ocağa dokununca rastgele bir tarif gelir.
//  Her adımda kayan imleci yeşil alanda durdur ("Şimdi!").
//  Ne kadar iyi pişirirsen o kadar doyurur ve artan porsiyonlar
//  buzdolabına gider (ikinizin ortak buzdolabı).
// ============================================================
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { ihtiyacEkle } from "./durum.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";

const TARIFLER = [
  { ad: "Menemen", ikon: "🍳", adimlar: ["Biberleri doğra", "Domatesi ekle", "Yumurtayı kır"] },
  { ad: "Makarna", ikon: "🍝", adimlar: ["Suyu kaynat", "Makarnayı at", "Süzgeçten geçir"] },
  { ad: "Mercimek çorbası", ikon: "🥣", adimlar: ["Soğanı kavur", "Mercimeği ekle", "Blenderdan geçir"] },
  { ad: "Kek", ikon: "🎂", adimlar: ["Yumurtayı çırp", "Unu ekle", "Fırından çıkar"] },
  { ad: "Mantı", ikon: "🥟", adimlar: ["Hamuru aç", "İçini koy", "Yoğurdu dök"] },
  { ad: "Pankek", ikon: "🥞", adimlar: ["Hamuru karıştır", "Tavaya dök", "Ters çevir"] },
];

// bitince(yildiz) — yildiz 1..3
export function yemekPisir(sahne, bitince) {
  const tarif = Phaser.Utils.Array.GetRandom(TARIFLER);
  const kok = document.getElementById("mini");
  let adim = 0, isabet = 0, konum = 0, yon = 1, son = performance.now(), dongu = 0, bekle = false;
  let alan = yeniAlan(0);
  sahne.scene.pause();
  kok.hidden = false;
  kok.innerHTML = `
    <div class="mini-gorev kart" id="yemek-baslik"></div>
    <div class="yemek-kutu">
      <div class="yemek-ikon">${tarif.ikon}</div>
      <div class="yemek-cubuk"><div class="yemek-yesil"></div><div class="yemek-imlec"></div></div>
      <div class="yemek-adimlar"></div>
    </div>
    <div class="mini-araclar"><button class="yemek-simdi">Şimdi! 👆</button><button class="yemek-vazgec">Vazgeç</button></div>`;
  const $ = (s) => kok.querySelector(s);
  const ciz = () => {
    $("#yemek-baslik").textContent = `${tarif.ikon} ${tarif.ad} · ${adim + 1}/3: ${tarif.adimlar[adim]}`;
    $(".yemek-yesil").style.left = `${alan.sol * 100}%`;
    $(".yemek-yesil").style.width = `${alan.gen * 100}%`;
    $(".yemek-adimlar").textContent = tarif.adimlar.map((a, i) => (i < adim ? (sonuclar[i] ? "✅" : "❌") : i === adim ? "👉" : "⬜") + " " + a).join("   ");
  };
  const sonuclar = [];
  function yeniAlan(i) { const gen = [0.26, 0.2, 0.15][i]; return { sol: 0.1 + Math.random() * (0.8 - gen), gen }; }
  const kare = (t) => {
    const dt = Math.min(50, t - son); son = t;
    if (!bekle) {
      const hiz = 0.0007 + adim * 0.00022;
      konum += yon * hiz * dt;
      if (konum >= 1) { konum = 1; yon = -1; } else if (konum <= 0) { konum = 0; yon = 1; }
      $(".yemek-imlec").style.left = `${konum * 100}%`;
    }
    dongu = requestAnimationFrame(kare);
  };
  const kapat = () => { cancelAnimationFrame(dongu); kok.hidden = true; kok.innerHTML = ""; sahne.scene.resume(); };
  $(".yemek-simdi").onclick = (e) => {
    e.stopPropagation();
    if (bekle) return;
    const iyi = konum >= alan.sol && konum <= alan.sol + alan.gen;
    sonuclar.push(iyi);
    if (iyi) isabet++;
    efekt(iyi ? "tamam" : "hata");
    $(".yemek-ikon").classList.remove("zipla"); void $(".yemek-ikon").offsetWidth; $(".yemek-ikon").classList.add("zipla");
    adim++;
    if (adim >= 3) {
      bekle = true;
      ciz2();
      return setTimeout(() => sonuc(), 500);
    }
    bekle = true;
    setTimeout(() => { alan = yeniAlan(adim); bekle = false; ciz(); }, 450);
    ciz2();
  };
  const ciz2 = () => { $(".yemek-adimlar").textContent = tarif.adimlar.map((a, i) => (i < sonuclar.length ? (sonuclar[i] ? "✅" : "❌") : i === adim ? "👉" : "⬜") + " " + a).join("   "); };
  $(".yemek-vazgec").onclick = (e) => { e.stopPropagation(); efekt("tik"); kapat(); };
  const sonuc = () => {
    cancelAnimationFrame(dongu);
    const yildiz = Math.max(1, isabet);
    const porsiyon = isabet; // 0-3 porsiyon buzdolabına
    kok.innerHTML = `
      <div class="mini-sonuc">
        <div class="mini-yildiz">${"⭐".repeat(yildiz)}${"☆".repeat(3 - yildiz)}</div>
        <div style="font-size:42px">${tarif.ikon}</div>
        <div>${isabet === 3 ? `Şef gibi ${tarif.ad.toLowerCase()}! Mis gibi kokuyor 😍` : isabet === 2 ? `Güzel bir ${tarif.ad.toLowerCase()} oldu 😋` : isabet === 1 ? `Biraz yandı ama yenir 😅` : `Eyvah, yandı 🔥 Yine de karnını doyurur`}</div>
        <div>${porsiyon ? `Artanlar buzdolabına: +${porsiyon} öğün 🧊` : "Artan olmadı"}</div>
        <div class="dugmeler"><button data-s="ye">Afiyet olsun 🍽️</button></div>
      </div>`;
    kok.querySelector('[data-s="ye"]').onclick = (e) => {
      e.stopPropagation();
      efekt("tik");
      if (porsiyon) { OrtakDurum.veri.esyalar.yiyecek = (OrtakDurum.veri.esyalar.yiyecek || 0) + porsiyon; ortakKaydet(); }
      ihtiyacEkle({ mutluluk: isabet * 3 });
      kok.hidden = true; kok.innerHTML = "";
      sahne.scene.resume();
      bitince(yildiz);
    };
  };
  ciz();
  dongu = requestAnimationFrame(kare);
}

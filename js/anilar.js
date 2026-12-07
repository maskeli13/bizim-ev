// ============================================================
//  ANI DEFTERİ 📖 — Birlikte yaşadığınız "ilk"ler
//
//  İlk sarılma, ilk mektup, bebeğin doğumu... Her biri bir kez
//  deftere yazılır (tarihiyle). Ayarlar → "Anı defterimiz".
//  Henüz yaşanmamış anılar "???" olarak görünür.
//  Yeni anı eklemek için ANILAR'a bir satır, ilgili yere
//  aniKaydet("kimlik") ekle.
// ============================================================
import { Durum, benimAd, partnerAd } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { gorevIlerle } from "./gorevler.js";

export const ANILAR = [
  { id: "saril", ikon: "🤗", baslik: "İlk sarılma" },
  { id: "opucuk", ikon: "💋", baslik: "İlk öpücük" },
  { id: "dans", ikon: "💃", baslik: "İlk dans" },
  { id: "cicek", ikon: "💐", baslik: "İlk çiçek" },
  { id: "cikolata", ikon: "🍫", baslik: "İlk çikolata" },
  { id: "kahve", ikon: "☕", baslik: "İlk ısmarlanan kahve" },
  { id: "mektup", ikon: "💌", baslik: "İlk mektup" },
  { id: "foto", ikon: "🖼️", baslik: "Duvardaki ilk fotoğraf" },
  { id: "sinema", ikon: "🎬", baslik: "Birlikte ilk film" },
  { id: "evcil", ikon: "🐾", baslik: "Ailenin tüylü üyesi" },
  { id: "maas", ikon: "💰", baslik: "İlk maaş" },
  { id: "mobilya", ikon: "🛋️", baslik: "Eve ilk eşya" },
  { id: "araba", ikon: "🚗", baslik: "İlk araba" },
  { id: "ev", ikon: "🏡", baslik: "Yeni ev" },
  { id: "hamilelik", ikon: "🤰", baslik: "Bebek yolda!" },
  { id: "bebek", ikon: "👶", baslik: "Bebeğimiz doğdu" },
  { id: "ilkAdim", ikon: "🚶", baslik: "İlk adımlar" },
  { id: "cocuk", ikon: "🧒", baslik: "Kocaman oldu" },
  { id: "hasat", ikon: "🧺", baslik: "Bahçeden ilk hasat" },
  { id: "tarla", ikon: "🌾", baslik: "İlk tarlamızı aldık" },
  { id: "balik", ikon: "🎣", baslik: "İlk balık" },
  { id: "kar", ikon: "❄️", baslik: "İlk kar" },
  { id: "yildiz", ikon: "🌠", baslik: "Kayan yıldıza dilek" },
  { id: "konsol", ikon: "🎮", baslik: "İlk oyun gecesi" },
  { id: "sevgililer", ikon: "💝", baslik: "Sevgililer Günü" },
  { id: "teklif", ikon: "💍", baslik: "Evlenme teklifi" },
];

const defter = () => (OrtakDurum.veri.anilar ||= {});

// Bir anıyı (ilk kez yaşanıyorsa) deftere yaz
export function aniKaydet(id, detay = "") {
  gorevIlerle(id); // günlük görev ilerlemesi (her olayda)
  if (defter()[id]) return false;
  const a = ANILAR.find((x) => x.id === id);
  if (!a) return false;
  defter()[id] = { zaman: Date.now(), kim: Durum.benimId, ...(detay ? { detay } : {}) };
  ortakKaydet();
  setTimeout(() => { efekt("sayfa"); UI.bildirim(`📖 Anı defterine yazıldı: ${a.ikon} ${a.baslik}`); }, 1600);
  return true;
}

export function aniDefteriAc() {
  const d = defter();
  const liste = $("#anilar-liste");
  liste.innerHTML = "";
  const yasanan = ANILAR.filter((a) => d[a.id]).sort((x, y) => d[x.id].zaman - d[y.id].zaman);
  const kalan = ANILAR.filter((a) => !d[a.id]);
  for (const a of yasanan) {
    const k = d[a.id];
    const kim = k.kim === Durum.benimId ? benimAd() : partnerAd();
    const li = document.createElement("li");
    li.innerHTML = `<span class="ani-ikon"></span><span class="ani-metin"><b></b><small></small></span>`;
    li.querySelector(".ani-ikon").textContent = a.ikon;
    li.querySelector("b").textContent = a.baslik + (k.detay ? ` · ${k.detay}` : "");
    li.querySelector("small").textContent = `${new Date(k.zaman).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} · ${kim}`;
    liste.appendChild(li);
  }
  for (const a of kalan) {
    const li = document.createElement("li");
    li.className = "kilitli";
    li.innerHTML = `<span class="ani-ikon">❔</span><span class="ani-metin"><b>???</b><small>Henüz yaşanmadı</small></span>`;
    liste.appendChild(li);
  }
  $("#anilar-sayac").textContent = `${yasanan.length} / ${ANILAR.length} anı`;
  $("#anilar").hidden = false;
  $("#anilar-kapat").onclick = () => { efekt("tik"); $("#anilar").hidden = true; };
  efekt("sayfa");
}

function $(s) { return document.querySelector(s); }

// (14 Şubat anısı sevgililer.js'te yazılır)
export function ozelGunKontrol() {}

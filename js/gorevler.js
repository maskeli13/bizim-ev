// ============================================================
//  GÜNLÜK GÖREVLER 📋 — Her gün her oyuncuya 3 küçük görev.
//  Görev tamamlanınca ödül parası hemen gelir. Görevler tarihe ve
//  oyuncuya göre seçilir (gün boyu aynı kalır, ertesi gün yenilenir).
//  İlerleme: gorevIlerle("saril") gibi çağrılarla (anilar.js'deki
//  aniKaydet her olayda bunu da çağırır).
// ============================================================
import { Durum, paraEkle, durumKaydet, partnerAd, yonelme } from "./durum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { yanGorevSecenekleri } from "./yanGorev.js";
import { hikayeOlay, hikayeSecenekleri } from "./hikaye.js";

export const GOREVLER = [
  { id: "saril", yazi: () => `${partnerAd()} ile sarıl 🤗`, hedef: 1, odul: 40 },
  { id: "opucuk", yazi: () => `${yonelme(partnerAd())} öpücük ver 💋`, hedef: 1, odul: 40 },
  { id: "dans", yazi: () => `${partnerAd()} ile dans et 💃`, hedef: 1, odul: 50 },
  { id: "maas", yazi: () => "İşte 3 müşteri/sipariş bitir 💼", hedef: 3, odul: 120 },
  { id: "balik", yazi: () => "Gölde 2 balık tut 🎣", hedef: 2, odul: 80 },
  { id: "hasat", yazi: () => "Bahçeden hasat yap 🧺", hedef: 1, odul: 60 },
  { id: "sula", yazi: () => "Bahçeyi sula 💧", hedef: 1, odul: 40 },
  { id: "mektup", yazi: () => `${yonelme(partnerAd())} mektup yaz 💌`, hedef: 1, odul: 60 },
  { id: "kahve", yazi: () => `${yonelme(partnerAd())} kahve ısmarla ☕`, hedef: 1, odul: 50 },
  { id: "cicek", yazi: () => `${yonelme(partnerAd())} çiçek ver 💐`, hedef: 1, odul: 60 },
  { id: "mama", yazi: () => "Evcil hayvanına mama ver 🍖", hedef: 1, odul: 40 },
  { id: "sinema", yazi: () => "Birlikte sinemada film izle 🎬", hedef: 1, odul: 70 },
];

const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

function karisik(tohum) {
  let h = 2166136261;
  for (const c of tohum) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}

// Bugünün görevleri (kayıt yoksa ya da gün değiştiyse yeniden seçilir)
export function bugununGorevleri() {
  const k = Durum.kayit;
  if (k.gorevler?.gun !== bugun()) {
    const r = karisik(bugun() + Durum.benimId);
    const havuz = GOREVLER.map((g) => g.id).sort(() => r() - 0.5);
    // Sevgiliyle bir görev mutlaka olsun
    const sevgi = havuz.find((id) => ["saril", "opucuk", "dans"].includes(id));
    const secilen = [sevgi, ...havuz.filter((id) => id !== sevgi).slice(0, 2)];
    k.gorevler = { gun: bugun(), liste: secilen, ilerleme: {} };
  }
  return k.gorevler;
}

export function gorevIlerle(id) {
  if (!Durum.kayit) return;
  hikayeOlay(id);
  const g = bugununGorevleri();
  if (!g.liste.includes(id)) return;
  const tanim = GOREVLER.find((x) => x.id === id);
  const once = g.ilerleme[id] || 0;
  if (once >= tanim.hedef) return;
  g.ilerleme[id] = once + 1;
  if (g.ilerleme[id] >= tanim.hedef) {
    paraEkle(tanim.odul);
    const hepsi = g.liste.every((x) => (g.ilerleme[x] || 0) >= GOREVLER.find((t) => t.id === x).hedef);
    if (hepsi) paraEkle(100);
    setTimeout(() => {
      efekt("tamam");
      UI.bildirim(`📋 Görev tamam: ${tanim.yazi()} +${tanim.odul} ₺${hepsi ? " · Bugünün hepsi bitti, bonus +100 ₺ 🎉" : ""}`);
    }, 900);
  }
  durumKaydet();
  Ag.kayitGonder(Durum.kayit);
  gorevRozetiGuncelle();
}

export function gorevleriAc() {
  const g = bugununGorevleri();
  let biten = 0;
  const satirlar = g.liste.map((id) => {
    const t = GOREVLER.find((x) => x.id === id);
    const n = Math.min(g.ilerleme[id] || 0, t.hedef);
    if (n >= t.hedef) biten++;
    return { yazi: `${n >= t.hedef ? "✅" : "⬜"} ${t.yazi()}${t.hedef > 1 ? ` (${n}/${t.hedef})` : ""} · ${t.odul} ₺`, fn: () => {} };
  });
  efekt("sayfa");
  const yan = yanGorevSecenekleri(gorevleriAc);
  UI.menuAc(`📋 Görevler · Günlük: ${biten}/3 · Hepsini bitirirsen +100 ₺ bonus`, [...hikayeSecenekleri(), ...yan, ...satirlar]);
}

export function gorevRozetiGuncelle() {
  const r = document.getElementById("gorev-rozet");
  if (!r || !Durum.kayit) return;
  const g = bugununGorevleri();
  const kalan = g.liste.filter((id) => (g.ilerleme[id] || 0) < GOREVLER.find((t) => t.id === id).hedef).length;
  r.textContent = kalan ? String(kalan) : "✓";
  r.classList.toggle("bitti", !kalan);
}

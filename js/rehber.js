// ============================================================
//  REHBER — İlk açılışta "Nasıl oynanır?" kartları
//  (Ayarlar → Nasıl oynanır ile tekrar açılır)
//  Kart eklemek / yazıları değiştirmek için KARTLAR'ı düzenle.
// ============================================================
import { depo, benimAd, partnerAd } from "./durum.js";
import { efekt } from "./ses.js";

const KARTLAR = () => [
  { ikon: "💕", baslik: `Hoş geldin ${benimAd()}!`, metin: `Burası ${partnerAd()} ile ikinizin evi. Birlikte yaşayın, gezin, çalışın, eğlenin.` },
  { ikon: "👆", baslik: "Nasıl yürünür?", metin: "Bir yere dokun, oraya yürürsün. Basılı tutup sürüklersen joystick gibi kullanırsın. Eşyalara dokununca kullanırsın. Sağ alttaki 🏃 ile koşar, ⤴️ ile zıplarsın (biraz yorar). Bilgisayarda Shift koşturur, Boşluk zıplatır." },
  { ikon: "💗", baslik: "Sevgilin", metin: `${partnerAd()} karakterine dokun: sarıl, öp, dans et, çiçek ver. Üstteki barlar açlık, enerji, mutluluk ve sevgi.` },
  { ikon: "🏙️", baslik: "Şehir", metin: "Kapıdan çık: market, kafe, AVM, sinema, dişçi, galeri. Bahçeye sebze ek, posta kutusundan mektup yaz." },
  { ikon: "💼", baslik: "Para kazan", metin: "Dişçi, kafe (barista) ya da marketin çiçek tezgahında (çiçekçi) işe başvur, mini oyunla para kazan." },
  { ikon: "📖", baslik: "Anılarınız", metin: `Birlikte yaşadığınız ilkler anı defterine yazılır. ⚙️ → Anı defterimiz. İyi eğlenceler 💝` },
];

const $ = (s) => document.querySelector(s);

export function rehberAc() {
  const kartlar = KARTLAR();
  let i = 0;
  const goster = () => {
    const k = kartlar[i];
    $("#rehber-ikon").textContent = k.ikon;
    $("#rehber-baslik").textContent = k.baslik;
    $("#rehber-metin").textContent = k.metin;
    $("#rehber-noktalar").textContent = kartlar.map((_, j) => (j === i ? "●" : "○")).join(" ");
    $("#rehber-geri").disabled = i === 0;
    $("#rehber-ileri").textContent = i === kartlar.length - 1 ? "Başlayalım! 💕" : "İleri ▶";
  };
  const kapat = () => { $("#rehber").hidden = true; depo.yaz("rehberGoruldu", "1"); };
  $("#rehber-geri").onclick = () => { efekt("tik"); if (i > 0) { i--; goster(); } };
  $("#rehber-ileri").onclick = () => { efekt("tik"); if (i < kartlar.length - 1) { i++; goster(); } else { efekt("tamam"); kapat(); } };
  $("#rehber-gec").onclick = () => { efekt("tik"); kapat(); };
  $("#rehber").hidden = false;
  goster();
}

export function ilkAcilisRehberi() {
  if (!depo.al("rehberGoruldu")) setTimeout(rehberAc, 900);
}

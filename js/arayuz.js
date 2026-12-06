// ============================================================
//  ARAYÜZ — Ekrandaki HTML parçaları: ihtiyaç barları,
//  bildirimler, sevgiliye dokununca açılan menü, karakter seçimi
// ============================================================
import { AYARLAR } from "./ayarlar.js";

const $ = (secici) => document.querySelector(secici);

// localStorage bazı tarayıcılarda (gizli sekme vb.) hata verebilir; güvenli sarmalayıcı
export const depo = {
  al: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  yaz: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  sil: (k) => { try { localStorage.removeItem(k); } catch {} },
};

// "Kim oynuyor?" ekranı. Seçim telefonda/iPad'de hatırlanır.
export function karakterSec() {
  return new Promise((coz) => {
    // Adres çubuğunda ?oyuncu=oyuncu2 yazarsan o karakterle açılır (test için kullanışlı)
    const param = new URLSearchParams(location.search).get("oyuncu");
    if (param && AYARLAR.karakterler[param]) return coz(param);
    const kayitli = depo.al("benimId");
    if (kayitli && AYARLAR.karakterler[kayitli]) return coz(kayitli);
    const ekran = $("#secim");
    ekran.hidden = false;
    for (const [id, k] of Object.entries(AYARLAR.karakterler)) {
      const dugme = document.createElement("button");
      dugme.textContent = k.ad;
      dugme.style.background = k.renkler.tisort;
      dugme.onclick = () => {
        depo.yaz("benimId", id);
        ekran.hidden = true;
        coz(id);
      };
      $("#secim-dugmeleri").appendChild(dugme);
    }
  });
}

// İhtiyaç barlarını güncelle (0-100)
export function barlariGuncelle(ihtiyac) {
  for (const [ad, deger] of Object.entries(ihtiyac)) {
    const bar = document.querySelector(`.bar[data-ihtiyac="${ad}"]`);
    if (!bar) continue;
    bar.querySelector(".dolgu").style.width = `${deger}%`;
    bar.classList.toggle("dusuk", deger < 25);
  }
}

// Sevgilinin çevrimiçi durumu
export function partnerDurumu(metin, cevrimici) {
  const el = $("#partner-durum");
  el.textContent = metin;
  el.classList.toggle("cevrimici", cevrimici);
}

// Kısa süreli bildirim balonu
let bildirimZamanlayici;
export function bildirim(metin) {
  const el = $("#bildirim");
  el.textContent = metin;
  el.classList.add("gorunur");
  clearTimeout(bildirimZamanlayici);
  bildirimZamanlayici = setTimeout(() => el.classList.remove("gorunur"), 2800);
}

// Sevgiliye dokununca açılan seçenekler
// secenekler: [{ yazi: "Sarıl 🤗", fn: () => {...} }, ...]
export function menuAc(secenekler) {
  const menu = $("#menu");
  menu.innerHTML = "";
  for (const s of [...secenekler, { yazi: "Vazgeç", fn: () => {} }]) {
    const d = document.createElement("button");
    d.textContent = s.yazi;
    d.onclick = (e) => {
      e.stopPropagation();
      menu.hidden = true;
      s.fn();
    };
    menu.appendChild(d);
  }
  menu.hidden = false;
}

// Ayarlar düğmesi: karakter değiştir (yanlışlıkla basılmasın diye iki kez dokun)
export function ayarDugmesi() {
  let onay = false;
  $("#degistir").onclick = () => {
    if (!onay) {
      onay = true;
      bildirim("Karakter değiştirmek için ⚙️'ye tekrar dokun");
      setTimeout(() => (onay = false), 3000);
      return;
    }
    depo.sil("benimId");
    location.href = location.pathname; // ?oyuncu=... varsa da temizle
  };
}

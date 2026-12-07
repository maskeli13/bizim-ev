// ============================================================
//  ARAYÜZ — Ekrandaki HTML parçaları: barlar, para, ayarlar,
//  bildirimler, menüler, konuşma balonları, gardırop
// ============================================================
import { AYARLAR } from "./ayarlar.js";
import { Durum, depo, sesAyariKaydet, durumKaydet, paraEkle } from "./durum.js";
import { sesSeviyesi, efekt } from "./ses.js";
import { onizlemeCiz } from "./grafik/sayfaKarakter.js";

const $ = (s) => document.querySelector(s);

// ---------- Karakter seçimi ----------
export function karakterSec() {
  return new Promise((coz) => {
    const param = new URLSearchParams(location.search).get("oyuncu");
    if (param && AYARLAR.karakterler[param]) return coz(param);
    const kayitli = depo.al("benimId");
    if (kayitli && AYARLAR.karakterler[kayitli]) return coz(kayitli);
    const ekran = $("#secim");
    ekran.hidden = false;
    for (const [id, k] of Object.entries(AYARLAR.karakterler)) {
      const d = document.createElement("button");
      const c = document.createElement("canvas");
      c.width = 16; c.height = 32; c.className = "onizleme";
      onizlemeCiz(c, k.gorunum);
      d.append(c, k.ad);
      d.onclick = () => { depo.yaz("benimId", id); ekran.hidden = true; coz(id); };
      $("#secim-dugmeleri").appendChild(d);
    }
  });
}

// ---------- Üst bilgi çubuğu ----------
export function hudGoster() { $("#hud").hidden = false; }

export function barlariGuncelle(ihtiyac, para) {
  for (const [ad, deger] of Object.entries(ihtiyac)) {
    const bar = document.querySelector(`.bar[data-ihtiyac="${ad}"]`);
    if (!bar) continue;
    bar.querySelector(".dolgu").style.width = `${deger}%`;
    bar.classList.toggle("dusuk", deger < 25);
  }
  $("#para").textContent = `${Number(para).toLocaleString("tr-TR")} ₺`;
}

export function haritaAdi(ad) { $("#harita-adi").textContent = ad; }

export function partnerDurumu(metin, cevrimici) {
  const el = $("#partner-durum");
  el.textContent = metin;
  el.classList.toggle("cevrimici", cevrimici);
}

// ---------- Bildirim ----------
let bz;
export function bildirim(metin) {
  const el = $("#bildirim");
  el.textContent = metin;
  el.classList.add("gorunur");
  clearTimeout(bz);
  bz = setTimeout(() => el.classList.remove("gorunur"), 2800);
}

// ---------- Seçenek menüsü ----------
// Seçenek menüsü: her seçenek ikonlu bir kart; fiyat varsa sağda rozet.
// Yazıdaki ilk emoji ikon olur, "— 50 ₺" kısmı rozete taşınır (çağıranlar düz metin vermeye devam eder).
const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu;
function secenekParcala(yazi) {
  const ikon = (yazi.match(EMOJI) || [])[0] || "";
  let fiyat = "";
  let metin = yazi.replace(/\s*[—-]\s*([\d.,]+\s*₺)\s*/, (_, f) => { fiyat = f; return " "; });
  metin = metin.replace(EMOJI, "").replace(/\s{2,}/g, " ").replace(/\s+([·,)])/g, "$1").trim();
  return { ikon, metin: metin || yazi, fiyat };
}
export function menuAc(baslik, secenekler, vazgec) {
  const menu = $("#menu");
  menu.innerHTML = "";
  if (baslik) {
    const b = document.createElement("div");
    b.className = "menu-baslik";
    // "Başlık · açıklama" ya da "Başlık — açıklama" ise iki satıra böl
    const [ust, ...alt] = baslik.split(/ · | — (?=\D)/);
    const u = document.createElement("div"); u.textContent = ust; b.appendChild(u);
    if (alt.length) { const a = document.createElement("small"); a.textContent = alt.join(" · "); b.appendChild(a); }
    menu.appendChild(b);
  }
  const liste = document.createElement("div");
  liste.className = "menu-liste" + (secenekler.length > 5 ? " cok" : "");
  menu.appendChild(liste);
  const kapat = (fn) => (e) => { e.stopPropagation(); efekt("tik"); menu.hidden = true; fn(); };
  for (const s of secenekler) {
    const d = document.createElement("button");
    d.className = "menu-secenek";
    const { ikon, metin, fiyat } = secenekParcala(s.yazi);
    d.innerHTML = `<span class="ms-ikon"></span><span class="ms-metin"></span>${fiyat ? '<span class="ms-fiyat"></span>' : ""}`;
    if (s.resim) { const im = document.createElement("img"); im.src = s.resim; im.alt = ""; d.querySelector(".ms-ikon").appendChild(im); }
    else d.querySelector(".ms-ikon").textContent = ikon;
    d.querySelector(".ms-metin").textContent = metin;
    if (fiyat) d.querySelector(".ms-fiyat").textContent = fiyat;
    if (/✓|✅/.test(s.yazi)) d.classList.add("tamam");
    d.onclick = kapat(s.fn);
    liste.appendChild(d);
  }
  const v = document.createElement("button");
  v.className = "menu-vazgec";
  v.textContent = "Vazgeç";
  v.onclick = kapat(() => vazgec?.());
  menu.appendChild(v);
  menu.hidden = false;
  menu.classList.remove("acil"); void menu.offsetWidth; menu.classList.add("acil");
  menu.scrollTop = 0;
}
export const menuKapat = () => ($("#menu").hidden = true);

// ---------- Konuşma balonu (NPC'ler için) ----------
export function konusma(ekranX, ekranY, metin) {
  const b = document.createElement("div");
  b.className = "balon";
  b.textContent = metin;
  b.style.left = `${ekranX}px`;
  b.style.top = `${ekranY}px`;
  document.body.appendChild(b);
  setTimeout(() => b.classList.add("kayboluyor"), 2600);
  setTimeout(() => b.remove(), 3000);
}

// ---------- Ayarlar paneli ----------
export function ayarlarHazirla() {
  const panel = $("#ayarlar");
  $("#ayar-dugmesi").onclick = () => { efekt("tik"); panel.hidden = !panel.hidden; };
  $("#ayar-kapat").onclick = () => { efekt("tik"); panel.hidden = true; };

  const muzik = $("#ayar-muzik"), efektS = $("#ayar-efekt");
  muzik.value = Durum.ses.muzik * 100;
  efektS.value = Durum.ses.efekt * 100;
  const uygula = () => {
    Durum.ses = { muzik: muzik.value / 100, efekt: efektS.value / 100 };
    sesSeviyesi(Durum.ses.muzik, Durum.ses.efekt);
    sesAyariKaydet();
  };
  muzik.oninput = uygula;
  efektS.oninput = uygula;
  efektS.onchange = () => efekt("tik");
  uygula();

  // Tam ekran (iPad'de "Ana Ekrana Ekle" ile açınca zaten tam ekrandır)
  $("#ayar-tamekran").onclick = () => {
    const el = document.documentElement;
    const tamEkranda = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (tamEkranda) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (el.requestFullscreen) el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else bildirim("Tam ekran için: Paylaş → Ana Ekrana Ekle 📲");
    } catch { bildirim("Tam ekran için: Paylaş → Ana Ekrana Ekle 📲"); }
  };

  let onay = false;
  $("#ayar-karakter").onclick = () => {
    if (!onay) { onay = true; bildirim("Emin misin? Tekrar dokun"); setTimeout(() => (onay = false), 3000); return; }
    depo.sil("benimId");
    location.href = location.pathname;
  };
}

// ---------- Gardırop ----------
// null = karakter sayfasındaki asıl renk
const SECENEKLER = {
  "Saç rengi": ["sac", [null, "#2a2230", "#4a3226", "#7a4a2a", "#b0412e", "#c98b3a", "#e8d27a", "#9a9a9a", "#e88fb8"]],
  "Üst rengi": ["ust", [null, "#3f7fd9", "#e0607e", "#5fb35f", "#e8c03f", "#8a5fd0", "#ff8f40", "#4ab3a8", "#e8e8e8", "#444455", "#b03a48"]],
  "Ten": ["ten", [null, "#f2c79b", "#e0ac7e", "#c68a5c", "#8d5a3b"]],
};
const yolAl = (o, yol) => yol.split(".").reduce((a, k) => a[k], o);
const yolYaz = (o, yol, v) => { const k = yol.split("."); k.slice(0, -1).reduce((a, x) => a[x], o)[k.at(-1)] = v; };

export const RENK_FIYATI = 80;
// Sahip olunan saç / üst renkleri (Durum.kayit.dolap). Başta asıl renk + ilk ikisi.
function dolap() {
  const d = (Durum.kayit.dolap ||= {});
  for (const [yol, degerler] of Object.values(SECENEKLER)) if (yol !== "ten") d[yol] ||= degerler.slice(0, 3);
  return d;
}
const sahipMi = (yol, v) => yol === "ten" || dolap()[yol].includes(v);

// magaza: true ise AVM kıyafet dükkanı (kilitli renkler satın alınır)
export function gardiropAc(gorunum, kaydet, magaza = false) {
  const panel = $("#gardirop");
  panel.querySelector("h2").textContent = magaza ? `Kıyafet dükkanı 🛍️ Yeni renk ${RENK_FIYATI} ₺` : "Gardırop";
  const g = structuredClone(gorunum);
  const onizleme = $("#gardirop-onizleme");
  const govde = $("#gardirop-secenekler");
  const ciz = () => onizlemeCiz(onizleme, g);
  govde.innerHTML = "";
  for (const [baslik, [yol, degerler, adlar]] of Object.entries(SECENEKLER)) {
    const satir = document.createElement("div");
    satir.className = "gsatir";
    satir.innerHTML = `<span>${baslik}</span>`;
    const kutu = document.createElement("div");
    degerler.forEach((v, i) => {
      const d = document.createElement("button");
      if (adlar) d.textContent = adlar[i];
      else if (v === null) d.textContent = "Asıl";
      else { d.className = "renk"; d.style.background = v; }
      const kilitle = () => { const k = !sahipMi(yol, v); d.classList.toggle("kilitli", k); if (v !== null && !adlar) d.textContent = k ? "🔒" : ""; };
      kilitle();
      const sec = () => kutu.querySelectorAll("button").forEach((b, j) => b.classList.toggle("secili", degerler[j] === yolAl(g, yol)));
      d.onclick = () => {
        if (!sahipMi(yol, v)) {
          if (!magaza) { efekt("hata"); return bildirim(`Bu renk AVM'deki kıyafet dükkanında (${RENK_FIYATI} ₺) 🛍️`); }
          if (Durum.kayit.para < RENK_FIYATI) { efekt("hata"); return bildirim(`Paran yetmiyor 💸 (${RENK_FIYATI} ₺)`); }
          paraEkle(-RENK_FIYATI);
          dolap()[yol].push(v);
          durumKaydet();
          barlariGuncelle(Durum.kayit.ihtiyac, Durum.kayit.para);
          efekt("para");
          bildirim("Satın aldın 🛍️ Artık gardırobunda da var");
          kilitle();
        } else efekt("tik");
        yolYaz(g, yol, v); sec(); ciz();
      };
      kutu.appendChild(d);
      queueMicrotask(sec);
    });
    satir.appendChild(kutu);
    govde.appendChild(satir);
  }
  ciz();
  $("#gardirop-tamam").onclick = () => { efekt("tamam"); panel.hidden = true; kaydet(g); };
  $("#gardirop-iptal").onclick = () => { efekt("tik"); panel.hidden = true; };
  panel.hidden = false;
}

// ---------- Yazı sorma (isim, link...) ----------
// Promise döner: yazılan metin ya da vazgeçilirse null
export function metinSor(baslik, aciklama = "", varsayilan = "", { cokSatir = false, enFazla = 40 } = {}) {
  return new Promise((coz) => {
    const panel = $("#soru"), tek = $("#soru-girdi"), cok = $("#soru-alan");
    const girdi = cokSatir ? cok : tek;
    tek.hidden = cokSatir; cok.hidden = !cokSatir;
    $("#soru-baslik").textContent = baslik;
    $("#soru-aciklama").textContent = aciklama;
    $("#soru-aciklama").hidden = !aciklama;
    girdi.value = varsayilan;
    girdi.maxLength = enFazla;
    const bitir = (deger) => { panel.hidden = true; girdi.onkeydown = null; coz(deger); };
    $("#soru-tamam").onclick = () => { efekt("tamam"); bitir(girdi.value.trim() || null); };
    $("#soru-iptal").onclick = () => { efekt("tik"); bitir(null); };
    girdi.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter" && !cokSatir) $("#soru-tamam").click(); };
    panel.hidden = false;
    setTimeout(() => girdi.focus(), 50);
  });
}

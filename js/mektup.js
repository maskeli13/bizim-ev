// ============================================================
//  MEKTUPLAR — Evin önündeki posta kutusu 💌
//
//  Birbirinize mektup yazabilirsiniz. Mektuplar ortak durumda
//  saklanır (Firebase), oyun kapalıyken gelse bile açınca görünür.
//  Yeni mektup gelince posta kutusunun bayrağı kalkar ve üst
//  çubukta 💌 belirir: dokununca okursun.
// ============================================================
import { Durum, benimAd, partnerAd, yonelme, ayrilma, ihtiyacEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { sekillerdenDoku, kutu } from "./grafik/evCiz.js";
import { KONTUR } from "./grafik/renk.js";
import { aniKaydet } from "./anilar.js";

const EN_FAZLA_MEKTUP = 60;
const $ = (s) => document.querySelector(s);

// Yerel modda (internet yokken) sevgilin yerine yapay zeka cevap yazar
const YAPAY_CEVAPLAR = [
  "Mektubunu okuyunca gülümsedim 🥰 Seni çok seviyorum!",
  "Aww 💕 Bunu yazman ne kadar tatlı. Akşam sinemaya gidelim mi? 🎬",
  "Sen benim en sevdiğim insansın, biliyorsun değil mi? 💗",
  "Mektubun kalbimi ısıttı ☀️ Bugün sana kahve ısmarlıyorum ☕",
  "Seninle bu evde yaşamak çok güzel 🏡💞",
];

// ---------- Posta kutusu görselleri ----------
export function mektupDokulari(sahne) {
  const govde = (bayrak) => [
    [5, 12, 3, 12, KONTUR], [6, 12, 1, 12, "#8a5a3a"], // direk
    ...kutu(0, 2, 13, 11, "#4a7ad0"),
    [1, 3, 11, 2, "#7aa0e8"],
    [2, 7, 9, 1, KONTUR], // ağız
    ...(bayrak
      ? [[12, 0, 2, 9, KONTUR], [13, 0, 5, 4, KONTUR], [13, 1, 4, 2, "#e0304a"]] // bayrak kalkık
      : [[12, 6, 6, 2, KONTUR], [13, 6, 4, 1, "#e0304a"]]), // bayrak inik
  ];
  sekillerdenDoku(sahne, "postaKutusu", 18, 24, govde(false));
  sekillerdenDoku(sahne, "postaKutusuDolu", 18, 24, govde(true));
}

const mektuplar = () => (OrtakDurum.veri.mektuplar ||= []);
const banaGelen = () => mektuplar().filter((m) => m.kime === Durum.benimId);
const acik = (m) => !m.acilis || m.acilis <= Date.now();
export const okunmamisSayisi = () => banaGelen().filter((m) => !m.okundu && acik(m)).length;

// Bir sonraki 14 Şubat (gece 00:00, cihaz saatiyle)
export function sevgililerGunu() {
  const simdi = new Date();
  let t = new Date(simdi.getFullYear(), 1, 14);
  if (simdi >= new Date(simdi.getFullYear(), 1, 15)) t = new Date(simdi.getFullYear() + 1, 1, 14);
  return t.getTime();
}
const kalanGun = (t) => Math.max(0, Math.ceil((t - Date.now()) / 86400000));

// ---------- Yazma ----------
export async function mektupYaz(sahne, cevapMi = false) {
  const metin = await UI.metinSor(
    cevapMi ? `${yonelme(partnerAd())} cevap yaz ✍️` : `${yonelme(partnerAd())} mektup yaz 💌`,
    "İçinden geldiği gibi yaz. Oyunu açınca okuyacak.",
    "",
    { cokSatir: true, enFazla: 600 },
  );
  if (!metin) return;
  // Hemen mi gitsin, 14 Şubat'a mı kilitlensin?
  const sg = sevgililerGunu();
  const acilis = sg > Date.now() && !cevapMi ? await new Promise((coz) => UI.menuAc("Ne zaman okusun? 💌", [
    { yazi: "📮 Hemen gönder", fn: () => coz(0) },
    { yazi: `🔒 14 Şubat'ta açılsın (${kalanGun(sg)} gün sonra)`, fn: () => coz(sg) },
  ], () => coz(null))) : 0;
  if (acilis === null) return;
  mektuplar().push({ id: Date.now().toString(36), kimden: Durum.benimId, kime: Durum.partnerId, ad: benimAd(), metin, zaman: Date.now(), okundu: false, ...(acilis ? { acilis } : {}) });
  while (mektuplar().length > EN_FAZLA_MEKTUP) mektuplar().shift();
  ortakKaydet();
  aniKaydet("mektup");
  Ag.olayGonder({ tip: "mektup" });
  ihtiyacEkle({ sevgi: 8, mutluluk: 4 });
  durumKaydet();
  efekt("kalp");
  sahne?.ben?.ikonGoster("kalp");
  UI.bildirim(acilis ? `Mektubun kilitlendi 🔒 ${partnerAd()} onu 14 Şubat'ta açabilecek 💝` : `Mektubun posta kutusuna atıldı 📮 ${partnerAd()} okuyunca çok sevinecek`);
  postaKutusuGuncelle(sahne);
  if (Ag.yerel && !acilis) setTimeout(() => yapayCevap(), 15000 + Math.random() * 15000);
}

function yapayCevap() {
  mektuplar().push({ id: Date.now().toString(36), kimden: Durum.partnerId, kime: Durum.benimId, ad: partnerAd(), metin: YAPAY_CEVAPLAR[Math.floor(Math.random() * YAPAY_CEVAPLAR.length)], zaman: Date.now(), okundu: false });
  ortakKaydet(false);
  mektuplarDegisti();
}

// ---------- Okuma ----------
export function mektupOku(sahne, sadeceYeni = true) {
  const liste = banaGelen().filter((m) => !m.okundu && acik(m));
  // Gönderdiklerini de görebil: "Tüm mektuplar" ikisini de gösterir
  const hepsi = sadeceYeni ? liste : [...mektuplar()].sort((a, b) => a.zaman - b.zaman);
  if (!hepsi.length) { efekt("bildirim"); return UI.bildirim("Posta kutusu boş 📭"); }
  let i = sadeceYeni ? 0 : hepsi.length - 1;
  const goster = () => {
    const m = hepsi[i];
    const benden = m.kimden === Durum.benimId;
    $("#mektup-kimden").textContent = benden ? `💌 ${yonelme(partnerAd())} yazdığın` : `💌 ${ayrilma(m.ad || partnerAd())}`;
    $("#mektup-tarih").textContent = new Date(m.zaman).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    const kilitli = !benden && !acik(m);
    $("#mektup-metin").textContent = kilitli
      ? `🔒 Bu mektup mühürlü.\n14 Şubat'ta açılacak… (${kalanGun(m.acilis)} gün kaldı)\n\nNe yazdığını merak ediyorsun, değil mi? 🙈`
      : m.metin + (benden && m.acilis && !acik(m) ? `\n\n🔒 14 Şubat'ta açılacak (${kalanGun(m.acilis)} gün kaldı)` : "");
    $("#mektup-imza").textContent = `— ${benden ? benimAd() : m.ad || partnerAd()} ${benden ? "" : "💕"}`;
    $("#mektup-onceki").disabled = i <= 0;
    $("#mektup-sonraki").disabled = i >= hepsi.length - 1;
    $("#mektup-cevap").hidden = benden || kilitli;
    const kagit = $("#mektup .kagit");
    kagit.style.animation = "none"; void kagit.offsetWidth; kagit.style.animation = "";
    if (!benden && !m.okundu && !kilitli) {
      m.okundu = true;
      ortakKaydet();
      ihtiyacEkle({ sevgi: 12, mutluluk: 6 });
      durumKaydet();
      efekt("kalp");
      mektuplarDegisti();
    }
  };
  $("#mektup-onceki").onclick = () => { efekt("tik"); if (i > 0) { i--; goster(); } };
  $("#mektup-sonraki").onclick = () => { efekt("tik"); if (i < hepsi.length - 1) { i++; goster(); } };
  $("#mektup-kapat").onclick = () => { efekt("tik"); $("#mektup").hidden = true; };
  $("#mektup-cevap").onclick = () => { efekt("tik"); $("#mektup").hidden = true; mektupYaz(sahne, true); };
  $("#mektup").hidden = false;
  efekt("pop");
  goster();
}

// Posta kutusuna dokununca
export function postaMenusu(sahne) {
  const yeni = okunmamisSayisi();
  const secenekler = [{ yazi: `✍️ ${yonelme(partnerAd())} mektup yaz`, fn: () => mektupYaz(sahne) }];
  if (yeni) secenekler.unshift({ yazi: `📬 Yeni mektubu oku (${yeni})`, fn: () => mektupOku(sahne, true) });
  if (mektuplar().length) secenekler.push({ yazi: `📜 Tüm mektuplar (${mektuplar().length})`, fn: () => mektupOku(sahne, false) });
  UI.menuAc(yeni ? `Posta kutusu 📬 ${yeni} yeni mektup var!` : "Posta kutusu 📮", secenekler);
}

// ---------- Bildirim, rozet, bayrak ----------
let sonSayi = null;
export function mektuplarDegisti(sahne) {
  const n = okunmamisSayisi();
  const rozet = $("#mektup-rozet");
  rozet.hidden = n === 0;
  rozet.textContent = n > 1 ? `💌 ${n}` : "💌";
  if (sonSayi !== null && n > sonSayi) {
    efekt("kalp");
    const sevgililer = banaGelen().some((m) => m.acilis && !m.okundu && acik(m));
    UI.bildirim(sevgililer ? `💝 Sevgililer Günün kutlu olsun! ${partnerAd()} sana mühürlü bir mektup bırakmıştı, 💌'ya dokun` : `📬 ${partnerAd()} sana mektup yazdı! 💌'ya dokunup okuyabilirsin`);
  } else if (sonSayi === null && n > 0) {
    setTimeout(() => UI.bildirim(`📬 Okunmamış ${n} mektubun var 💌`), 2500);
  }
  sonSayi = n;
  postaKutusuGuncelle(sahne);
}

let sonSahne = null;
export function postaKutusuGuncelle(sahne) {
  sahne ||= sonSahne;
  sonSahne = sahne;
  const sp = sahne?.nesneSpritelari?.posta;
  if (!sp || !sp.scene) return;
  // Kutuda okunmamış mektup varsa (sana ya da ona) bayrak kalkık
  const dolu = mektuplar().some((m) => !m.okundu && acik(m));
  sp.setTexture(dolu ? "postaKutusuDolu" : "postaKutusu");
}

export function mektupRozetiKur(sahneAl) {
  $("#mektup-rozet").onclick = () => { efekt("tik"); mektupOku(sahneAl(), true); };
  // Kilitli mektubun açılma anı gelince oyun açıkken de haber ver
  setInterval(() => mektuplarDegisti(sahneAl()), 60000);
}

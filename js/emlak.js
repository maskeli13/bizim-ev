// ============================================================
//  EMLAK VE GALERİ — Satılık evleri ve arabaları satın alma,
//  arabaya binip şehirde gezme.
//  Satın alınanlar ikinizin ortak malı (OrtakDurum.veri.evler / araba).
// ============================================================
import { Durum, paraEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { EvKucuk } from "./haritalar/evKucuk.js";
import { PARK_YERI } from "./haritalar/sehir.js";
import { kareMerkezi } from "./motor/karakter.js";
import { aniKaydet } from "./anilar.js";

const ARABA_HIZI = 2.6; // yürümenin kaç katı
const ARABA_ADLARI = { arabaKirmizi: "Kırmızı araba", arabaMavi: "Mavi araba", arabaSari: "Sarı araba", arabaPembe: "Pembe kabrio", arabaYesil: "Yeşil cip" };
const tl = (n) => `${n.toLocaleString("tr-TR")} ₺`;

export const evSahibiMi = (id) => OrtakDurum.veri.evler?.includes(id);

function paraYeter(fiyat) {
  if (Durum.kayit.para >= fiyat) return true;
  efekt("hata");
  UI.bildirim(`Paran yetmiyor 💸 ${tl(fiyat)} lazım, sende ${tl(Durum.kayit.para)} var`);
  return false;
}
function kaydet() { durumKaydet(); Ag.kayitGonder(Durum.kayit); ortakKaydet(); }

// ---------- Satılık ev ----------
export function satilikEvMenusu(sahne, n) {
  if (evSahibiMi(n.evId)) {
    return UI.menuAc("Bu ev sizin 🏡💕", [{ yazi: "İçeri gir 🚪", fn: () => eveGir(sahne, n) }]);
  }
  UI.menuAc(`Satılık ev 🏡 ${tl(n.fiyat)} — Alınca ikinizin olur, istediğiniz zaman girebilirsiniz`, [
    {
      yazi: `Satın al — ${tl(n.fiyat)}`,
      fn: () => {
        if (!paraYeter(n.fiyat)) return;
        paraEkle(-n.fiyat);
        OrtakDurum.veri.evler = [...(OrtakDurum.veri.evler || []), n.evId];
        aniKaydet("ev");
        kaydet();
        efekt("tamam");
        sahne.kalpYagmuru(12);
        UI.bildirim("Tebrikler, yeni eviniz hayırlı olsun! 🏡🎉");
        // Tabelanın kalkması için şehri olduğun yerden yeniden kur
        if (sahne.def.ad === "sehir") sahne.time.delayedCall(900, () => sahne.scene.restart({ harita: "sehir", xy: [sahne.ben.x, sahne.ben.y] }));
      },
    },
  ]);
}

function eveGir(sahne, n) {
  const git = () => { EvKucuk.sonEv = n.evId; Durum.kayit.sonEv = n.evId; sahne.gecis("evKucuk:kapi"); };
  if (!sahne.ben.yuru(n.evKapisi, git)) git();
}

// Şehirde satılık ev kapısına basınca (araba ya da joystick ile)
export function evKapisiIzni(hedef) {
  const [, , evId] = hedef.split(":");
  if (!evId) return true;
  if (!evSahibiMi(evId)) { UI.bildirim("Bu ev satılık 🏡 Satın almak için eve dokun"); return false; }
  EvKucuk.sonEv = evId;
  Durum.kayit.sonEv = evId;
  return true;
}

// ---------- Galeri ----------
export function galeriMenusu(sahne, n) {
  const ad = ARABA_ADLARI[n.araba];
  const bizim = OrtakDurum.veri.araba;
  if (bizim === n.araba) return UI.bildirim(`Bu ${ad.toLowerCase()} zaten sizin 🚗 Evin yanında park halinde`);
  if (n.ozelGaleri) return galeriVitrini(sahne); // satış danışmanı: tüm arabalar tek menüde
  UI.menuAc(`${ad} 🚗 ${tl(n.fiyat)}${bizim ? ` — Eski arabanızın yerine geçer` : ""}`, [{
    yazi: `Satın al — ${tl(n.fiyat)}`,
    fn: () => {
      if (!paraYeter(n.fiyat)) return;
      paraEkle(-n.fiyat);
      OrtakDurum.veri.araba = n.araba;
      aniKaydet("araba");
      kaydet();
      efekt("tamam");
      UI.bildirim(`${ad} artık sizin! 🚗 Evin yanında park halinde, dokunup binebilirsin`);
      if (sahne.def.ad === "sehir") sahne.time.delayedCall(900, () => sahne.scene.restart({ harita: "sehir", xy: [sahne.ben.x, sahne.ben.y] }));
    },
  }]);
}

// Galerideki danışman: bütün arabaları tek menüde gösterir
export function galeriVitrini(sahne) {
  const bizim = OrtakDurum.veri.araba;
  const arabalar = Object.values(sahne.def.nesneler).filter((n) => n.ozel === "galeri" && n.araba);
  UI.menuAc(`Galeri 🚗 · Hangisi gözüne çarptı? · Paran: ${tl(Durum.kayit.para)}`, arabalar.map((n) => ({
    yazi: `🚗 ${ARABA_ADLARI[n.araba]}${bizim === n.araba ? " (sizin)" : ""} — ${n.fiyat} ₺`,
    fn: () => galeriMenusu(sahne, n),
  })).concat(Durum.kayit.meslek === "galerici"
    ? [{ yazi: "💼 Mesaiye başla (satış danışmanı)", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "galerici" }) }]
    : [{ yazi: "📝 Satış danışmanı olarak işe başvur", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "galerici" }) }]));
}

// ---------- Araba: park, binme, inme ----------
export function arabaOlustur(sahne) {
  sahne.parkArabasi = null;
  const a = OrtakDurum.veri.araba;
  if (sahne.def.ad !== "sehir" || !a) return;
  sahne.parkArabasi = sahne.add.image(PARK_YERI.x, PARK_YERI.y, a).setOrigin(0.5, 1).setDepth(PARK_YERI.y);
  // Geldiğinde arabadaysan arabada devam et
  if (Durum.surus) arabayaBin(sahne, true);
}

export function arabaDokunuldu(sahne, x, y) {
  const p = sahne.parkArabasi;
  if (p?.visible && p.getBounds().contains(x, y)) {
    efekt("tik");
    UI.menuAc(`${ARABA_ADLARI[OrtakDurum.veri.araba]} 🚗`, [{
      yazi: "Arabaya bin 🔑",
      fn: () => { if (!sahne.ben.yuru(PARK_YERI.kare, () => arabayaBin(sahne))) arabayaBin(sahne); },
    }]);
    return true;
  }
  // Arabadayken kendine dokununca: in
  if (sahne.ben.arac && sahne.ben.sprite.getBounds().contains(x, y)) {
    efekt("tik");
    UI.menuAc("Araba 🚗", [{ yazi: "Arabadan in 🚶", fn: () => arabadanIn(sahne) }]);
    return true;
  }
  return false;
}

export function arabayaBin(sahne, sessiz = false) {
  const a = OrtakDurum.veri.araba;
  if (!a) return;
  sahne.ben.arac = a;
  sahne.ben.hiz = sahne.yurumeHizi * ARABA_HIZI;
  sahne.parkArabasi?.setVisible(false);
  Durum.surus = true;
  if (!sessiz) { efekt("kapi"); UI.bildirim("Vınnn 🚗 İnmek için kendine dokun"); }
}

export function arabadanIn(sahne, sessiz = false) {
  if (!sahne.ben.arac) return;
  sahne.ben.arac = null;
  sahne.ben.hiz = sahne.yurumeHizi;
  Durum.surus = false;
  // Araba indiğin yerde kalır (bu harita açık kaldıkça)
  if (sahne.parkArabasi) sahne.parkArabasi.setPosition(Math.round(sahne.ben.x), Math.round(sahne.ben.y + 7)).setDepth(sahne.ben.y + 7).setVisible(true);
  const [s, r] = sahne.ben.kare;
  for (const k of [[s, r + 1], [s, r - 1], [s + 1, r], [s - 1, r]]) if (sahne.yurunebilir(...k)) { [sahne.ben.x, sahne.ben.y] = kareMerkezi(k); break; }
  if (!sessiz) { efekt("kapi"); UI.bildirim("Arabadan indin 🚶"); }
}

// Bir binaya girerken arabadan otomatik in (araba eve döner)
export function binaGirisindeIn(sahne) {
  if (!sahne.ben.arac) return;
  sahne.ben.arac = null;
  sahne.ben.hiz = sahne.yurumeHizi;
  Durum.surus = false;
}

// Sevgilin arabayla geziyorsa park halindeki arabayı gizle (iki tane görünmesin)
export function parkArabasiGuncelle(sahne) {
  const p = sahne.parkArabasi;
  if (!p || sahne.ben.arac) return;
  const partnerSuruyor = sahne.partner.sprite.visible && sahne.partner.arac;
  if (partnerSuruyor && p.visible) p.setVisible(false);
  else if (!partnerSuruyor && !p.visible) p.setVisible(true);
}

// ============================================================
//  EMLAK VE GALERİ — Satılık evleri ve arabaları satın alma,
//  arabaya binip şehirde gezme.
//  Satın alınanlar ikinizin ortak malı (OrtakDurum.veri.evler / araba).
// ============================================================
import { motorSesi } from "./ses.js";
import { evTipi } from "./haritalar/evKucuk.js";
import { Durum, paraEkle, durumKaydet } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import sehir from "./haritalar/sehir.js";
import { EvKucuk } from "./haritalar/evKucuk.js";
import { PARK_YERI } from "./haritalar/sehir.js";
import { kareMerkezi } from "./motor/karakter.js";
import { aniKaydet } from "./anilar.js";

import { ARABALAR } from "./arabalar.js";
const ARABA_ADLARI = Object.fromEntries(Object.entries(ARABALAR).map(([k, a]) => [k, a.ad]));
const tl = (n) => `${n.toLocaleString("tr-TR")} ₺`;

export const evSahibiMi = (id) => OrtakDurum.veri.evler?.includes(id);

function paraYeter(fiyat) {
  if (Durum.kayit.para >= fiyat) return true;
  efekt("hata");
  UI.bildirim(`Paran yetmiyor 💸 ${tl(fiyat)} lazım, sende ${tl(Durum.kayit.para)} var`);
  return false;
}
function kaydet() { durumKaydet(); Ag.kayitGonder(Durum.kayit); ortakKaydet(); }

// ---------- Evin dış görünüşü ----------
// Aynı ölçüde ve kapısı aynı yerde olan modeller birbirine dönüşebilir; her eve renk tonu da verilebilir.
// Kayıt (ortak): OrtakDurum.veri.disGorunum[evId] = { doku, renk }
const DIS_FIYAT = 250;
const MODELLER = [["binaKucukEv1", "Kırmızı çatılı ev"], ["binaKucukEv2", "Mavi çatılı ev"], ["binaKucukEv4", "Yeşil çatılı ev"]];
const RENKLER = [[0, "Doğal renkler"], [0xffd6e4, "Pembe tonlar"], [0xe4d8ff, "Lavanta"], [0xd4f5e2, "Nane yeşili"], [0xfff0c4, "Altın sarısı"], [0xccd8f4, "Gece mavisi"], [0xffe0c8, "Şeftali"]];
const disKayit = () => (OrtakDurum.veri.disGorunum ||= {});

export function disGorunumUygula(sahne) {
  if (sahne.def.ad !== "sehir") return;
  for (const [id, g] of Object.entries(disKayit())) {
    const sp = sahne.nesneSpritelari?.[id];
    if (!sp) continue;
    if (g.doku && sahne.textures.exists(g.doku)) sp.setTexture(g.doku);
    if (g.renk) sp.setTint(g.renk); else sp.clearTint();
  }
}

export function disGorunumMenusu(sahne, evId) {
  const n = sehir.nesneler[evId];
  if (!n) return UI.bildirim("Bu evin dışı değiştirilemiyor 🤔");
  const g = disKayit()[evId] || {};
  const simdiki = g.doku || n.doku;
  const degistir = (yeni, yazi) => {
    if (!paraYeter(DIS_FIYAT)) return;
    paraEkle(-DIS_FIYAT);
    disKayit()[evId] = { ...g, ...yeni };
    kaydet(); efekt("tamam");
    UI.bildirim(`${yazi} ✨ Evin dışı yenilendi`);
    disGorunumUygula(sahne);
  };
  const secenekler = [];
  if (MODELLER.some(([d]) => d === n.doku)) {
    for (const [d, ad] of MODELLER) secenekler.push({ yazi: simdiki === d ? `🏠 ${ad} ✓` : `🏠 ${ad} — ${DIS_FIYAT} ₺`, resim: `varliklar/limezu/${d}.png`, fn: () => simdiki !== d && degistir({ doku: d }, ad) });
  }
  for (const [renk, ad] of RENKLER) secenekler.push({ yazi: (g.renk || 0) === renk ? `🎨 ${ad} ✓` : `🎨 ${ad} — ${DIS_FIYAT} ₺`, fn: () => (g.renk || 0) !== renk && degistir({ renk }, ad) });
  UI.menuAc(`Evin dış görünüşü 🏡 · Her değişiklik ${DIS_FIYAT} ₺${sahne.def.ad === "sehir" ? "" : " · Dışarı çıkınca göreceksin"}`, secenekler);
}

// ---------- Satılık ev ----------
export function satilikEvMenusu(sahne, n) {
  if (evSahibiMi(n.evId)) {
    return UI.menuAc("Bu ev sizin 🏡💕", [{ yazi: "İçeri gir 🚪", fn: () => eveGir(sahne, n) }, { yazi: "🎨 Dış görünüşü değiştir", fn: () => disGorunumMenusu(sahne, n.evId) }]);
  }
  const tip = { studyo: "Stüdyo daire (tek oda)", kucuk: "Küçük ev", genis: "Geniş ev (mutfaklı)", ikikat: "İki katlı ev (üstte yatak odası)", villa: "Havuzlu villa 🏝️" }[evTipi(n.evId)];
  UI.menuAc(`Satılık: ${tip} · ${tl(n.fiyat)} — Alınca ikinizin olur, içini istediğiniz gibi döşersiniz`, [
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
    yazi: `🚗 ${ARABA_ADLARI[n.araba]} · ${ARABALAR[n.araba]?.sinif || ""}${bizim === n.araba ? " (sizin)" : ""} — ${n.fiyat} ₺`,
    fn: () => galeriMenusu(sahne, n),
  })).concat(Durum.kayit.meslek === "galerici"
    ? [{ yazi: "💼 Mesaiye başla (satış danışmanı)", fn: () => sahne.ozelEylem({ ozel: "mesai", is: "galerici" }) }]
    : [{ yazi: "📝 Satış danışmanı olarak işe başvur", fn: () => sahne.ozelEylem({ ozel: "isBasvuru", is: "galerici" }) }]));
}

// ---------- Araba: park, binme, inme ----------
// Araba indiğin yerde kalır: konumu ortak durumda (OrtakDurum.veri.arabaKonum) saklanır.
const parkKonumu = () => OrtakDurum.veri.arabaKonum || { x: PARK_YERI.x, y: PARK_YERI.y };

export function arabaOlustur(sahne) {
  sahne.parkArabasi = null;
  sahne.farIsigi = null;
  const a = OrtakDurum.veri.araba;
  if (sahne.def.ad !== "sehir" || !a) return;
  if (!sahne.textures.exists(a)) return;
  // Evden (bizim ev ya da satın aldığımız bir ev) çıktıysak araba o evin kapısının önünde beklesin
  const evId = /^(.+)Kapisi$/.exec(sahne.girisAdi || "")?.[1];
  if (evId && (evId === "ev" || evSahibiMi(evId))) {
    const yeni = evIcinPark(sahne, evId);
    if (yeni) { OrtakDurum.veri.arabaKonum = yeni; ortakKaydet(); }
  }
  const k = parkKonumu();
  sahne.parkArabasi = sahne.add.image(k.x, k.y, a).setOrigin(0.5, 1).setDepth(k.y);
  Durum.surus = false; // binalara arabayla girilmediği için şehre hep yaya gelinir
}

// Kapının yanında arabanın sığacağı boş bir kare (kapının tam önü yürüme yolu olarak kalsın)
function evIcinPark(sahne, evId) {
  if (evId === "ev") return { x: PARK_YERI.x, y: PARK_YERI.y };
  const n = sahne.def.nesneler[evId];
  if (!n?.evKapisi) return null;
  const [s, r] = n.evKapisi;
  const bos = (x, y) => sahne.yurunebilir(x, y) && !sahne.kapilar.has(y * sahne.G + x);
  for (const [dx, dy] of [[2, 0], [-2, 0], [3, 0], [-3, 0], [2, 1], [-2, 1], [3, 1], [-3, 1], [2, 2], [-2, 2]]) {
    const x = s + dx, y = r + dy;
    if (bos(x, y) && bos(x - 1, y) && bos(x + 1, y)) return { x: x * 16 + 8, y: y * 16 + 20 };
  }
  return null;
}

export function arabaDokunuldu(sahne, x, y) {
  const p = sahne.parkArabasi;
  if (p?.visible && p.getBounds().contains(x, y)) {
    efekt("tik");
    UI.menuAc(`${ARABA_ADLARI[OrtakDurum.veri.araba]} 🚗`, [{
      yazi: "Arabaya bin 🔑",
      fn: () => arabayaYuru(sahne),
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

// Önce arabanın yanına yürü, yanına varınca bin (uzaktan binilmez)
function arabayaYuru(sahne) {
  const p = sahne.parkArabasi;
  const yakin = () => Phaser.Math.Distance.Between(sahne.ben.x, sahne.ben.y, p.x, p.y) < 30;
  if (yakin()) return arabayaBin(sahne);
  const s = Math.floor(p.x / 16), r = Math.floor((p.y - 4) / 16);
  const adaylar = [[s, r + 1], [s - 1, r], [s + 1, r], [s, r - 1], [s - 2, r], [s + 2, r], [s - 1, r + 1], [s + 1, r + 1]];
  for (const k of adaylar) {
    if (!sahne.yurunebilir(...k)) continue;
    if (sahne.ben.yuru(k, () => (yakin() ? arabayaBin(sahne) : UI.bildirim("Arabaya biraz daha yaklaş 🚗")))) return;
  }
  UI.bildirim("Arabaya ulaşamıyorum 🤔");
}

export function arabayaBin(sahne, sessiz = false) {
  const a = OrtakDurum.veri.araba;
  if (!a) return;
  sahne.ben.durdur?.();
  sahne.ben.arac = a;
  sahne.ben.hiz = sahne.yurumeHizi * (ARABALAR[a]?.hiz || 2.6);
  if (sahne.parkArabasi) [sahne.ben.x, sahne.ben.y] = [sahne.parkArabasi.x, sahne.parkArabasi.y - 4];
  sahne.parkArabasi?.setVisible(false);
  Durum.surus = true;
  if (!sessiz) { efekt("marsBas"); UI.bildirim("Vınnn 🚗 İnmek için kendine dokun"); }
  setTimeout(() => sahne.ben.arac && motorSesi(true, 0), sessiz ? 0 : 500);
}

export function arabadanIn(sahne, sessiz = false) {
  if (!sahne.ben.arac) return;
  sahne.ben.arac = null;
  sahne.ben.hiz = sahne.yurumeHizi;
  motorSesi(false);
  Durum.surus = false;
  // Araba indiğin yerde kalır (kalıcı)
  const konum = { x: Math.round(sahne.ben.x), y: Math.round(sahne.ben.y + 4) };
  OrtakDurum.veri.arabaKonum = konum;
  ortakKaydet();
  if (sahne.parkArabasi) sahne.parkArabasi.setPosition(konum.x, konum.y).setDepth(konum.y).setVisible(true);
  const [s, r] = sahne.ben.kare;
  for (const k of [[s, r + 1], [s, r - 1], [s + 1, r], [s - 1, r]]) if (sahne.yurunebilir(...k)) { [sahne.ben.x, sahne.ben.y] = kareMerkezi(k); break; }
  if (!sessiz) { efekt("kapi"); UI.bildirim("Arabadan indin 🚶 Araba burada park halinde"); }
}

// Arabayla bir kapıya gelince: içeri girilmez, önce inmek gerek
export function arabaylaKapida(sahne) {
  if (!sahne.ben.arac) return false;
  sahne.ben.durdur?.();
  UI.bildirim("Arabayla içeri giremezsin 🚗 Önce arabadan in (kendine dokun)");
  return true;
}

// Gece farlar yansın
export function farGuncelle(sahne, gece) {
  const b = sahne.ben;
  if (!b.arac || !gece) { sahne.farIsigi?.setVisible(false); return; }
  if (!sahne.farIsigi) sahne.farIsigi = sahne.add.image(0, 0, "farIsigi").setBlendMode(Phaser.BlendModes.ADD).setDepth(4100);
  const sag = b.yon === "sag";
  sahne.farIsigi.setVisible(true).setFlipX(sag).setOrigin(sag ? 0 : 1, 0.5).setPosition(b.x + (sag ? 18 : -18), b.y - 6);
}

// Sevgilin arabayla geziyorsa park halindeki arabayı gizle (iki tane görünmesin)
export function parkArabasiGuncelle(sahne) {
  const p = sahne.parkArabasi;
  if (!p || sahne.ben.arac) return;
  const partnerSuruyor = sahne.partner.sprite.visible && sahne.partner.arac;
  if (partnerSuruyor && p.visible) p.setVisible(false);
  else if (!partnerSuruyor && !p.visible) p.setVisible(true);
}

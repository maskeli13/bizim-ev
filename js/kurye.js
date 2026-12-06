// ============================================================
//  KURYE 🛵 — Kafeden sipariş al, şehirde adrese götür!
//  Mini oyun ayrı bir ekran değil, şehrin kendisi: hedef kapının
//  üstünde ok belirir, süre bitmeden oraya yürü (arabayla daha hızlı 🚗).
//  Erken varırsan bahşiş daha çok.
// ============================================================
import { Durum, paraEkle, ihtiyacEkle, durumKaydet } from "./durum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { KOMSULAR } from "./komsular.js";
import { aniKaydet } from "./anilar.js";
import { isTamamlandi } from "./meslekler.js";

const ADRESLER = {
  ev: "Bizim ev 🏡", avm: "AVM 🛍️", apt1: "Mavi apartman", apt2: "Kırmızı apartman", apt3: "Sarı apartman", apt4: "Köşe apartmanı",
  sinema: "Sinema 🎬", disci: "Dişçi 🦷", market: "Market 🛒",
};
const SIPARISLER = ["🍕 Pizza", "☕ 2 kahve", "🍰 Çilekli pasta", "🥪 Sandviç", "🍫 Sıcak çikolata", "🧁 Kek"];

let aktif = null; // { hedefId, kare, bitis, sure, ok, siparis, kim }

function hedefSec(sahne) {
  const [bs, br] = sahne.ben.kare;
  const adaylar = Object.keys(ADRESLER).filter((id) => {
    const k = sahne.def.nesneler[id]?.evKapisi;
    return k && Math.abs(k[0] - bs) + Math.abs(k[1] - br) >= 10; // çok yakın adres olmasın
  });
  return Phaser.Utils.Array.GetRandom(adaylar);
}

let kuryeBekliyor = false;
// Kafeden çıkınca bekleyen sipariş varsa başlat
export function kuryeBekleyen(sahne) {
  if (!kuryeBekliyor || sahne.def.ad !== "sehir") return;
  kuryeBekliyor = false;
  sahne.time.delayedCall(400, () => kuryeBaslat(sahne));
}

export function kuryeBaslat(sahne) {
  if (sahne.def.ad === "kafe") { // siparişi kap, dışarı çık, orada başlat
    kuryeBekliyor = true;
    return sahne.gecis("sehir:kafeKapisi");
  }
  if (sahne.def.ad !== "sehir") return UI.bildirim("Kurye işi şehirde 🛵 Kafeye git");
  if (aktif) return UI.bildirim("Zaten bir siparişin var! Ok'u takip et ⬇️");
  if (Durum.kayit.ihtiyac.enerji < 10) return UI.bildirim("Çok yorgunsun 😴 Eve gidip biraz uyu");
  const id = hedefSec(sahne);
  const n = sahne.def.nesneler[id];
  const kare = n.evKapisi;
  const [bs, br] = sahne.ben.kare;
  const mesafe = Math.abs(kare[0] - bs) + Math.abs(kare[1] - br);
  const sure = Math.round(8000 + mesafe * 420); // yürüyerek rahat yetişir
  const kim = Phaser.Utils.Array.GetRandom(KOMSULAR).ad;
  const siparis = Phaser.Utils.Array.GetRandom(SIPARISLER);
  const ok = sahne.add.text(kare[0] * 16 + 8, kare[1] * 16 - 10, "⬇️", { fontSize: "14px" }).setOrigin(0.5, 1).setDepth(4600);
  sahne.tweens.add({ targets: ok, y: ok.y - 6, yoyo: true, repeat: -1, duration: 350 });
  // Hedef ekran dışındayken kenarda yönü gösteren ok
  const yonOk = sahne.add.triangle(0, 0, 0, -7, 14, 0, 0, 7, 0xffd23f).setStrokeStyle(2, 0x2b2a3d).setDepth(4700).setVisible(false);
  aktif = { hedefId: id, kare, bitis: sahne.time.now + sure, sure, ok, yonOk, siparis, kim, sahne, mesafe };
  efekt("bildirim");
  UI.bildirim(`${siparis} → ${ADRESLER[id]} (${kim}) · ${Math.round(sure / 1000)} sn! ⏱`);
  sahne.ben.ikonGoster("yildiz");
}

export function kuryeGuncelle(sahne) {
  if (!aktif || aktif.sahne !== sahne) return;
  if (!aktif.ok.scene) { aktif = null; return; } // harita değişti: sipariş iptal
  const kalan = aktif.bitis - sahne.time.now;
  const gorus = sahne.cameras.main.worldView;
  const hx = aktif.ok.x, hy = aktif.ok.y;
  if (gorus.contains(hx, hy)) aktif.yonOk.setVisible(false);
  else {
    const pay = 14;
    const x = Phaser.Math.Clamp(hx, gorus.x + pay, gorus.right - pay), y = Phaser.Math.Clamp(hy, gorus.y + pay + 30, gorus.bottom - pay);
    aktif.yonOk.setPosition(x, y).setRotation(Math.atan2(hy - gorus.centerY, hx - gorus.centerX)).setVisible(true);
  }
  const [bs, br] = sahne.ben.kare;
  const [hs, hr] = aktif.kare;
  // saniyede bir kalan süreyi göster
  const sn = Math.ceil(kalan / 1000);
  if (sn !== aktif.sonSn && sn >= 0 && (sn <= 5 || sn % 5 === 0)) { aktif.sonSn = sn; UI.bildirim(`${aktif.siparis} → ${ADRESLER[aktif.hedefId]} · ⏱ ${sn} sn`); }
  if (Math.abs(bs - hs) <= 1 && Math.abs(br - hr) <= 1) return teslim(sahne, kalan);
  if (kalan <= 0) {
    efekt("hata");
    UI.menuAc(`⏰ Geç kaldın! ${aktif.kim} siparişi iptal etti 😢`, [{ yazi: "Yeni sipariş al 🛵", fn: () => kuryeBaslat(sahne) }]);
    bitir();
  }
}

function teslim(sahne, kalan) {
  const oran = Math.max(0, kalan / aktif.sure);
  const yildiz = oran > 0.45 ? 3 : oran > 0.2 ? 2 : 1;
  const { kazanc, terfi } = isTamamlandi(Durum.kayit, "kurye", Math.min(150, Math.round(35 + aktif.mesafe * 1.2 + (yildiz === 3 ? 25 : yildiz === 2 ? 10 : 0))));
  paraEkle(kazanc);
  ihtiyacEkle({ enerji: -4, mutluluk: yildiz * 2 });
  Durum.kayit.kazanilan = (Durum.kayit.kazanilan || 0) + kazanc;
  aniKaydet("maas", "Kurye");
  durumKaydet();
  Ag.kayitGonder(Durum.kayit);
  efekt("para");
  sahne.ben.ikonGoster("para");
  const kim = aktif.kim;
  bitir();
  UI.menuAc(`${"⭐".repeat(yildiz)} ${kim}: "Teşekkürler!" +${kazanc} ₺${yildiz === 3 ? " (bahşiş dahil 😍)" : ""}${terfi ? ` 🎉 Terfi! Artık ${terfi.ad} kuryesin, maaşın %${Math.round((terfi.carpan - 1) * 100)} fazla!` : ""}`, [
    { yazi: "Sonraki sipariş 🛵", fn: () => kuryeBaslat(sahne) },
  ]);
}

function bitir() {
  aktif?.ok.destroy();
  aktif?.yonOk.destroy();
  aktif = null;
}

// ============================================================
//  DÖNME DOLAP 🎡 — çark gerçekten döner, kabinler hep dik durur.
//  Binince karakterin bir kabine oturur, kamera kabini izler,
//  çark bir tam tur atar. Sevgilin yakındaysa o da aynı kabine biner.
// ============================================================
import { Durum, durumKaydet, ihtiyacEkle, partnerAd } from "./durum.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";

const R = 62, KABIN = 8;
const RENKLER = [0xe8453c, 0xffd23f, 0x3f7fd9, 0x3fa86a, 0xff8fb1, 0x8a5fd0, 0xff8f40, 0x5fb8ff];
const YAVAS = (Math.PI * 2) / 40000, HIZLI = (Math.PI * 2) / 16000; // radyan / ms

function dokular(sahne) {
  if (sahne.textures.exists("dolapCark")) return;
  const g = sahne.make.graphics({ add: false });
  const c = 66;
  // çark: dış halka, iç halka, 8 kol, ampuller
  g.lineStyle(5, 0x3a3a50).strokeCircle(c, c, R); g.lineStyle(3, 0xf0f0fa).strokeCircle(c, c, R);
  g.lineStyle(2, 0xc8c8dc).strokeCircle(c, c, R - 14);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    g.lineStyle(2, 0xd2d2e4).lineBetween(c, c, c + R * Math.cos(a), c + R * Math.sin(a));
    g.lineStyle(1, 0xb0b0c8).lineBetween(c + (R - 14) * Math.cos(a), c + (R - 14) * Math.sin(a), c + R * Math.cos(a + Math.PI / 4), c + R * Math.sin(a + Math.PI / 4));
  }
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; g.fillStyle(0xfff0a0).fillCircle(c + R * Math.cos(a), c + R * Math.sin(a), 2); }
  g.fillStyle(0x3a3a50).fillCircle(c, c, 7); g.fillStyle(0xffd23f).fillCircle(c, c, 5);
  g.generateTexture("dolapCark", c * 2, c * 2); g.clear();
  // kabin (18x16): askı, çatı, gövde; pencere boş (içindeki karakter görünsün)
  for (let i = 0; i < KABIN; i++) {
    const r = RENKLER[i];
    g.fillStyle(0x3a3a50).fillRect(8, 0, 2, 4);
    g.fillStyle(0x3a3a50).fillRect(1, 3, 16, 3); g.fillStyle(r).fillRect(2, 4, 14, 1);
    g.fillStyle(0x3a3a50).fillRect(1, 6, 2, 10).fillRect(15, 6, 2, 10).fillRect(1, 13, 16, 4);
    g.fillStyle(r).fillRect(2, 14, 14, 2);
    g.generateTexture(`dolapKabin${i}`, 18, 17); g.clear();
  }
  // kabin arka duvarı (pencereden görünen gökyüzü/cam)
  g.fillStyle(0xbfe3ff, 0.55).fillRect(0, 0, 12, 7); g.generateTexture("dolapCam", 12, 7);
  g.destroy();
}

export function lunaparkKur(sahne) {
  const n = sahne.def.nesneler?.lunapark;
  if (!n || n.doku !== "binaDonmeDolap") return;
  dokular(sahne);
  const cx = n.x, cy = n.y - 160 + 70, d = n.y - 1;
  const cark = sahne.add.image(cx, cy, "dolapCark").setDepth(d);
  const kabinler = Array.from({ length: KABIN }, (_, i) => ({
    cam: sahne.add.image(0, 0, "dolapCam").setOrigin(0.5, 0).setDepth(d + 1),
    sp: sahne.add.image(0, 0, `dolapKabin${i}`).setOrigin(0.5, 0).setDepth(d + 3),
    yolcular: [],
  }));
  const dolap = { aci: 0, hiz: YAVAS, cx, cy, kabinler, cark, binis: null };
  sahne._dolap = dolap;
  const guncelle = (_, dt) => {
    if (!cark.active) return;
    dolap.aci += dolap.hiz * Math.min(dt, 50);
    cark.setRotation(dolap.aci);
    kabinler.forEach((k, i) => {
      const a = dolap.aci + (i * Math.PI * 2) / KABIN;
      const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      k.x = x; k.y = y;
      k.sp.setPosition(x, y); k.cam.setPosition(x, y + 6);
      k.yolcular.forEach((p, j) => p.setPosition(k.yolcular.length === 1 ? x : x - 3 + j * 6, y + 21));
    });
    dolap.binis?.(dt);
  };
  sahne.events.on("update", guncelle);
  sahne.events.once("shutdown", () => sahne.events.off("update", guncelle));
}

// Dönme dolaba bin: en alttaki kabin seçilir, bir tam tur
export function dolabaBin(sahne) {
  const dolap = sahne._dolap;
  if (!dolap || dolap.binis) return false;
  const ben = sahne.ben, partner = sahne.partner;
  const yakin = partner?.sprite?.visible && Math.hypot(partner.x - ben.x, partner.y - ben.y) < 6 * 16;
  // en alttaki (sin en büyük) kabin
  let en = 0, enY = -1e9;
  dolap.kabinler.forEach((k, i) => { if (k.y > enY) { enY = k.y; en = i; } });
  const kabin = dolap.kabinler[en];
  // yolcular: karakterin kendi dokusundan küçük bir kopya (sadece baş ve omuzlar pencerede görünür)
  const kopya = (k) => sahne.add.image(0, 0, k.sprite.texture.key, k.sprite.frame.name === undefined ? 3 : 56 + 18).setOrigin(0.5, 1).setDepth(kabin.sp.depth - 1).setScale(0.75).setCrop(0, 10, 16, 14);
  kabin.yolcular = [kopya(ben), ...(yakin ? [kopya(partner)] : [])];
  if (yakin) kabin.yolcular[1].setFlipX(true);
  ben.durdur?.();
  ben.sprite.setVisible(false); ben.golge.setAlpha(0);
  if (yakin) { partner.sprite.setVisible(false); partner.golge.setAlpha(0); }
  sahne.sinematik = true;
  const cam = sahne.cameras.main, zoom = cam.zoom;
  cam.stopFollow();
  cam.startFollow(kabin.sp, true, 0.08, 0.08, 0, -10);
  cam.zoomTo(zoom * 1.35, 1500);
  dolap.hiz = HIZLI;
  efekt("nota");
  UI.bildirim(yakin ? `${partnerAd()} ile kabine bindiniz 🎡💕` : "Kabine bindin, yükseliyorsun 🎡");
  let gecen = 0, tepe = false;
  const tur = (Math.PI * 2) / HIZLI;
  dolap.binis = (dt) => {
    gecen += dt;
    if (!tepe && gecen > tur / 2 - 800) {
      tepe = true;
      cam.zoomTo(zoom * 0.8, 1800);
      efekt(yakin ? "kalp" : "tamam");
      UI.bildirim(yakin ? "En tepedesiniz! Bütün şehir ayaklarınızın altında… 💕" : "En tepedesin! Bütün şehir ayaklarının altında 🌆");
      if (yakin) for (let i = 0; i < 8; i++) sahne.time.delayedCall(i * 220, () => {
        const h = sahne.add.image(kabin.x + Phaser.Math.Between(-8, 8), kabin.y + 4, "ikon_kalp").setDepth(5000);
        sahne.tweens.add({ targets: h, y: h.y - 30, alpha: 0, duration: 1400, onComplete: () => h.destroy() });
      });
    }
    if (tepe && gecen > tur * 0.75 && cam.zoom < zoom * 1.3 && !dolap._yakinlas) { dolap._yakinlas = true; cam.zoomTo(zoom * 1.35, 1500); }
    if (gecen >= tur) {
      dolap.binis = null; dolap._yakinlas = false;
      dolap.hiz = YAVAS;
      kabin.yolcular.forEach((p) => p.destroy()); kabin.yolcular = [];
      ben.sprite.setVisible(true); ben.golge.setAlpha(1);
      if (yakin) { partner.sprite.setVisible(true); partner.golge.setAlpha(1); }
      cam.stopFollow();
      cam.zoomTo(zoom, 800);
      cam.startFollow(ben.sprite, true, 0.15, 0.15, 0, 12);
      sahne.sinematik = false;
      ihtiyacEkle({ mutluluk: 25 }); if (yakin) ihtiyacEkle({ sevgi: 25 }); durumKaydet();
      efekt(yakin ? "kalp" : "tamam");
      ben.ikonGoster(yakin ? "kalp" : "yildiz");
      UI.bildirim(yakin ? "Dönme dolap turu bitti, unutulmaz bir manzaraydı 🎡💕" : "Ne güzel bir tur 🎡 Bir dahakine sevgilinle gel!");
    }
  };
  return true;
}

// ============================================================
//  OYUN — Başlangıç noktası
//  Akış: karakter seç -> kaydı yükle -> internete bağlan ->
//        tüm çizimleri üret -> kaldığın haritadan başla
// ============================================================
import { AYARLAR } from "./ayarlar.js";
import { Durum, durumYukle, durumKaydet, uzakKayitBirlestir } from "./durum.js";
import { Ag, agBaslat } from "./ag.js";
import { sesKilidiAc } from "./ses.js";
import * as UI from "./arayuz.js";
import { karakterDokusuUret } from "./grafik/karakterCiz.js";
import { evDokulari } from "./grafik/evCiz.js";
import { sehirDokulari } from "./grafik/sehirCiz.js";
import { binaIciDokulari } from "./grafik/binaIciCiz.js";
import { ikonDokulari } from "./grafik/ikonCiz.js";
import { HaritaSahnesi, HARITALAR, Ortak } from "./motor/haritaSahnesi.js";

// Çizimleri bir kere üreten açılış sahnesi
class AcilisSahnesi extends Phaser.Scene {
  constructor() { super("acilis"); }
  create() {
    evDokulari(this);
    sehirDokulari(this);
    binaIciDokulari(this);
    ikonDokulari(this);
    karakterDokusuUret(this, "ben", Durum.kayit.gorunum);
    karakterDokusuUret(this, "partner", AYARLAR.karakterler[Durum.partnerId].gorunum);
    const k = Durum.kayit.konum || {};
    const harita = HARITALAR[k.harita] ? k.harita : "ev";
    this.scene.start("harita", { harita, giris: k.giris, xy: k.xy });
  }
}

async function baslat() {
  const benimId = await UI.karakterSec();
  durumYukle(benimId);
  UI.ayarlarHazirla();
  UI.hudGoster();
  UI.partnerDurumu("Bağlanıyor…", false);

  await agBaslat(benimId, Durum.partnerId);
  if (!Ag.yerel) {
    try { uzakKayitBirlestir(await Ag.kayitAl()); } catch (e) { console.warn(e); }
  }
  Ag.on("partner", (v) => { Ortak.partnerVeri = v; Ortak.sahne?.partnerVerisi(v); });
  Ag.on("olay", (o) => Ortak.sahne?.olayGeldi(o));
  Ag.on("baglanti", (bagli) => { if (!bagli) UI.partnerDurumu("İnternet bağlantısı yok…", false); });

  // Ekran oranına göre oyun genişliği (yükseklik sabit 360 piksel)
  const yukseklik = 360;
  const genislik = Math.round(Math.min(Math.max((yukseklik * innerWidth) / innerHeight, 480), 820));

  const oyun = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "oyun",
    width: genislik,
    height: yukseklik,
    pixelArt: true,
    roundPixels: true,
    backgroundColor: "#1d1626",
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 3 },
    scene: [AcilisSahnesi, HaritaSahnesi],
  });
  window.oyun = oyun; // konsoldan kurcalamak için

  // iPad sesi ilk dokunuşta açar
  document.addEventListener("pointerdown", sesKilidiAc);
  document.addEventListener("keydown", sesKilidiAc);

  // Uygulama arka plana atılınca kaydet (kapalıyken hiçbir şey azalmaz)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { durumKaydet(); Ag.kayitGonder(Durum.kayit); }
  });
}

baslat();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

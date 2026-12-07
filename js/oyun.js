// ============================================================
//  OYUN — Başlangıç noktası
//  Akış: karakter seç -> kaydı yükle -> internete bağlan ->
//        tüm çizimleri üret -> kaldığın haritadan başla
// ============================================================
import { AYARLAR } from "./ayarlar.js";
import { Durum, IHTIYACLAR, durumYukle, durumKaydet, uzakKayitBirlestir } from "./durum.js";
import { Ag, agBaslat } from "./ag.js";
import { sesKilidiAc } from "./ses.js";
import * as UI from "./arayuz.js";
import { karakterDokusuUret, sayfalariYukle } from "./grafik/sayfaKarakter.js";
import { limezuYukle, limezuUygula } from "./grafik/limezu.js";
import { evDokulari } from "./grafik/evCiz.js";
import { sehirDokulari } from "./grafik/sehirCiz.js";
import { binaIciDokulari } from "./grafik/binaIciCiz.js";
import { ikonDokulari } from "./grafik/ikonCiz.js";
import { HaritaSahnesi, HARITALAR, Ortak } from "./motor/haritaSahnesi.js";
import { OrtakDurum, ortakYukle, ortakGeldi } from "./ortakDurum.js";
import { evcilDokulariniYukle } from "./motor/evcil.js";
import { evcilleriYenile } from "./evcilIslemleri.js";
import { sinemaDurumuGeldi } from "./sinema.js";
import { bebekDokulari, bebekYenile } from "./bebek.js";
import { mobilyaDokulari } from "./mobilyalar.js";
import { bahceYukle, bahceYenile } from "./bahce.js";
import { sevgililerDokulari } from "./sevgililer.js";
import { rehberAc, ilkAcilisRehberi } from "./rehber.js";
import { aniDefteriAc, ozelGunKontrol } from "./anilar.js";
import { fotoDokulari, fotoYukle, fotoGeldi } from "./foto.js";
import { mektupDokulari, mektuplarDegisti, mektupRozetiKur } from "./mektup.js";
import { DisciOyunu } from "./oyunlar/disciOyunu.js";
import { BaristaOyunu } from "./oyunlar/baristaOyunu.js";
import { CicekciOyunu } from "./oyunlar/cicekciOyunu.js";
import { KasiyerOyunu } from "./oyunlar/kasiyerOyunu.js";
import { BalikOyunu } from "./oyunlar/balikOyunu.js";
import { cantaDugmesiKur } from "./envanter.js";
import { IzleSahnesi } from "./izle.js";
import { magaraDokulari } from "./grafik/magaraCiz.js";
import "./balik.js";
import { GalericiOyunu } from "./oyunlar/galericiOyunu.js";
import { MisirciOyunu } from "./oyunlar/misirciOyunu.js";
import { EkOyun } from "./oyunlar/ekOyunlar.js";
import { gorevleriAc, gorevRozetiGuncelle } from "./gorevler.js";
import { oyunuSifirla } from "./sifirla.js";

// Çizimleri bir kere üreten açılış sahnesi
class AcilisSahnesi extends Phaser.Scene {
  constructor() { super("acilis"); }
  preload() { limezuYukle(this); evcilDokulariniYukle(this); bahceYukle(this); }
  create() {
    evDokulari(this);
    sehirDokulari(this);
    limezuUygula(this); // kodla çizilenlerin yerine LimeZu görselleri
    binaIciDokulari(this);
    ikonDokulari(this);
    bebekDokulari(this);
    mobilyaDokulari(this);
    mektupDokulari(this);
    fotoDokulari(this);
    sevgililerDokulari(this);
    magaraDokulari(this);
    karakterDokusuUret(this, "ben", Durum.kayit.gorunum);
    karakterDokusuUret(this, "partner", AYARLAR.karakterler[Durum.partnerId].gorunum);
    const k = Durum.kayit.konum || {};
    // İlk kez açılıyorsa hikaye otobüsten inişle başlar
    if (!Durum.kayit.girisSinematik) return this.scene.start("harita", { harita: "sehir", giris: "otobus" });
    if (k.harita === "magara") return this.scene.start("harita", { harita: "sehir", giris: "magaraKapisi" });
    const harita = HARITALAR[k.harita] ? k.harita : "ev";
    this.scene.start("harita", { harita, giris: k.giris, xy: k.xy });
  }
}

async function baslat() {
  await sayfalariYukle();
  const benimId = await UI.karakterSec();
  durumYukle(benimId);
  ortakYukle();
  mektupRozetiKur(() => Ortak.sahne);
  fotoYukle();
  ozelGunKontrol();
  document.getElementById("ayar-rehber").onclick = () => { document.getElementById("ayarlar").hidden = true; rehberAc(); };
  ilkAcilisRehberi();
  document.getElementById("ayar-anilar").onclick = () => { document.getElementById("ayarlar").hidden = true; aniDefteriAc(); };
  mektuplarDegisti();
  gorevRozetiGuncelle();
  setInterval(gorevRozetiGuncelle, 60000); // gece yarısı yeni görevler
  document.getElementById("gorev-dugmesi").onclick = (e) => { e.stopPropagation(); gorevleriAc(); };
  document.getElementById("ayar-sifirla").onclick = () => { document.getElementById("ayarlar").hidden = true; oyunuSifirla(); };
  UI.ayarlarHazirla();
  UI.hudGoster();
  cantaDugmesiKur();
  UI.partnerDurumu("Bağlanıyor…", false);

  await agBaslat(benimId, Durum.partnerId);
  if (!Ag.yerel) {
    try { uzakKayitBirlestir(await Ag.kayitAl()); } catch (e) { console.warn(e); }
  }
  Ag.on("partner", (v) => { Ortak.partnerVeri = v; Ortak.sahne?.partnerVerisi(v); });
  Ag.on("olay", (o) => Ortak.sahne?.olayGeldi(o));
  Ag.on("ortak", ortakGeldi);
  Ag.on("sinema", sinemaDurumuGeldi);
  Ag.on("foto", (v) => fotoGeldi(v, Ortak.sahne));
  OrtakDurum.degisince = () => { if (Ortak.sahne) { evcilleriYenile(Ortak.sahne); bebekYenile(Ortak.sahne); } mektuplarDegisti(Ortak.sahne); bahceYenile(Ortak.sahne); };
  Ag.on("baglanti", (bagli) => { if (!bagli) UI.partnerDurumu("İnternet bağlantısı yok…", false); });

  // Oyun çözünürlüğü: kısa kenar 270 piksel (Stardew gibi iri pikseller),
  // uzun kenar ekran oranına göre. iPad dik de yan da tutulabilir.
  const boyut = () => {
    const kisa = 270, oran = innerWidth / innerHeight;
    return oran >= 1 ? [Math.round(Math.min(kisa * oran, 640)), kisa] : [kisa, Math.round(Math.min(kisa / oran, 640))];
  };
  const [genislik, yukseklik] = boyut();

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
    scene: [AcilisSahnesi, HaritaSahnesi, DisciOyunu, BaristaOyunu, CicekciOyunu, KasiyerOyunu, BalikOyunu, GalericiOyunu, MisirciOyunu, EkOyun, IzleSahnesi],
  });
  window.oyun = oyun; // konsoldan kurcalamak için

  // Ekran döndürülünce / boyut değişince oyunu yeniden boyutlandır
  let zamanlayici;
  addEventListener("resize", () => {
    clearTimeout(zamanlayici);
    zamanlayici = setTimeout(() => {
      const [w, h] = boyut();
      oyun.scale.setGameSize(w, h);
      Ortak.sahne?.kameraAyarla();
    }, 150);
  });

  // iPad sesi ilk dokunuşta açar
  document.addEventListener("pointerdown", sesKilidiAc);
  document.addEventListener("keydown", sesKilidiAc);

  // Uygulama arka plana atılınca kaydet (kapalıyken hiçbir şey azalmaz)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { durumKaydet(); Ag.kayitGonder(Durum.kayit); }
  });
}

baslat();

// 🧪 TEST MODU — sadece adrese ?hile=1 eklenince: sınırsız para ve dolu ihtiyaçlar.
// Normal adreste hiçbir etkisi yok. Ela'ya vermeden önce ⚙️ → Oyunu sıfırla ile test verisini sil.
if (new URLSearchParams(location.search).has("hile")) {
  setInterval(() => {
    if (!Durum.kayit) return;
    Durum.kayit.para = Math.max(Durum.kayit.para, 99999);
    for (const ad of IHTIYACLAR) Durum.kayit.ihtiyac[ad] = 100;
  }, 500);
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

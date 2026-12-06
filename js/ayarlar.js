// ============================================================
//  AYARLAR — Oyunu kişiselleştirmek için ilk bakacağın dosya
// ============================================================

export const AYARLAR = {
  // İki karakterin ismi ve BAŞLANGIÇ görünümü.
  //  sayfa: varliklar/karakterler/ içindeki LimeZu karakter sayfası
  //  sac / ust / ten: null = sayfadaki orijinal renk, "#hex" = o renge boya
  //  (Oyun içinde evdeki gardıroptan da değiştirilebilir.)
  karakterler: {
    oyuncu1: {
      ad: "Tarık",
      gorunum: { sayfa: "oyuncu1", sac: null, ust: null, ten: null },
    },
    oyuncu2: {
      ad: "Ela",
      gorunum: { sayfa: "oyuncu2", sac: null, ust: null, ten: null },
    },
  },

  // İkinizin buluşacağı "oda". Şifre gibi: tahmin edilmesi zor bir şey yaz.
  odaKodu: "bizim-ev-degistir-beni",

  // Firebase ayarları. BOŞ bırakırsan oyun "yerel modda" çalışır
  // (sevgilinin karakterini bilgisayar oynatır). README'deki adımlara bak.
  firebase: {
    apiKey: "",
    authDomain: "",
    databaseURL: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
  },

  // Başlangıç parası
  baslangicParasi: 500,

  // İhtiyaçların dakikada ne kadar azaldığı (100 üzerinden).
  // Oyun kapalıyken azalmaz, kaldığı yerden devam eder.
  azalmaHizi: { aclik: 2.5, enerji: 1.5, mutluluk: 2, sevgi: 1.5 },

  // Karakterin yürüme hızı (piksel / saniye)
  yurumeHizi: 70,
};

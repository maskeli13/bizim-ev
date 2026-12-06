// ============================================================
//  AYARLAR — Oyunu kişiselleştirmek için ilk bakacağın dosya
// ============================================================

export const AYARLAR = {
  // İki karakterin ismi ve BAŞLANGIÇ görünümü.
  // (Oyun içinde evdeki gardıroptan da değiştirilebilir.)
  //  sac.stil: "kisa" | "uzun" | "topuz"
  //  ust.tip:  "tisort" | "kazak" | "ceket" | "elbise"
  //  alt.tip:  "pantolon" | "sort" | "etek"
  //  aksesuar: null | "fiyonk" | "gozluk"
  karakterler: {
    oyuncu1: {
      ad: "Tarık",
      gorunum: {
        ten: "#f2c79b",
        sac: { stil: "kisa", renk: "#3b2a20" },
        ust: { tip: "tisort", renk: "#3f7fd9" },
        alt: { tip: "pantolon", renk: "#2e3a59" },
        ayakkabi: "#222034",
        aksesuar: null,
      },
    },
    oyuncu2: {
      ad: "Sevgilim", // <-- buraya onun adını yaz :)
      gorunum: {
        ten: "#f6d0aa",
        sac: { stil: "uzun", renk: "#6b3a26" },
        ust: { tip: "elbise", renk: "#e0607e" },
        alt: { tip: "etek", renk: "#e0607e" },
        ayakkabi: "#4a2440",
        aksesuar: "fiyonk",
      },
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

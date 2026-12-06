// ============================================================
//  AYARLAR — Oyunu kişiselleştirmek için ilk bakacağın dosya
// ============================================================

export const AYARLAR = {
  // İki karakterin isimleri ve görünümleri.
  // "sac": "kisa" veya "uzun"  |  renkler: CSS renk kodları (#rrggbb)
  karakterler: {
    oyuncu1: {
      ad: "Tarık",
      sac: "kisa",
      renkler: { sac: "#3b2a20", ten: "#f2c79b", tisort: "#3f7fd9", pantolon: "#2e3a59", ayakkabi: "#222034" },
    },
    oyuncu2: {
      ad: "Sevgilim", // <-- buraya onun adını yaz :)
      sac: "uzun",
      renkler: { sac: "#6b3a26", ten: "#f6d0aa", tisort: "#e0607e", pantolon: "#7a3d6b", ayakkabi: "#4a2440" },
    },
  },

  // İkinizin buluşacağı "oda". Bu bir şifre gibi davranır:
  // tahmin edilmesi zor bir şey yaz (örn. "tarik-ve-x-1402-kalp").
  odaKodu: "bizim-ev-degistir-beni",

  // Firebase ayarları. BOŞ bırakırsan oyun "yerel modda" çalışır:
  // sevgilinin karakterini bilgisayar oynatır (test için birebir).
  // Doldurmak için README.md içindeki "Firebase kurulumu" adımlarına bak.
  firebase: {
    apiKey: "",
    authDomain: "",
    databaseURL: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
  },

  // İhtiyaçların dakikada ne kadar azaldığı (100 üzerinden).
  azalmaHizi: { aclik: 3, enerji: 2, mutluluk: 2.5, sevgi: 2 },

  // Karakterin yürüme hızı (piksel / saniye)
  yurumeHizi: 55,
};

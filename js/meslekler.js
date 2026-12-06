// ============================================================
//  MESLEKLER — Her mesleğin adı, nerede çalışıldığı ve mini oyunu
//  Yeni meslek eklemek için buraya bir kayıt, bir de mini oyun sahnesi ekle.
// ============================================================
export const MESLEKLER = {
  disci: {
    ad: "Dişçi asistanı",
    yer: "disci",
    sahne: "disciOyunu",
    aciklama: "Diş çek, tel tak, diş temizle. Hasta başına 70-200 ₺.",
    enerjiMaliyeti: 8,
    ipucu: "Koltuğa geç! 🦷",
  },
  barista: {
    ad: "Barista",
    yer: "kafe",
    sahne: "baristaOyunu",
    aciklama: "Kahve siparişlerini doğru sırayla hazırla. Müşteri başına 50-130 ₺.",
    enerjiMaliyeti: 6,
    ipucu: "Kafeye dokunup mesaiye başla ☕",
  },
  cicekci: {
    ad: "Çiçekçi",
    yer: "market",
    sahne: "cicekciOyunu",
    aciklama: "Siparişi aklında tut, buketi hazırla. Buket başına 60-180 ₺.",
    enerjiMaliyeti: 5,
    ipucu: "Markete dokunup çiçek tezgahında mesaiye başla 💐",
  },
  kurye: {
    ad: "Kurye",
    yer: "kafe",
    dunya: true, // mini oyun şehrin kendisi (kurye.js)
    aciklama: "Kafeden siparişi al, süre bitmeden adrese götür. Sipariş başına 40-150 ₺.",
    enerjiMaliyeti: 4,
    ipucu: "Kafeye dokunup sipariş al 🛵 (arabayla daha hızlı!)",
  },
  kasiyer: {
    ad: "Kasiyer",
    yer: "avm",
    sahne: "kasiyerOyunu",
    aciklama: "Ürünleri okut, para üstünü doğru ver. Müşteri başına 50-150 ₺.",
    enerjiMaliyeti: 5,
    ipucu: "AVM'de mobilya dükkanına dokunup kasada mesaiye başla 🧾",
  },
};

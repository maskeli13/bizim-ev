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
    ipucu: "Kafeye gir, baristaya dokunup mesaiye başla ☕",
  },
  cicekci: {
    ad: "Çiçekçi",
    yer: "market",
    sahne: "cicekciOyunu",
    aciklama: "Siparişi aklında tut, buketi hazırla. Buket başına 60-180 ₺.",
    enerjiMaliyeti: 5,
    ipucu: "Markete gir, çiçek tezgahına dokunup mesaiye başla 💐",
  },
  kurye: {
    ad: "Kurye",
    yer: "kafe",
    dunya: true, // mini oyun şehrin kendisi (kurye.js)
    aciklama: "Kafeden siparişi al, süre bitmeden adrese götür. Sipariş başına 40-150 ₺.",
    enerjiMaliyeti: 4,
    ipucu: "Kafeye gir, baristadan sipariş al 🛵 (arabayla daha hızlı!)",
  },
  kasiyer: {
    ad: "Kasiyer",
    yer: "avm",
    sahne: "kasiyerOyunu",
    aciklama: "Ürünleri okut, para üstünü doğru ver. Müşteri başına 50-150 ₺.",
    enerjiMaliyeti: 5,
    ipucu: "AVM'de mobilya dükkanına dokunup kasada mesaiye başla 🧾",
  },
  galerici: {
    ad: "Galeri satış danışmanı",
    yer: "galeri",
    sahne: "galericiOyunu",
    aciklama: "Müşterinin isteklerini dinle, ona uygun arabayı bul. Satış başına 100-250 ₺ prim.",
    enerjiMaliyeti: 5,
    ipucu: "Galeride danışman masasına dokunup mesaiye başla 🚗",
  },
  misirci: {
    ad: "Sinema mısırcısı",
    yer: "sinema",
    sahne: "misirciOyunu",
    aciklama: "Kovayı çizgiye kadar doldur, sosu ve içeceği doğru ver. Müşteri başına 70-140 ₺.",
    enerjiMaliyeti: 4,
    ipucu: "Sinemada mısır tezgahına dokunup mesaiye başla 🍿",
  },
};

// ---------- Kariyer kademeleri ----------
// Her başarılı iş (müşteri/sipariş) sayılır; kademe atladıkça maaş artar.
export const KADEMELER = [
  { ad: "Stajyer", is: 0, carpan: 1 },
  { ad: "Çırak", is: 5, carpan: 1.1 },
  { ad: "Kalfa", is: 15, carpan: 1.25 },
  { ad: "Usta", is: 35, carpan: 1.5 },
  { ad: "Efsane", is: 70, carpan: 1.8 },
];

export function kariyer(kayit, id) {
  const sayi = kayit.kariyer?.[id] || 0;
  let i = 0;
  while (i + 1 < KADEMELER.length && sayi >= KADEMELER[i + 1].is) i++;
  const sonraki = KADEMELER[i + 1];
  return { sayi, kademe: KADEMELER[i], sira: i, kalan: sonraki ? sonraki.is - sayi : 0, sonraki };
}

// Bir işi tamamlandı say, maaşı kademe çarpanıyla döndür. Kademe atladıysa yeni kademeyi de verir.
export function isTamamlandi(kayit, id, kazanc) {
  const once = kariyer(kayit, id);
  kayit.kariyer = kayit.kariyer || {};
  kayit.kariyer[id] = once.sayi + 1;
  const sonra = kariyer(kayit, id);
  return { kazanc: Math.round(kazanc * once.kademe.carpan), terfi: sonra.sira > once.sira ? sonra.kademe : null };
}

export function kariyerYazisi(kayit, id) {
  const k = kariyer(kayit, id);
  const bonus = Math.round((k.kademe.carpan - 1) * 100);
  return `${k.kademe.ad}${bonus ? ` (+%${bonus} maaş)` : ""}${k.sonraki ? ` · ${k.sonraki.ad} için ${k.kalan} iş daha` : " · en üst kademe 🏆"}`;
}

// Mini oyun sonuç ekranı için: "+91 ₺" ya da "+100 ₺ (Çırak bonusu dahil)"
export function kazancYazisi(kazanc, kademe) {
  if (!kademe || kademe.carpan <= 1) return `+${kazanc} ₺`;
  return `+${Math.round(kazanc * kademe.carpan)} ₺ <small>(${kademe.ad} bonusu +%${Math.round((kademe.carpan - 1) * 100)} dahil)</small>`;
}

// ============================================================
//  SENKRON — İki iPad'i Firebase Realtime Database ile bağlar
//
//  Veritabanında yapı şöyle:
//  odalar/
//    <odaKodu>/
//      oyuncular/
//        oyuncu1: { x, y, yon, eylem, ihtiyac, cevrimici, ... }
//        oyuncu2: { ... }
//      olay: { tip: "saril", kimden: "oyuncu1", no: "..." }
//
//  Her oyuncu SADECE kendi kaydını yazar, diğerininkini dinler.
// ============================================================
import { AYARLAR } from "./ayarlar.js";

export async function senkronBaslat(benimId, partnerId, { partnerGeldi, olayGeldi, baglantiDegisti }) {
  const fb = AYARLAR.firebase;
  const yerelMod = { yerel: true, durumGonder() {}, olayGonder() {} };

  // Firebase ayarı yoksa: yerel mod (sevgilini bilgisayar oynatır)
  if (!fb.apiKey || !fb.databaseURL) return yerelMod;

  try {
    const F = await import("../kutuphane/firebase.js");
    const app = F.initializeApp(fb);
    const db = F.getDatabase(app);
    const oda = `odalar/${AYARLAR.odaKodu}`;
    const benimRef = F.ref(db, `${oda}/oyuncular/${benimId}`);
    const olayRef = F.ref(db, `${oda}/olay`);

    // Bağlantı durumu: bağlanınca "çevrimiçiyim" yaz, kopunca
    // Firebase sunucusu otomatik olarak "çevrimdışı" yapsın.
    F.onValue(F.ref(db, ".info/connected"), (snap) => {
      const bagli = snap.val() === true;
      baglantiDegisti(bagli);
      if (bagli) {
        F.onDisconnect(benimRef).update({ cevrimici: false });
        F.update(benimRef, { cevrimici: true });
      }
    });

    // Sevgilinin durumunu dinle
    F.onValue(F.ref(db, `${oda}/oyuncular/${partnerId}`), (snap) => partnerGeldi(snap.val()));

    // Olayları dinle (sarılma, öpücük...). İlk gelen değer eskidir, onu atla.
    let ilk = true;
    F.onValue(olayRef, (snap) => {
      const olay = snap.val();
      if (ilk) { ilk = false; return; }
      if (olay && olay.kimden !== benimId) olayGeldi(olay);
    });

    return {
      yerel: false,
      durumGonder: (durum) => F.update(benimRef, { ...durum, cevrimici: true }),
      olayGonder: (olay) =>
        F.set(olayRef, { ...olay, kimden: benimId, no: Math.random().toString(36).slice(2) }),
    };
  } catch (hata) {
    console.error("Firebase bağlanamadı, yerel moda geçiliyor:", hata);
    return { ...yerelMod, hata: String(hata) };
  }
}

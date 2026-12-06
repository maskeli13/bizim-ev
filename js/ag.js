// ============================================================
//  AĞ — İki iPad'i Firebase Realtime Database ile bağlar
//
//  odalar/<odaKodu>/
//    canli/<oyuncu>  : anlık konum (hangi harita, x, y, yön, eylem...)
//    kayit/<oyuncu>  : kalıcı bilgiler (ihtiyaçlar, para, görünüm)
//    olay            : sarılma, öpücük gibi anlık olaylar
//
//  Her oyuncu SADECE kendi kaydını yazar, diğerininkini dinler.
// ============================================================
import { AYARLAR } from "./ayarlar.js";

const dinleyiciler = {};
export const Ag = {
  yerel: true,
  on(olay, fn) { (dinleyiciler[olay] ||= []).push(fn); },
  _yay(olay, veri) { (dinleyiciler[olay] || []).forEach((fn) => fn(veri)); },
  canliGonder() {}, kayitGonder() {}, olayGonder() {},
  async kayitAl() { return null; },
};

export async function agBaslat(benimId, partnerId) {
  const fb = AYARLAR.firebase;
  if (!fb.apiKey || !fb.databaseURL) return Ag; // yerel mod
  try {
    const F = await import("../kutuphane/firebase.js");
    const db = F.getDatabase(F.initializeApp(fb));
    const oda = `odalar/${AYARLAR.odaKodu}`;
    const canliRef = F.ref(db, `${oda}/canli/${benimId}`);
    const kayitRef = F.ref(db, `${oda}/kayit/${benimId}`);
    const olayRef = F.ref(db, `${oda}/olay`);

    F.onValue(F.ref(db, ".info/connected"), (snap) => {
      const bagli = snap.val() === true;
      Ag._yay("baglanti", bagli);
      if (bagli) {
        F.onDisconnect(canliRef).update({ cevrimici: false });
        F.update(canliRef, { cevrimici: true });
      }
    });
    F.onValue(F.ref(db, `${oda}/canli/${partnerId}`), (s) => Ag._yay("partner", s.val()));
    let ilk = true;
    F.onValue(olayRef, (s) => {
      const o = s.val();
      if (ilk) { ilk = false; return; }
      if (o && o.kimden !== benimId) Ag._yay("olay", o);
    });

    Object.assign(Ag, {
      yerel: false,
      canliGonder: (d) => F.update(canliRef, { ...d, cevrimici: true }),
      kayitGonder: (k) => F.set(kayitRef, k),
      olayGonder: (o) => F.set(olayRef, { ...o, kimden: benimId, no: Math.random().toString(36).slice(2) }),
      kayitAl: async () => (await F.get(kayitRef)).val(),
    });
  } catch (hata) {
    console.error("Firebase bağlanamadı, yerel moda geçiliyor:", hata);
  }
  return Ag;
}

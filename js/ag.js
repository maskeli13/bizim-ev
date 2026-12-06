// ============================================================
//  AĞ — İki iPad'i Firebase Realtime Database ile bağlar
//
//  odalar/<odaKodu>/
//    canli/<oyuncu>  : anlık konum (hangi harita, x, y, yön, eylem...)
//    kayit/<oyuncu>  : kalıcı bilgiler (ihtiyaçlar, para, görünüm)
//    olay            : sarılma, öpücük gibi anlık olaylar
//    sinema          : perdede açık film (YouTube kimliği, oynuyor mu, kaçıncı saniye)
//    foto            : evdeki çerçevedeki fotoğrafınız (küçük resim)
//    ortak           : ikinizin ortak eşyaları (evcil hayvanlar, mama, bebek...)
//
//  Her oyuncu SADECE kendi kaydını yazar, diğerininkini dinler.
//  "ortak" ikisi tarafından da yazılır; en yeni zamanlı olan geçerli.
// ============================================================
import { AYARLAR } from "./ayarlar.js";

const dinleyiciler = {};
export const Ag = {
  yerel: true,
  on(olay, fn) { (dinleyiciler[olay] ||= []).push(fn); },
  _yay(olay, veri) { (dinleyiciler[olay] || []).forEach((fn) => fn(veri)); },
  benimId: null,
  saatFarki: 0, // telefon saati ile Firebase saati arasındaki fark (ms)
  canliGonder() {}, kayitGonder() {}, olayGonder() {}, ortakGonder() {}, sinemaGonder() {}, fotoGonder() {},
  // Konsol oyunları (ping pong, satranç...): odalar/<oda>/konsol/<yol>
  konsolYaz() {}, konsolGuncelle() {}, konsolDinle() { return () => {}; },
  async kayitAl() { return null; },
};

export async function agBaslat(benimId, partnerId) {
  Ag.benimId = benimId;
  const fb = AYARLAR.firebase;
  if (!fb.apiKey || !fb.databaseURL) return Ag; // yerel mod
  try {
    const F = await import("../kutuphane/firebase.js");
    const db = F.getDatabase(F.initializeApp(fb));
    const oda = `odalar/${AYARLAR.odaKodu}`;
    const canliRef = F.ref(db, `${oda}/canli/${benimId}`);
    const kayitRef = F.ref(db, `${oda}/kayit/${benimId}`);
    const olayRef = F.ref(db, `${oda}/olay`);
    const ortakRef = F.ref(db, `${oda}/ortak`);
    const sinemaRef = F.ref(db, `${oda}/sinema`);
    F.onValue(sinemaRef, (s) => Ag._yay("sinema", s.val()));
    const fotoRef = F.ref(db, `${oda}/foto`);
    F.onValue(fotoRef, (s) => Ag._yay("foto", s.val()));
    F.onValue(F.ref(db, ".info/serverTimeOffset"), (s) => { Ag.saatFarki = Number(s.val()) || 0; });
    F.onValue(ortakRef, (s) => { if (s.val()) Ag._yay("ortak", s.val()); });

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
      ortakGonder: (o) => F.set(ortakRef, o),
      sinemaGonder: (o) => F.set(sinemaRef, o),
      fotoGonder: (o) => F.set(fotoRef, o),
      konsolYaz: (yol, v) => F.set(F.ref(db, `${oda}/konsol/${yol}`), v),
      konsolGuncelle: (yol, v) => F.update(F.ref(db, `${oda}/konsol/${yol}`), v),
      konsolDinle: (yol, fn) => F.onValue(F.ref(db, `${oda}/konsol/${yol}`), (s) => fn(s.val())), // kapatma fonksiyonu döner
    });
  } catch (hata) {
    console.error("Firebase bağlanamadı, yerel moda geçiliyor:", hata);
  }
  return Ag;
}

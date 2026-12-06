// ============================================================
//  SİNEMA — YouTube linkiyle birlikte film izleme
//
//  Biriniz perdeye dokunup bir YouTube linki yapıştırır. Video,
//  oyundaki sinema perdesinin tam üstünde açılır. Oynat / duraklat
//  / ileri-geri sarma ikinizde aynı anda olur (Firebase: sinema/).
//
//  Senkron mantığı: paylaşılan durum { videoId, oynuyor, saniye, zaman }.
//  Video oynuyorsa şu anki doğru saniye = saniye + (şimdi - zaman).
//  Her iki taraf da 4 saniyede bir kontrol eder; 2 saniyeden fazla
//  kaymışsa düzeltir.
// ============================================================
import { Ag } from "./ag.js";
import { efekt, muzikCal } from "./ses.js";
import * as UI from "./arayuz.js";
import { partnerAd } from "./durum.js";
import { aniKaydet } from "./anilar.js";

const $ = (s) => document.querySelector(s);

export const Sinema = {
  durum: null, // paylaşılan durum (son bilinen)
  oyuncu: null, // YT.Player
  hazir: false,
  sahne: null,
  acik: false,
  programlaDegisti: 0, // kendi yaptığımız oynat/durdur olaylarını kullanıcınınkinden ayırmak için
};

// ---------- YouTube linkinden video kimliği ----------
export function videoKimligi(metin) {
  if (!metin) return null;
  metin = metin.trim();
  if (/^[\w-]{11}$/.test(metin)) return metin;
  const m = metin.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// ---------- YouTube kütüphanesini yükle (bir kere) ----------
let ytSozu = null;
function ytYukle() {
  if (window.YT?.Player) return Promise.resolve();
  if (ytSozu) return ytSozu;
  ytSozu = new Promise((coz, red) => {
    const onceki = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { onceki?.(); coz(); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { ytSozu = null; red(new Error("YouTube yüklenemedi")); };
    document.head.appendChild(s);
  });
  return ytSozu;
}

// ---------- Paylaşılan durum ----------
const simdi = () => Date.now() + (Ag.saatFarki || 0);
function beklenenSaniye(d = Sinema.durum) {
  if (!d) return 0;
  return d.oynuyor ? d.saniye + (simdi() - d.zaman) / 1000 : d.saniye;
}
function durumGonder(degisim) {
  const d = { ...(Sinema.durum || {}), ...degisim, zaman: simdi(), kimden: Ag.benimId || "", no: Math.random().toString(36).slice(2) };
  Sinema.durum = d;
  Ag.sinemaGonder(d);
}

// Sevgilinden (ya da ilk açılışta Firebase'den) durum geldi
export function sinemaDurumuGeldi(d) {
  const eski = Sinema.durum;
  if (!d || (eski && d.no === eski.no)) return;
  Sinema.durum = d;
  if (!Sinema.sahne) return;
  const yeniFilm = d.videoId && d.videoId !== eski?.videoId;
  if (yeniFilm && d.kimden !== Ag.benimId && eski) UI.bildirim(`${partnerAd()} perdede yeni bir film açtı 🎬`);
  if (d.videoId && (Sinema.acik || yeniFilm)) perdeyiAc();
  else if (!d.videoId && Sinema.acik) perdeyiKapat();
  else uygula();
}

// ---------- Oyuncuya uygula ----------
function uygula() {
  const o = Sinema.oyuncu, d = Sinema.durum;
  if (!o || !Sinema.hazir || !d?.videoId) return;
  // iPad'de getVideoData() oynatmadan önce boş dönebiliyor; o yüzden yüklediğimiz kimliği kendimiz tutuyoruz
  if (Sinema.yuklenen !== d.videoId) {
    Sinema.programlaDegisti = Date.now();
    Sinema.yuklenen = d.videoId;
    o.loadVideoById({ videoId: d.videoId, startSeconds: beklenenSaniye() });
    if (d.oynuyor) oynamazsaDokunIste();
    if (!d.oynuyor) setTimeout(() => { Sinema.programlaDegisti = Date.now(); o.pauseVideo(); }, 800);
    return;
  }
  const hedef = beklenenSaniye();
  const fark = Math.abs((o.getCurrentTime?.() || 0) - hedef);
  const calisiyor = o.getPlayerState?.() === 1;
  if (fark > 2) { Sinema.programlaDegisti = Date.now(); o.seekTo(hedef, true); }
  if (d.oynuyor && !calisiyor) { Sinema.programlaDegisti = Date.now(); o.playVideo(); oynamazsaDokunIste(); }
  if (!d.oynuyor && calisiyor) { Sinema.programlaDegisti = Date.now(); o.pauseVideo(); }
  dugmeleriGuncelle();
}

// YouTube'un kendi düğmeleriyle oynatıp durdurursan
function durumDegisti(e) {
  if (Date.now() - Sinema.programlaDegisti < 1500) return dugmeleriGuncelle();
  const d = Sinema.durum, o = Sinema.oyuncu;
  if (!d) return;
  if (e.data === 1 && !d.oynuyor) durumGonder({ oynuyor: true, saniye: o.getCurrentTime() });
  else if (e.data === 1 && d.oynuyor) uygula(); // filme sonradan katıldın: doğru yere sar
  else if (e.data === 2 && d.oynuyor) durumGonder({ oynuyor: false, saniye: o.getCurrentTime() });
  else if (e.data === 0) durumGonder({ oynuyor: false, saniye: 0 });
  dugmeleriGuncelle();
}

// ---------- Perde (HTML katmanı) ----------
async function perdeyiAc() {
  const kutu = $("#sinema");
  kutu.hidden = false;
  Sinema.acik = true;
  muzikCal(null);
  if (Sinema.oyuncu) return uygula();
  try { await ytYukle(); } catch {
    kutu.hidden = true; Sinema.acik = false;
    return UI.bildirim("YouTube açılamadı 😕 İnternet bağlantını kontrol et");
  }
  if (Sinema.oyuncu || !Sinema.acik) return;
  const d = Sinema.durum;
  Sinema.yuklenen = d?.videoId;
  Sinema.oyuncu = new YT.Player("sinema-video", {
    videoId: d?.videoId,
    host: "https://www.youtube.com",
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1, enablejsapi: 1, origin: location.origin, start: Math.floor(beklenenSaniye()) },
    events: {
      onReady: () => { Sinema.hazir = true; uygula(); },
      onStateChange: (e) => { if (e.data === 1) dokunGizle(); durumDegisti(e); },
      onError: (e) => {
        const kod = e?.data;
        const neden = kod === 101 || kod === 150 ? "videonun sahibi başka sitelerde oynatılmasına izin vermiyor"
          : kod === 100 ? "video bulunamadı (silinmiş ya da gizli)"
          : kod === 2 ? "link hatalı görünüyor"
          : kod === 153 ? "YouTube oynatıcı ayarı reddedildi, sayfayı yenileyip tekrar dene"
          : "YouTube bu videoyu açamadı";
        UI.bildirim(`Bu video açılamadı 😕 ${neden}. Başka bir link dene (hata ${kod})`);
      },
    },
  });
}

// iPad/iPhone, kullanıcı dokunmadan videonun sesli başlamasına izin vermez.
// Oynat dendiği halde 2 sn içinde başlamazsa büyük bir "dokun" düğmesi gösteririz.
let dokunZamanlayici = null;
function oynamazsaDokunIste() {
  clearTimeout(dokunZamanlayici);
  dokunZamanlayici = setTimeout(() => {
    const o = Sinema.oyuncu;
    if (!o || !Sinema.acik || !Sinema.durum?.oynuyor || o.getPlayerState?.() === 1) return;
    let d = $("#sinema-dokun");
    if (!d) {
      d = document.createElement("button");
      d.id = "sinema-dokun";
      $("#sinema-perde").appendChild(d);
    }
    d.textContent = "▶ İzlemek için dokun";
    d.hidden = false;
    d.onclick = (e) => {
      e.stopPropagation();
      Sinema.programlaDegisti = Date.now();
      o.seekTo(beklenenSaniye(), true);
      o.playVideo();
      // Yine de başlamazsa sessiz başlat, sesi açma düğmesi göster
      setTimeout(() => {
        if (o.getPlayerState?.() === 1) return dokunGizle();
        o.mute(); o.playVideo();
        d.textContent = "🔊 Sesi aç";
        d.onclick = (e2) => { e2.stopPropagation(); o.unMute(); dokunGizle(); };
      }, 1200);
    };
  }, 2000);
}
function dokunGizle() { clearTimeout(dokunZamanlayici); const d = $("#sinema-dokun"); if (d && d.textContent !== "🔊 Sesi aç") d.hidden = true; }

function perdeyiKapat() {
  Sinema.acik = false;
  Sinema.hazir = false;
  try { Sinema.oyuncu?.destroy(); } catch {}
  Sinema.oyuncu = null;
  Sinema.yuklenen = null;
  clearTimeout(dokunZamanlayici);
  const kutu = $("#sinema");
  kutu.hidden = true;
  // destroy() iframe'i sildiği için yer tutucuyu yeniden koy
  $("#sinema-perde").innerHTML = '<div id="sinema-video"></div>';
  if (Sinema.sahne) muzikCal(Sinema.sahne.def.muzik);
}

function dugmeleriGuncelle() {
  const d = Sinema.durum;
  $("#sinema-oynat").textContent = d?.oynuyor ? "⏸ Duraklat" : "▶ Oynat";
}

// ---------- Oyun tarafı ----------
// Perdeye dokununca
export async function perdeMenusu() {
  const d = Sinema.durum;
  const secenekler = [{ yazi: d?.videoId ? "Başka film aç 🔗" : "Film aç 🔗 (YouTube linki)", fn: filmSor }];
  if (d?.videoId) secenekler.unshift({ yazi: "Perdeyi göster 🎬", fn: perdeyiAc });
  UI.menuAc("Sinema perdesi 🎬 Açtığın filmi ikiniz aynı anda izlersiniz", secenekler);
}

async function filmSor() {
  const link = await UI.metinSor("YouTube linki", "YouTube'da videoyu aç → Paylaş → Bağlantıyı kopyala, sonra buraya yapıştır", "");
  if (!link) return;
  const id = videoKimligi(link);
  if (!id) { efekt("hata"); return UI.bildirim("Bu bir YouTube linkine benzemiyor 🤔"); }
  efekt("tamam");
  durumGonder({ videoId: id, oynuyor: false, saniye: 0 });
  aniKaydet("sinema");
  perdeyiAc();
  UI.bildirim(`Film hazır 🍿 ▶ Oynat'a basınca ${partnerAd()} da aynı anda izler`);
}

// Sinema haritasına girince / çıkınca
export function sinemaBasla(sahne) {
  Sinema.sahne = sahne;
  $("#sinema-oynat").onclick = () => {
    efekt("tik");
    const o = Sinema.oyuncu;
    const saniye = o?.getCurrentTime ? o.getCurrentTime() : beklenenSaniye();
    durumGonder({ oynuyor: !Sinema.durum?.oynuyor, saniye });
    uygula();
  };
  const sar = (fark) => () => {
    efekt("tik");
    durumGonder({ saniye: Math.max(0, beklenenSaniye() + fark) });
    uygula();
  };
  $("#sinema-geri").onclick = sar(-10);
  $("#sinema-ileri").onclick = sar(10);
  $("#sinema-kapat").onclick = () => { efekt("tik"); perdeyiKapat(); };
  $("#sinema-buyut").onclick = () => {
    efekt("tik");
    const buyuk = $("#sinema").classList.toggle("buyuk");
    $("#sinema-buyut").textContent = buyuk ? "🗗 Küçült" : "⛶ Büyüt";
  };
  if (Sinema.durum?.videoId && Sinema.durum.oynuyor) perdeyiAc();
}
export function sinemaBitir() {
  if (Sinema.acik) perdeyiKapat();
  Sinema.sahne = null;
}

// Her karede: perdeyi oyundaki perdenin üstüne hizala, arada senkron kontrolü
let kontrolSayaci = 0;
export function sinemaGuncelle(sahne, dt) {
  if (!Sinema.acik) return;
  const n = sahne.nesneler.perde, sp = sahne.nesneSpritelari?.perde;
  const el = $("#sinema-perde");
  if ($("#sinema").classList.contains("buyuk")) {
    // Büyük mod: ekranın ortasında, düğmelere yer bırakarak
    const w = Math.min(innerWidth * 0.94, (innerHeight - 140) * 16 / 9), h = w * 9 / 16;
    const stil = `left:${Math.round((innerWidth - w) / 2)}px;top:${Math.round(Math.max(64, (innerHeight - h) / 2 - 20))}px;width:${Math.round(w)}px;height:${Math.round(h)}px`;
    if (el.getAttribute("style") !== stil) el.setAttribute("style", stil);
  } else if (n && sp) {
    const b = sp.getBounds();
    const [x1, yUst] = sahne._ekrana(b.x + 20, b.y + 8), [x2, y2] = sahne._ekrana(b.right - 20, b.bottom - 8);
    const y1 = Math.max(yUst, ($("#hud")?.getBoundingClientRect().bottom || 0) + 6); // üst bilgi çubuğunun altında kalsın
    // 16:9 oranını koru, perdenin ortasına yerleştir
    let w = x2 - x1, h = y2 - y1;
    if (w / h > 16 / 9) w = h * 16 / 9; else h = w * 9 / 16;
    const stil = `left:${Math.round((x1 + x2 - w) / 2)}px;top:${Math.round((y1 + y2 - h) / 2)}px;width:${Math.round(w)}px;height:${Math.round(h)}px`;
    if (el.getAttribute("style") !== stil) el.setAttribute("style", stil);
  }
  kontrolSayaci -= dt;
  if (kontrolSayaci <= 0) { kontrolSayaci = 4000; uygula(); }
}

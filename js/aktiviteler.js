// ============================================================
//  AKTİVİTELER — şehirdeki etkinlik binaları
//  kütüphane, fırın, spor salonu, restoran, müze, sera,
//  lunapark (dönme dolap), deniz feneri, dondurmacı, kamp ateşi, sahil.
//  Binalara girilmez: dokununca bu menüler açılır.
//  Kısa etkinlikler ekranın ortasında küçük bir "sahne kartı" gösterir.
// ============================================================
import { Durum, durumKaydet, ihtiyacEkle, paraEkle, partnerAd } from "./durum.js";
import { esyaTanimla, ekle } from "./envanter.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { dolabaBin, lunaparkKur } from "./lunapark.js";
import { kareMerkezi } from "./motor/karakter.js";
import { OrtakDurum } from "./ortakDurum.js";

// Fırından çantaya giren yiyecekler
const YIYECEK = (id, ad, ikon, ye) => ({ id, ad, ikon, ye, tur: "yemek",
  aciklama: Object.entries(ye).map(([k, v]) => `${{ aclik: "tokluk", enerji: "enerji", mutluluk: "keyif" }[k]} +${v}`).join(" ") });
const FIRIN = [
  [YIYECEK("yemek_simit", "Simit", "🥯", { aclik: 18, mutluluk: 3 }), 12],
  [YIYECEK("yemek_pogaca", "Poğaça", "🥐", { aclik: 20, mutluluk: 3 }), 15],
  [YIYECEK("yemek_acma", "Açma", "🥖", { aclik: 18, mutluluk: 4 }), 15],
  [YIYECEK("yemek_kurabiye", "Kurabiye", "🍪", { aclik: 8, mutluluk: 8 }), 10],
  [YIYECEK("yemek_dondurma", "Dondurma", "🍦", { aclik: 6, mutluluk: 12 }), 20],
];
esyaTanimla(FIRIN.map(([e]) => e));
const PASTANE = [
  [YIYECEK("yemek_cupcake", "Cupcake", "🧁", { aclik: 10, mutluluk: 10 }), 18],
  [YIYECEK("yemek_ekler", "Ekler", "🥐", { aclik: 12, mutluluk: 9 }), 15],
  [YIYECEK("yemek_cheesecake", "Cheesecake", "🍰", { aclik: 18, mutluluk: 12 }), 30],
  [YIYECEK("yemek_baklava", "Baklava", "🍯", { aclik: 20, mutluluk: 14 }), 35],
];
esyaTanimla(PASTANE.map(([e]) => e));

const MUZE_ESERLERI = [
  ["tablo1", "Sabah Işığı", "Leyla Aras, 1921"], ["tablo3", "Mavi Pencere", "Kerem Sayın, 1954"],
  ["tabloDeniz", "Dalgaların Şarkısı", "İsimsiz, 19. yy"], ["tablo5", "Kırmızı Ev", "Nur Esen, 1988"],
  ["tabloGunbatimi", "Gün Batımı", "Ali Rıza Bey, 1902"], ["tablo7", "Bahar", "Deniz Ak, 2011"],
  ["tabloOrman", "Ormanda Yürüyüş", "Selim Ay, 1936"], ["tablo9", "Sessizlik", "Mira Tan, 1975"],
];
const KITAPLAR = ["eski bir aşk romanı", "uzay hakkında bir ansiklopedi", "bir yemek kitabı", "komik bir çizgi roman",
  "bir şiir kitabı", "dedektif romanı", "dünya gezisi anıları", "bitki bakımı rehberi"];

const kayit = () => (Durum.kayit.aktivite ||= {});
const ode = (fiyat) => {
  if (Durum.kayit.para < fiyat) { UI.bildirim("Paran yetmiyor 💸"); efekt("hata"); return false; }
  if (fiyat) { paraEkle(-fiyat); efekt("para"); }
  return true;
};
// Sevgilin yakındaysa (ekranda, birkaç kare içinde) bazı etkinlikler ikinize birden iyi gelir
export function partnerYakin(sahne, kare = 5) {
  const p = sahne.partner?.sprite, b = sahne.ben?.sprite;
  return !!(p && b && p.visible && Math.hypot(p.x - b.x, p.y - b.y) < kare * 16);
}

// ---------- Sahne kartı: emoji + yazı + ilerleme çubuğu ----------
function kart(ikon, baslik, alt, sure) {
  return new Promise((bitti) => {
    const el = document.createElement("div");
    el.className = "etkinlik-kart";
    el.innerHTML = `<div class="ek-ikon"></div><div class="ek-baslik"></div><div class="ek-alt"></div><div class="ek-cubuk"><i></i></div>`;
    el.querySelector(".ek-ikon").textContent = ikon;
    el.querySelector(".ek-baslik").textContent = baslik;
    el.querySelector(".ek-alt").textContent = alt || "";
    document.body.appendChild(el);
    const cubuk = el.querySelector(".ek-cubuk i");
    cubuk.style.transition = `width ${sure}ms linear`;
    requestAnimationFrame(() => requestAnimationFrame(() => (cubuk.style.width = "100%")));
    setTimeout(() => { el.classList.add("gidiyor"); setTimeout(() => el.remove(), 250); bitti(); }, sure);
  });
}
async function etkinlik(sahne, { ikon, baslik, alt, sure = 3000, etki, birlikte, ses, sonra }) {
  sahne.ben.durdur?.();
  sahne.sinematik = true;
  if (ses) efekt(ses);
  await kart(ikon, baslik, alt, sure);
  sahne.sinematik = false;
  const yakin = birlikte && partnerYakin(sahne);
  if (etki) ihtiyacEkle(etki);
  if (yakin) ihtiyacEkle(birlikte);
  durumKaydet();
  sahne.ben.ikonGoster?.(yakin ? "kalp" : "yildiz");
  efekt(yakin ? "kalp" : "tamam");
  UI.bildirim(sonra ? sonra(yakin) : yakin ? `${partnerAd()} ile birlikte çok güzeldi 💕` : `${baslik} ✓`);
}

// ---------- Mini oyun: hızlı dokunma (spor salonu) ----------
function dokunmaOyunu(baslik, ikon, sure = 6000) {
  return new Promise((bitti) => {
    const el = document.createElement("div");
    el.className = "etkinlik-kart oyun";
    el.innerHTML = `<div class="ek-ikon"></div><div class="ek-baslik"></div><div class="ek-alt">Olabildiğince hızlı dokun!</div><button class="ek-dugme">💪 BAS!</button><div class="ek-cubuk"><i></i></div><div class="ek-sayi">0</div>`;
    el.querySelector(".ek-ikon").textContent = ikon;
    el.querySelector(".ek-baslik").textContent = baslik;
    document.body.appendChild(el);
    let n = 0;
    const d = el.querySelector(".ek-dugme"), sayi = el.querySelector(".ek-sayi"), ik = el.querySelector(".ek-ikon");
    d.onpointerdown = (e) => { e.preventDefault(); n++; sayi.textContent = n; efekt("tik"); ik.style.transform = `scale(${1 + (n % 2) * 0.15})`; };
    const cubuk = el.querySelector(".ek-cubuk i");
    cubuk.style.transition = `width ${sure}ms linear`;
    requestAnimationFrame(() => requestAnimationFrame(() => (cubuk.style.width = "100%")));
    setTimeout(() => { d.disabled = true; el.classList.add("gidiyor"); setTimeout(() => el.remove(), 250); bitti(n); }, sure);
  });
}

// ---------- Müze: tablo tablo gezme ----------
function muzeGezisi(sahne) {
  sahne.sinematik = true;
  const sira = [...MUZE_ESERLERI].sort(() => Math.random() - 0.5).slice(0, 5);
  let i = 0;
  const el = document.createElement("div");
  el.className = "etkinlik-kart muze";
  el.innerHTML = `<div class="ek-cerceve"><img alt=""></div><div class="ek-baslik"></div><div class="ek-alt"></div><button class="ek-dugme">Sonraki eser ▶</button>`;
  document.body.appendChild(el);
  const goster = () => {
    const [res, ad, sanatci] = sira[i];
    el.querySelector("img").src = `varliklar/interiors/${res}.png`;
    el.querySelector(".ek-baslik").textContent = `“${ad}”`;
    el.querySelector(".ek-alt").textContent = `${sanatci} · ${i + 1}/${sira.length}`;
    el.querySelector(".ek-dugme").textContent = i === sira.length - 1 ? "Müzeden çık 🚪" : "Sonraki eser ▶";
    efekt("sayfa");
  };
  el.querySelector(".ek-dugme").onclick = () => {
    if (++i < sira.length) return goster();
    el.remove();
    sahne.sinematik = false;
    ihtiyacEkle({ mutluluk: 20 });
    const yakin = partnerYakin(sahne);
    if (yakin) ihtiyacEkle({ sevgi: 10 });
    durumKaydet();
    efekt("tamam");
    UI.bildirim(yakin ? "Sanat dolu bir randevu 🖼️💕" : "Ne güzel eserlerdi 🖼️");
  };
  goster();
}

// ---------- Kamera turu (dönme dolap / deniz feneri) ----------
function kameraTuru(sahne, duraklar, sure, bitince) {
  const cam = sahne.cameras.main, zoom = cam.zoom;
  sahne.sinematik = true;
  sahne.ben.durdur?.();
  cam.stopFollow();
  let i = 0;
  const sonraki = () => {
    if (i >= duraklar.length) {
      cam.zoomTo(zoom, 900);
      cam.pan(sahne.ben.sprite.x, sahne.ben.sprite.y, 900, "Sine.easeInOut", false, (c, t) => {
        if (t < 1) return;
        cam.startFollow(sahne.ben.sprite, true, 0.15, 0.15, 0, 12);
        sahne.sinematik = false;
        bitince?.();
      });
      return;
    }
    const [x, y, z] = duraklar[i++];
    cam.zoomTo(zoom * z, sure);
    cam.pan(x, y, sure, "Sine.easeInOut", false, (c, t) => { if (t >= 1) sahne.time.delayedCall(500, sonraki); });
  };
  sonraki();
}


// ---------- Hızlı ulaşım (otobüs ve tren) ----------
function duraklar(sahne) {
  const g = sahne.def.girisler, n = sahne.def.nesneler;
  return [
    ["🏠 Evimiz", g.evKapisi?.kare], ["🛍️ AVM", g.avmKapisi?.kare], ["🎬 Sinema", g.sinemaKapisi?.kare], ["🕯️ Restoran", g.restoranKapisi?.kare],
    ["🎡 Lunapark", n.lunapark?.hedefKare], ["🏖️ Sahil ve iskele", [sahne.G - 17, 72]], ["⛺ Kamp ve göl", n.kamp?.hedefKare],
    ["🚉 Güney mahallesi (gar)", n.istasyon?.hedefKare], ["⛏️ Mağara", g.magaraKapisi?.kare],
  ].filter(([, k]) => k);
}
function isinlan(sahne, kare, yazi) {
  const cam = sahne.cameras.main;
  sahne.sinematik = true; sahne.ben.durdur?.();
  cam.fadeOut(350, 0, 0, 0);
  cam.once("camerafadeoutcomplete", () => {
    [sahne.ben.x, sahne.ben.y] = kareMerkezi(kare);
    sahne.ben.yon = "on";
    cam.centerOn(sahne.ben.x, sahne.ben.y);
    cam.fadeIn(450, 0, 0, 0);
    sahne.sinematik = false;
    UI.bildirim(yazi);
  });
}
function ulasimMenusu(sahne, { baslik, fiyat, arac }) {
  if (sahne.ben.arac) return UI.bildirim("Önce arabandan in 🚗");
  UI.menuAc(`${baslik} · Bilet ${fiyat} ₺ · Paran: ${Durum.kayit.para} ₺`, duraklar(sahne).map(([ad, kare]) => ({ yazi: ad, fn: () => {
    if (!ode(fiyat)) return;
    efekt("korna");
    isinlan(sahne, kare, `${arac === "tren" ? "🚆" : "🚌"} ${ad.replace(/^\S+ /, "")} durağına geldin`);
  } })));
}

// ---------- Menüler ----------
const MENULER = {
  kutuphane: (sahne) => UI.menuAc("Kütüphane 📚 · Sessiz ve huzurlu", [
    { yazi: "📖 Bir kitap oku", fn: () => {
      const k = KITAPLAR[Math.floor(Math.random() * KITAPLAR.length)];
      etkinlik(sahne, { ikon: "📖", baslik: "Kitap okuyorsun", alt: `Rafta ${k} buldun`, sure: 3500, ses: "sayfa",
        etki: { mutluluk: 14, enerji: -3 }, birlikte: { sevgi: 8 }, sonra: (y) => (y ? `Yan yana kitap okumak 📚💕` : `Okudun: ${k} 📖`) });
    } },
    { yazi: "🧠 Meslek kitaplarına çalış (yarın daha iyi kazan)", fn: () => {
      const bugun = new Date().toDateString();
      if (kayit().calisma === bugun) return UI.bildirim("Bugün yeterince çalıştın, beynin yandı 😅 Yarın gel");
      etkinlik(sahne, { ikon: "📝", baslik: "Ders çalışıyorsun", alt: "Not alıyorsun, sayfalar çevriliyor…", sure: 4000, ses: "sayfa",
        etki: { enerji: -8, mutluluk: 4 }, sonra: () => { kayit().calisma = bugun; Durum.kayit.kariyerBonus = bugun; durumKaydet(); return "Bugünkü mesailerde +%10 kazanç 🎓"; } });
    } },
  ]),
  firin: (sahne) => UI.menuAc(`Fırın 🥖 · Sıcak sıcak · Paran: ${Durum.kayit.para} ₺`, [
    ...FIRIN.filter(([e]) => e.id !== "yemek_dondurma").map(([e, f]) => ({ yazi: `${e.ikon} ${e.ad} (çantaya) — ${f} ₺`, fn: () => {
      if (!ode(f)) return;
      ekle(e.id); durumKaydet(); UI.bildirim(`${e.ad} çantana girdi 🎒`);
    } })),
    { yazi: "☕ Çay + simit, burada ye — 18 ₺", fn: () => { if (ode(18)) etkinlik(sahne, { ikon: "🥯", baslik: "Çay simit keyfi", sure: 2500, ses: "yemek", etki: { aclik: 22, mutluluk: 6 }, birlikte: { sevgi: 5 } }); } },
  ]),
  spor: (sahne) => UI.menuAc(`Spor salonu 🏋️ · Giriş 20 ₺ · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🏋️ Ağırlık kaldır (mini oyun) — 20 ₺", fn: async () => {
      if (Durum.kayit.ihtiyac.enerji < 15) return UI.bildirim("Çok yorgunsun, önce dinlen 😴");
      if (!ode(20)) return;
      sahne.sinematik = true;
      const n = await dokunmaOyunu("Ağırlık kaldır!", "🏋️");
      sahne.sinematik = false;
      const puan = Math.min(30, Math.round(n / 1.5));
      ihtiyacEkle({ mutluluk: puan, enerji: -15 }); durumKaydet();
      kayit().rekor = Math.max(kayit().rekor || 0, n);
      efekt("tamam"); UI.bildirim(`${n} tekrar! 💪 Keyif +${puan} · Rekorun: ${kayit().rekor}`);
    } },
    { yazi: "🏃 Koşu bandı — 20 ₺", fn: () => { if (Durum.kayit.ihtiyac.enerji < 15) return UI.bildirim("Çok yorgunsun 😴"); if (ode(20)) etkinlik(sahne, { ikon: "🏃", baslik: "Koşu bandındasın", alt: "Tempo artıyor…", sure: 4000, ses: "adim", etki: { mutluluk: 15, enerji: -12, aclik: -8 } }); } },
    { yazi: "🧘 Çift yogası — 30 ₺", fn: () => { if (ode(30)) etkinlik(sahne, { ikon: "🧘", baslik: "Yoga yapıyorsunuz", alt: "Derin nefes al… ver…", sure: 4500, etki: { mutluluk: 12, enerji: 5 }, birlikte: { sevgi: 15 } }); } },
  ]),
  restoran: (sahne) => UI.menuAc(`Restoran 🍝 · Mum ışığında · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🕯️ Romantik akşam yemeği — 120 ₺", fn: () => {
      if (!ode(120)) return;
      etkinlik(sahne, { ikon: "🕯️", baslik: "Romantik akşam yemeği", alt: "Keman çalıyor, mumlar yanıyor…", sure: 5000, ses: "nota",
        etki: { aclik: 60, mutluluk: 20 }, birlikte: { sevgi: 35 }, sonra: (y) => (y ? `${partnerAd()} ile unutulmaz bir akşam 🕯️💕` : "Yalnız ama lezzetliydi… Bir dahakine sevgilinle gel 🕯️") });
    } },
    { yazi: "🍕 Pizza — 45 ₺", fn: () => { if (ode(45)) etkinlik(sahne, { ikon: "🍕", baslik: "Pizza yiyorsun", sure: 2500, ses: "yemek", etki: { aclik: 45, mutluluk: 6 }, birlikte: { sevgi: 6 } }); } },
    { yazi: "🍝 Makarna — 40 ₺", fn: () => { if (ode(40)) etkinlik(sahne, { ikon: "🍝", baslik: "Makarna yiyorsun", sure: 2500, ses: "yemek", etki: { aclik: 40, mutluluk: 5 }, birlikte: { sevgi: 6 } }); } },
    { yazi: "🍰 Tatlı tabağı — 30 ₺", fn: () => { if (ode(30)) etkinlik(sahne, { ikon: "🍰", baslik: "Tatlı keyfi", sure: 2000, ses: "yemek", etki: { aclik: 15, mutluluk: 12 }, birlikte: { sevgi: 6 } }); } },
  ]),
  otobus: (sahne) => ulasimMenusu(sahne, { baslik: "Otobüs durağı 🚌", fiyat: 5, arac: "otobus" }),
  istasyon: (sahne) => UI.menuAc(`Tren garı 🚉 · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🚆 Trenle bir yere git — 15 ₺", fn: () => ulasimMenusu(sahne, { baslik: "Tren 🚆", fiyat: 15, arac: "tren" }) },
    { yazi: "🌄 Manzaralı tren turu (şehrin etrafında) — 30 ₺", fn: () => {
      if (!ode(30)) return;
      efekt("nota"); UI.bildirim("Tren düdüğü çaldı, şehrin etrafında tur başlıyor 🚆");
      const G = sahne.G * 16, H = sahne.Y * 16;
      kameraTuru(sahne, [[G * 0.4, H * 0.95, 0.5], [G * 0.88, H * 0.6, 0.45], [G * 0.9, H * 0.15, 0.45], [G * 0.25, H * 0.12, 0.45]], 2300, () => {
        const yakin = partnerYakin(sahne);
        ihtiyacEkle({ mutluluk: 20, enerji: 5 }); if (yakin) ihtiyacEkle({ sevgi: 15 }); durumKaydet();
        UI.bildirim(yakin ? "Cam kenarında yan yana, ne güzel bir yolculuk 🚆💕" : "Ne güzel bir yolculuktu 🚆");
      });
    } },
  ]),
  okul: (sahne) => UI.menuAc(`Okul 🏫 · Akşam kursları · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🎨 Resim kursu — 25 ₺", fn: () => { if (ode(25)) etkinlik(sahne, { ikon: "🎨", baslik: "Resim yapıyorsun", alt: "Fırça darbeleri, renkler…", sure: 4000, etki: { mutluluk: 16, enerji: -4 }, birlikte: { sevgi: 8 } }); } },
    { yazi: "🎸 Gitar kursu — 25 ₺", fn: () => { if (ode(25)) etkinlik(sahne, { ikon: "🎸", baslik: "Gitar çalışıyorsun", alt: "Do… re… mi…", sure: 4000, ses: "nota", etki: { mutluluk: 16, enerji: -4 }, birlikte: { sevgi: 8 } }); } },
    { yazi: "💃 Dans kursu (çiftlere) — 40 ₺", fn: () => { if (ode(40)) etkinlik(sahne, { ikon: "💃", baslik: "Dans kursundasınız", alt: "Bir, iki, üç… dön!", sure: 5000, ses: "nota", etki: { mutluluk: 18, enerji: -8 }, birlikte: { sevgi: 25 } }); } },
    { yazi: "📚 Mesleki eğitim (bugün maaşına +%10) — 50 ₺", fn: () => { if (!ode(50)) return; Durum.kayit.kariyerBonus = new Date().toDateString(); etkinlik(sahne, { ikon: "📚", baslik: "Eğitimdesin", alt: "Not tutuyorsun…", sure: 4000, etki: { enerji: -8 }, sonra: () => "Bugün mesaide %10 fazla kazanacaksın 💼" }); } },
  ]),
  hastane: (sahne) => UI.menuAc(`Hastane 🏥 · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🩺 Check-up (enerji ve keyif yerine gelir) — 40 ₺", fn: () => { if (ode(40)) etkinlik(sahne, { ikon: "🩺", baslik: "Check-up", alt: "Doktor: Turp gibisin! 😄", sure: 3500, etki: { enerji: 35, mutluluk: 10 } }); } },
    ...(OrtakDurum.veri.bebek?.durum === "hamile" ? [{ yazi: "🤰 Bebek kontrolü (ultrason) — ücretsiz", fn: () => etkinlik(sahne, { ikon: "🤰", baslik: "Ultrason", alt: "Kalp atışını duydunuz… 💓", sure: 4500, etki: { mutluluk: 20 }, birlikte: { sevgi: 30 }, sonra: (y) => (y ? "Bebeğinizi birlikte gördünüz 👶💕" : "Bebek çok sağlıklı 👶") }) }] : []),
    { yazi: "💉 Grip aşısı — 15 ₺", fn: () => { if (ode(15)) etkinlik(sahne, { ikon: "💉", baslik: "Aşı oluyorsun", alt: "Hiç acımadı… pek 😅", sure: 2000, etki: { enerji: 10 } }); } },
  ]),
  pastane: (sahne) => UI.menuAc(`Pastane 🧁 · Paran: ${Durum.kayit.para} ₺`, [
    ...PASTANE.map(([e, f]) => ({ yazi: `${e.ikon} ${e.ad} (çantaya) — ${f} ₺`, fn: () => { if (!ode(f)) return; ekle(e.id); durumKaydet(); UI.bildirim(`${e.ad} çantanda 🎒`); } })),
    { yazi: "🎂 Kutlama pastası, burada birlikte yiyin — 60 ₺", fn: () => { if (ode(60)) etkinlik(sahne, { ikon: "🎂", baslik: "Pasta keyfi", alt: "Mumları üfle, dilek tut! ✨", sure: 3500, ses: "yemek", etki: { aclik: 30, mutluluk: 18 }, birlikte: { sevgi: 15 } }); } },
  ]),
  itfaiye: (sahne) => UI.menuAc("İtfaiye 🚒 · Kahraman komşular", [
    { yazi: "🚒 İtfaiye aracını gez", fn: () => etkinlik(sahne, { ikon: "🚒", baslik: "İtfaiye aracındasın", alt: "Siren çalmak serbest değil 😄", sure: 3000, etki: { mutluluk: 12 } }) },
    { yazi: "🐱 Ağaçta kalan kediyi kurtarmaya yardım et", fn: () => etkinlik(sahne, { ikon: "🐱", baslik: "Kedi kurtarma", alt: "Merdiven… biraz daha…", sure: 4000, etki: { mutluluk: 18, enerji: -6 }, birlikte: { sevgi: 8 }, sonra: () => "Kedi kurtarıldı, itfaiyeciler sana teşekkür etti 🐱🙏" }) },
  ]),
  futbol: (sahne) => UI.menuAc("Futbol sahası ⚽", [
    { yazi: "⚽ Top sektir (rekor dene)", fn: async () => {
      if (Durum.kayit.ihtiyac.enerji < 10) return UI.bildirim("Çok yorgunsun 😴");
      sahne.sinematik = true;
      const n = await dokunmaOyunu("Topu düşürme!", "⚽", 6000);
      sahne.sinematik = false;
      kayit().futbol = Math.max(kayit().futbol || 0, n);
      ihtiyacEkle({ mutluluk: Math.min(25, Math.round(n / 2)), enerji: -10 }); durumKaydet(); efekt("tamam");
      UI.bildirim(`${n} sektirme! ⚽ Rekorun: ${kayit().futbol}`);
    } },
    { yazi: "🥅 Penaltı at (sevgilin kalede)", fn: () => etkinlik(sahne, { ikon: "🥅", baslik: "Penaltı!", alt: Math.random() < 0.6 ? "GOOOOL! ⚽🎉" : "Kaleci kurtardı! 🧤", sure: 2500, etki: { mutluluk: 12, enerji: -5 }, birlikte: { sevgi: 8 } }) },
  ]),
  muze: (sahne) => UI.menuAc(`Müze 🏛️ · Tablolar ve heykeller · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🎟️ Bilet al ve gez — 15 ₺", fn: () => { if (ode(15)) muzeGezisi(sahne); } },
  ]),
  sera: (sahne) => {
    const son = kayit().sera || 0, kalan = son + 2 * 3600e3 - Date.now();
    UI.menuAc("Sera 🌷 · Her 2 saatte bir çiçek toplanabilir", [
      { yazi: kalan > 0 ? `🌷 Çiçekler yeniden açıyor (${Math.ceil(kalan / 60000)} dk)` : "🌷 Çiçek topla (çantaya, sevgiline ver)", fn: () => {
        if (kalan > 0) return UI.bildirim("Çiçekler henüz açmadı 🌱");
        etkinlik(sahne, { ikon: "🌷", baslik: "Çiçek topluyorsun", alt: "Gül, lale, papatya…", sure: 3000, etki: { mutluluk: 8 }, sonra: () => {
          kayit().sera = Date.now(); Durum.kayit.canta ||= {}; Durum.kayit.canta.cicek = (Durum.kayit.canta.cicek || 0) + 2; durumKaydet();
          return "2 çiçek çantanda 🌹 Sevgiline dokunup verebilirsin";
        } });
      } },
      { yazi: "🌿 Bitkilerin arasında dolaş", fn: () => etkinlik(sahne, { ikon: "🌿", baslik: "Serada geziniyorsun", alt: "Toprak ve çiçek kokusu…", sure: 3000, etki: { mutluluk: 10, enerji: 4 }, birlikte: { sevgi: 6 } }) },
    ]);
  },
  lunapark: (sahne) => UI.menuAc(`Lunapark 🎡 · Dönme dolap · Paran: ${Durum.kayit.para} ₺`, [
    { yazi: "🎡 Dönme dolaba bin — 25 ₺", fn: () => {
      if (sahne._dolap?.binis) return UI.bildirim("Dolap şu an dönüyor, biraz bekle 🎡");
      if (!ode(25)) return;
      if (!dolabaBin(sahne)) UI.bildirim("Dönme dolap şu an çalışmıyor 🎡");
    } },
    { yazi: "🎯 Balon patlatma (ödüllü) — 10 ₺", fn: async () => {
      if (!ode(10)) return;
      sahne.sinematik = true;
      const n = await dokunmaOyunu("Balon patlat!", "🎈", 5000);
      sahne.sinematik = false;
      const odul = n >= 35 ? 40 : n >= 25 ? 15 : 0;
      if (odul) paraEkle(odul);
      ihtiyacEkle({ mutluluk: 10 }); durumKaydet();
      UI.bildirim(odul ? `${n} balon! Ödül: ${odul} ₺ 🎉` : `${n} balon… 25 olsa ödül vardı 🎈`);
    } },
  ]),
  fener: (sahne) => UI.menuAc("Deniz feneri 🌊 · 120 basamak", [
    { yazi: "🔭 Tepeye çık, denizi izle", fn: () => {
      if (Durum.kayit.ihtiyac.enerji < 10) return UI.bildirim("Merdivenler için çok yorgunsun 😮‍💨");
      ihtiyacEkle({ enerji: -6 });
      const G = sahne.G * 16, H = sahne.Y * 16;
      kameraTuru(sahne, [[G * 0.95, H * 0.3, 0.6], [G * 0.95, H * 0.75, 0.6]], 2600, () => {
        const yakin = partnerYakin(sahne);
        ihtiyacEkle({ mutluluk: 16 }); if (yakin) ihtiyacEkle({ sevgi: 12 }); durumKaydet();
        UI.bildirim(yakin ? "Rüzgar, deniz ve sen 🌊💕" : "Ufuk çizgisi ne kadar da uzak 🌊");
      });
    } },
  ]),
  dondurma: (sahne) => UI.menuAc(`Dondurmacı 🍦 · Paran: ${Durum.kayit.para} ₺`, [
    ...["🍓 Çilekli", "🍫 Çikolatalı", "🍋 Limonlu"].map((t) => ({ yazi: `${t} dondurma — 20 ₺`, fn: () => { if (ode(20)) etkinlik(sahne, { ikon: "🍦", baslik: `${t.slice(2)} dondurma`, sure: 1800, ses: "yemek", etki: { aclik: 6, mutluluk: 12 }, birlikte: { sevgi: 6 } }); } })),
    { yazi: "🎒 Paket al (çantaya) — 20 ₺", fn: () => { if (ode(20)) { ekle("yemek_dondurma"); durumKaydet(); UI.bildirim("Dondurma çantanda 🍦 (çabuk ye!)"); } } },
  ]),
  kamp: (sahne) => UI.menuAc("Kamp ateşi 🔥 · Çıtır çıtır yanıyor", [
    { yazi: "🔥 Ateşin başında otur", fn: () => etkinlik(sahne, { ikon: "🔥", baslik: "Ateşi izliyorsun", alt: "Kıvılcımlar gökyüzüne uçuyor…", sure: 4000, etki: { mutluluk: 12, enerji: 10 }, birlikte: { sevgi: 12 } }) },
    { yazi: "🍡 Marshmallow kızart", fn: () => etkinlik(sahne, { ikon: "🍡", baslik: "Marshmallow kızarıyor", alt: "Dışı çıtır, içi yumuşacık", sure: 3000, ses: "yemek", etki: { aclik: 8, mutluluk: 12 }, birlikte: { sevgi: 8 } }) },
    { yazi: "🎸 Gitar çalıp şarkı söyle", fn: () => etkinlik(sahne, { ikon: "🎸", baslik: "Şarkı söylüyorsun", sure: 4000, ses: "nota", etki: { mutluluk: 15, enerji: -3 }, birlikte: { sevgi: 14 } }) },
  ]),
  sahil: (sahne) => UI.menuAc("Kumsal 🏖️", [
    { yazi: "☀️ Şezlongda güneşlen", fn: () => etkinlik(sahne, { ikon: "🏖️", baslik: "Güneşleniyorsun", alt: "Dalga sesleri…", sure: 4000, ses: "su", etki: { enerji: 14, mutluluk: 10 }, birlikte: { sevgi: 8 } }) },
    { yazi: "🌊 Denize gir", fn: () => etkinlik(sahne, { ikon: "🌊", baslik: "Denizdesin", alt: "Su buz gibi! 🥶", sure: 3500, ses: "su", etki: { mutluluk: 18, enerji: -6 }, birlikte: { sevgi: 10 } }) },
    { yazi: "🏰 Kumdan kale yap", fn: () => etkinlik(sahne, { ikon: "🏰", baslik: "Kumdan kale yapıyorsun", sure: 3500, etki: { mutluluk: 12 }, birlikte: { sevgi: 8 } }) },
  ]),
};

export function aktiviteMenusu(sahne, n) {
  MENULER[n.aktivite]?.(sahne);
}

// Ortak küçük dokular: kıvılcım, duman, baca
function dokular(sahne) {
  if (sahne.textures.exists("bacaDuman")) return;
  let g = sahne.make.graphics({ add: false });
  g.fillStyle(0xffffff).fillRect(0, 0, 2, 2); g.generateTexture("kivilcim", 2, 2); g.clear();
  g.fillStyle(0xffffff).fillCircle(5, 5, 5); g.generateTexture("bacaDuman", 10, 10); g.clear();
  // tuğla baca (10x18)
  g.fillStyle(0x3a3a50).fillRect(0, 0, 12, 18); g.fillStyle(0x9a4a3a).fillRect(1, 3, 10, 15); g.fillStyle(0x5a5a6a).fillRect(0, 0, 12, 4); g.fillStyle(0x7a7a8a).fillRect(1, 1, 10, 1);
  g.fillStyle(0x7a3428); for (const [x, y] of [[1, 7], [6, 7], [3, 11], [8, 11], [1, 15], [6, 15]]) g.fillRect(x, y, 4, 1);
  g.generateTexture("baca", 12, 18); g.destroy();
}
// Bacadan tüten duman (gece/gündüz, rüzgarla hafif sağa)
export function bacaDumani(sahne, x, y, derinlik) {
  dokular(sahne);
  return sahne.add.particles(x, y, "bacaDuman", {
    speedY: { min: -16, max: -9 }, speedX: { min: 2, max: 7 }, lifespan: 3200, frequency: 380,
    alpha: { start: 0.55, end: 0 }, scale: { start: 0.5, end: 1.6 }, tint: [0xd8d8e0, 0xc8c8d4, 0xeaeaf0],
  }).setDepth(derinlik + 2000);
}

// Kamp ateşi: titreyen alev + kıvılcımlar; evlerin bacalarından duman
export function aktiviteleriKur(sahne) {
  lunaparkKur(sahne);
  dokular(sahne);
  for (const n of Object.values(sahne.def.nesneler || {})) {
    for (const b of n.baca || []) {
      if (b.ciz) sahne.add.image(b.x, b.y, "baca").setOrigin(0.5, 0).setDepth(b.derinlik);
      bacaDumani(sahne, b.x, b.y, b.derinlik);
    }
    if (!n.kampAtesi) continue;
    const isik = sahne.add.circle(n.x, n.y - 8, 22, 0xffa040, 0.18).setDepth(n.y + 1).setBlendMode(Phaser.BlendModes.ADD);
    sahne.tweens.add({ targets: isik, scale: 1.25, alpha: 0.28, duration: 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    sahne.add.particles(n.x, n.y - 12, "kivilcim", {
      speedY: { min: -40, max: -18 }, speedX: { min: -8, max: 8 }, lifespan: 1100, frequency: 140,
      tint: [0xffd23f, 0xff8f40, 0xff5a3a], alpha: { start: 1, end: 0 }, scale: { start: 1, end: 0.4 },
    }).setDepth(n.y + 2);
  }
}

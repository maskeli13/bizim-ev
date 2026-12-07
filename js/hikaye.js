// ============================================================
//  HİKAYE 📖 — "Işık Festivali"
//  Oyun, ikinizin otobüsten inip bu şehre taşınmasıyla başlar.
//  Sizi karşılayan çift (Melis ve Arda) şehri tanıtır, ilerledikçe
//  arkadaşınız olur. Amaç: yıllardır yapılmayan Işık Festivali'ni
//  yeniden canlandırmak. Bölümler ortak (ikinizin ilerlemesi aynı).
//  Kayıt: OrtakDurum.veri.hikaye = { bolum, ilerleme: { olay: n } }
//  Olaylar: gorevIlerle() üzerinden her şey (balik, hasat, maas...)
//  + "harita:<ad>", "sohbet", "yanGorev", "magara:<kat>", "bagis", "festival"
// ============================================================
import { Durum, paraEkle, durumKaydet, partnerAd } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { Karakter, kareMerkezi } from "./motor/karakter.js";
import { karakterDokusuUret } from "./grafik/sayfaKarakter.js";
import { isikDurumu } from "./gunIsigi.js";
import { AYARLAR } from "./ayarlar.js";

export const REHBERLER = {
  melis: { ad: "Emma", gorunum: { sayfa: "oyuncu2", sac: "#d8a040", ust: "#5aa0e0", ten: "#e0ac7e" } },
  arda: { ad: "Lucas", gorunum: { sayfa: "oyuncu1", sac: "#3a2418", ust: "#e07a3a", ten: "#c68a5c" } },
};

const ben = () => AYARLAR.karakterler[Durum.benimId].ad;

export const BOLUMLER = [
  { baslik: "Yeni Başlangıç", hedefler: [{ olay: "harita:ev", yazi: "Yeni evinize girin 🏠" }], odul: 100,
    bitis: [["melis", "Ev nasıl, beğendiniz mi? Biraz eski ama sizinle canlanacak 😊"], ["arda", "Bir sonraki durak: şehri tanımak! Kafeye ve markete bir uğrayın."]] },
  { baslik: "Şehri Tanı", hedefler: [{ olay: "harita:kafe", yazi: "Kafeye uğrayın ☕" }, { olay: "harita:market", yazi: "Marketi gezin 🛒" }], odul: 150,
    bitis: [["arda", "Kafenin kruvasanını denediniz mi? Şehrin en iyisi!"], ["melis", "Bu şehirde yaşamak güzel ama biraz para da lazım 😅 Bir işe girmeye ne dersiniz? Dişçi, kafe, market… hepsi eleman arıyor."]] },
  { baslik: "İlk Maaş", hedefler: [{ olay: "maas", yazi: "Bir işte mesai bitirin 💼" }], odul: 200,
    bitis: [["arda", "Duyduk, artık çalışan bir çiftsiniz 😄 Ben boş zamanlarımda gölde balık tutarım, Emma da bahçesiyle uğraşır. Siz de denemelisiniz!"]] },
  { baslik: "Göl ve Toprak", hedefler: [{ olay: "balik", yazi: "Gölde bir balık tutun 🎣" }, { olay: "hasat", yazi: "Bahçenizden hasat yapın 🧺" }], odul: 250,
    bitis: [["arda", "Vay, balıkçı Rıza Amca bile sizi konuşuyor!"], ["melis", "Şehirdekiler sizi merak ediyor. Komşularla tanışın, biri yardım isterse geri çevirmeyin 💛"]] },
  { baslik: "Komşuluk", hedefler: [{ olay: "sohbet", n: 3, yazi: "Komşularla sohbet edin 💬" }, { olay: "yanGorev", yazi: "Birinin yan görevini tamamlayın ❗" }], odul: 300,
    bitis: [["melis", "Biliyor musunuz, artık size komşu değil arkadaş diyebilirim 🥹"], ["arda", "Size bir sır vereyim… Bu şehirde eskiden her kış bir Işık Festivali yapılırmış. Gökyüzü fenerlerle dolarmış."],
      ["melis", "Ama festivalin büyük feneri yıllar önce kaybolmuş. Herkes mağaranın derinlerinde olduğunu söylüyor."], ["arda", "Mağaranın girişi şehrin güneyinde. Dikkatli olun, içeride tuhaf yaratıklar varmış! Önce silah dükkanına uğrayın."]] },
  { baslik: "Kayıp Fener", hedefler: [{ olay: "magara", n: 5, yazi: "Mağaranın 5. katına inip eski feneri bulun 🏮" }], odul: 500,
    bitis: [["arda", "Bu… bu gerçekten o fener! İnanamıyorum!"], ["melis", "Festivali yeniden yapabiliriz! Ama biraz hazırlık lazım: fenerler, süsler… Herkes katkı yapıyor."]] },
  { baslik: "Festival Hazırlığı", hedefler: [{ olay: "bagis", yazi: "Festival için 1000 ₺ bağışlayın (Emma ve Lucas'a dokunun)" }, { olay: "cicek", yazi: "Birbirinize çiçek verin 💐" }], odul: 300,
    bitis: [["melis", "Her şey hazır! Festival bu gece parkta, çeşmenin başında 🏮"], ["arda", "Hava kararınca gelin, sizi bekliyoruz!"]] },
  { baslik: "Işık Festivali", hedefler: [{ olay: "festival", yazi: "Hava kararınca parktaki çeşmenin başına gelin 🏮🌙" }], odul: 1000, bitis: [] },
];

const hikaye = () => (OrtakDurum.veri.hikaye ||= { bolum: 0, ilerleme: {} });
export const hikayeBitti = () => hikaye().bolum >= BOLUMLER.length;

// Bir olay oldu: bölümün hedeflerine say
export function hikayeOlay(olay) {
  if (!OrtakDurum.veri || !Durum.kayit?.girisSinematik || hikayeBitti()) return;
  const h = hikaye();
  const b = BOLUMLER[h.bolum];
  let degisti = false;
  for (const hd of b.hedefler) {
    const n = hd.n || 1;
    if (hd.olay === "magara") {
      const m = /^magara:(\d+)$/.exec(olay);
      if (m && +m[1] > (h.ilerleme.magara || 0)) { h.ilerleme.magara = Math.min(n, +m[1]); degisti = true; }
      continue;
    }
    if (hd.olay !== olay || (h.ilerleme[olay] || 0) >= n) continue;
    h.ilerleme[olay] = (h.ilerleme[olay] || 0) + 1;
    degisti = true;
  }
  if (!degisti) return;
  const bitti = b.hedefler.every((hd) => (h.ilerleme[hd.olay] || 0) >= (hd.n || 1));
  ortakKaydet();
  if (bitti) setTimeout(() => bolumBitir(), 1200);
}

async function bolumBitir() {
  const h = hikaye();
  const b = BOLUMLER[h.bolum];
  if (!b) return;
  h.bolum++;
  h.ilerleme = {};
  paraEkle(b.odul);
  ortakKaydet(); durumKaydet(); Ag.kayitGonder(Durum.kayit);
  efekt("tamam");
  const yeni = BOLUMLER[h.bolum];
  // Rehberler yanımızda değilse uzaktan konuşmasınlar: yanlarına gidince anlatırlar
  if (b.bitis.length && rehberYakin(sonSahne)) await diyalog(b.bitis);
  else if (b.bitis.length) { Durum.kayit.bekleyenSohbet = b.bitis; durumKaydet(); }
  const not = Durum.kayit.bekleyenSohbet ? ` · ${REHBERLER.melis.ad} ve ${REHBERLER.arda.ad} parkta sizi bekliyor 💬` : "";
  UI.bildirim(`📖 Bölüm tamam: ${b.baslik} +${b.odul} ₺${yeni ? ` · Sıradaki: ${yeni.baslik} (📋)` : ""}${not}`);
}

// Rehber çift (parktaki sabit NPC'ler) birkaç kare yakınımızda mı?
let sonSahne = null;
function rehberYakin(sahne, kare = 6) {
  if (!sahne || sahne.def?.ad !== "sehir" || !sahne.ben) return false;
  return sahne.npcler.some((n) => n.rehber && Math.hypot(n.x - sahne.ben.x, n.y - sahne.ben.y) < kare * 16);
}
function bekleyenSohbet() {
  const s = Durum.kayit.bekleyenSohbet;
  if (!s) return null;
  delete Durum.kayit.bekleyenSohbet; durumKaydet();
  return diyalog(s);
}

// 📋 panelinin en üstüne
export function hikayeSecenekleri() {
  if (!Durum.kayit?.girisSinematik) return [];
  if (hikayeBitti()) return [{ yazi: "📖 Hikaye tamamlandı: Işık Festivali yeniden canlandı 🏮", fn: () => {} }];
  const h = hikaye(), b = BOLUMLER[h.bolum];
  return b.hedefler.map((hd) => {
    const n = hd.n || 1, v = Math.min(n, h.ilerleme[hd.olay] || 0);
    return { yazi: `📖 Bölüm ${h.bolum + 1} · ${b.baslik}: ${v >= n ? "✅ " : ""}${hd.yazi}${n > 1 ? ` (${v}/${n})` : ""}`, fn: () => {} };
  });
}

// ---------------- Diyalog kutusu ----------------
export function diyalog(satirlar) {
  return new Promise((bitti) => {
    let kutu = document.getElementById("diyalog");
    if (!kutu) {
      kutu = document.createElement("div");
      kutu.id = "diyalog";
      kutu.innerHTML = `<div class="diyalog-ad"></div><div class="diyalog-metin"></div><div class="diyalog-ileri">▼</div>`;
      document.body.appendChild(kutu);
    }
    let i = -1, yaziyor = null;
    const goster = () => {
      i++;
      if (i >= satirlar.length) { kutu.hidden = true; kutu.onpointerdown = null; return bitti(); }
      const [kim, metin] = satirlar[i];
      const ad = REHBERLER[kim]?.ad || (kim === "ben" ? ben() : kim === "partner" ? partnerAd() : kim);
      kutu.querySelector(".diyalog-ad").textContent = ad;
      kutu.dataset.kim = kim;
      const m = kutu.querySelector(".diyalog-metin");
      m.textContent = "";
      let k = 0;
      clearInterval(yaziyor);
      yaziyor = setInterval(() => { k += 2; m.textContent = metin.slice(0, k); if (k >= metin.length) clearInterval(yaziyor); }, 30);
      kutu._tam = () => { clearInterval(yaziyor); m.textContent = metin; };
      efekt("tik");
    };
    kutu.hidden = false;
    kutu.onpointerdown = (e) => {
      e.stopPropagation();
      const m = kutu.querySelector(".diyalog-metin");
      const [, metin] = satirlar[i] || [];
      if (metin && m.textContent.length < metin.length) return kutu._tam();
      goster();
    };
    goster();
  });
}

// ---------------- Sinematik yardımcıları ----------------
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const tweenle = (sahne, ayar) => new Promise((r) => sahne.tweens.add({ ...ayar, onComplete: r }));
const yuru = (k, kare) => new Promise((r) => { if (!k.yuru(kare, r)) r(); });
function sinematikMod(acik) {
  document.body.classList.toggle("sinematik", acik);
}

function otobusDokusu(sahne) {
  if (sahne.textures.exists("otobus")) return;
  const g = sahne.make.graphics({ add: false });
  const W = 84, H = 40;
  g.fillStyle(0x1d1626).fillRoundedRect(0, 4, W, H - 10, 5);
  g.fillStyle(0x3f9ad8).fillRoundedRect(1, 5, W - 2, H - 12, 4);
  g.fillStyle(0xffffff).fillRect(1, 22, W - 2, 6);
  g.fillStyle(0xf0c040).fillRect(1, 28, W - 2, 2);
  for (let x = 8; x < W - 12; x += 13) { g.fillStyle(0x1d1626).fillRect(x, 8, 11, 11); g.fillStyle(0xbfe6ff).fillRect(x + 1, 9, 9, 9); g.fillStyle(0xffffff, 0.6).fillRect(x + 2, 10, 3, 3); }
  g.fillStyle(0x1d1626).fillRect(W - 12, 8, 10, 22); g.fillStyle(0xbfe6ff).fillRect(W - 11, 9, 8, 9); g.fillStyle(0x9ad0f0).fillRect(W - 11, 19, 8, 10); // kapı
  g.fillStyle(0xffe08a).fillRect(0, 24, 2, 3); g.fillStyle(0xe0304a).fillRect(W - 2, 24, 2, 3);
  for (const x of [16, 66]) { g.fillStyle(0x1d1626).fillCircle(x, H - 6, 6); g.fillStyle(0x5a5a6a).fillCircle(x, H - 6, 4); g.fillStyle(0xbdbdbd).fillCircle(x, H - 6, 2); }
  g.generateTexture("otobus", W, H);
  g.destroy();
}

function rehberKarakteri(sahne, id, kare) {
  karakterDokusuUret(sahne, `rehber_${id}`, REHBERLER[id].gorunum);
  const k = new Karakter(sahne, `rehber_${id}`, kare);
  k.konusuyor = 1e9; // NPC güncellemesinde kendi kendine dolaşmasın
  k.laflar = [""];
  sahne.npcler.push(k);
  return k;
}
function karakterKaldir(sahne, k) { sahne.npcler = sahne.npcler.filter((x) => x !== k); k.yokEt(); }

// ---------------- AÇILIŞ: otobüsten iniş ----------------
export const DURAK = [24, 21];
export async function girisSinematigi(sahne) {
  sahne.sinematik = true;
  sinematikMod(true);
  otobusDokusu(sahne);
  const cam = sahne.cameras.main;
  cam.stopFollow();
  const [dx, dy] = kareMerkezi(DURAK);
  const yolY = 22 * 16 + 16;
  sahne.ben.gorunur(false);
  const partnerVar = sahne.partner && !sahne.partner.uzak;
  sahne.partner.gorunur(false);
  cam.centerOn(dx, dy);
  cam.fadeIn(800);
  const otobus = sahne.add.image(dx - 260, yolY, "otobus").setOrigin(0.5, 1).setDepth(yolY);
  await bekle(600);
  efekt("adim");
  await tweenle(sahne, { targets: otobus, x: dx + 18, duration: 2600, ease: "Sine.easeOut" });
  efekt("kapi");
  await bekle(500);
  // İniyoruz
  sahne.ben.x = dx + 50 - 18; sahne.ben.y = 22 * 16 + 13; sahne.ben.gorunur(true);
  await yuru(sahne.ben, DURAK);
  if (partnerVar) {
    sahne.partner.x = dx + 50 - 18; sahne.partner.y = 22 * 16 + 13; sahne.partner.gorunur(true);
    await yuru(sahne.partner, [DURAK[0] + 1, DURAK[1]]);
  }
  sahne.ben.yon = "on";
  await bekle(300);
  efekt("adim");
  tweenle(sahne, { targets: otobus, x: dx + 500, duration: 2600, ease: "Sine.easeIn" }).then(() => otobus.destroy());
  await diyalog([["ben", "İşte geldik… Yeni şehrimiz! 🏙️"], ["partner", "Biraz heyecanlıyım ama seninle her yer ev gibi 💕"]]);
  // Karşılayan çift
  const melis = rehberKarakteri(sahne, "melis", [DURAK[0] + 7, DURAK[1]]);
  const arda = rehberKarakteri(sahne, "arda", [DURAK[0] + 8, DURAK[1]]);
  await Promise.all([yuru(melis, [DURAK[0] + 3, DURAK[1]]), yuru(arda, [DURAK[0] + 4, DURAK[1]])]);
  melis.yon = "sol"; arda.yon = "sol";
  await diyalog([
    ["melis", "Merhaba! Siz yeni taşınan çift olmalısınız. Hoş geldiniz! 👋"],
    ["arda", "Ben Lucas, bu da Emma. Biz de birkaç yıl önce yurt dışından buraya taşındık; belediye sizi karşılamamızı rica etti 😄"],
    ["melis", "Eviniz hemen şurada, sol taraftaki kırmızı çatılı ev. Buyurun, anahtarınız 🔑"],
    ["arda", "Bir şeye ihtiyacınız olursa bizi parkta, çeşmenin yanında bulabilirsiniz!"],
    ["melis", "Hadi, önce evinize bir göz atın. Sonra görüşürüz! 😊"],
  ]);
  efekt("tamam");
  sahne.ben.ikonGoster("kalp");
  // Parka doğru yürüyüp kaybolsunlar
  yuru(melis, [26, 15]).then(() => karakterKaldir(sahne, melis));
  yuru(arda, [27, 15]).then(() => karakterKaldir(sahne, arda));
  if (partnerVar && sahne.def.ad === "sehir") sahne.partner.gorunur(false);
  Durum.kayit.girisSinematik = true;
  durumKaydet(); Ag.kayitGonder(Durum.kayit);
  hikaye(); ortakKaydet();
  cam.startFollow(sahne.ben.sprite, true, 0.15, 0.15, 0, 12);
  sinematikMod(false);
  sahne.sinematik = false;
  UI.bildirim("📖 Bölüm 1: Yeni Başlangıç · Evinize girin (hedefler 📋 panelinde)");
}

// ---------------- Parktaki Emma ve Lucas (kodda melis/arda) ----------------
export function rehberMenusu(sahne) {
  if (Durum.kayit.bekleyenSohbet) return bekleyenSohbet();
  const h = hikaye();
  const arkadas = h.bolum >= 5;
  if (hikayeBitti()) {
    return diyalog([["melis", Phaser.Utils.Array.GetRandom(["Festival gecesini hiç unutmayacağım 🏮", "Bu akşam bize yemeğe gelin, Lucas makarna yapacak 🍝", "Siz bu şehrin en tatlı çiftisiniz 💕"])],
      ["arda", Phaser.Utils.Array.GetRandom(["Yarın gölde balık tutalım mı? 🎣", "Mağarada 10. kata indiniz mi? Ben 7'de kaçtım 😅", "Seneye festivali yine birlikte hazırlarız!"])]]);
  }
  const b = BOLUMLER[h.bolum];
  const kalan = b.hedefler.filter((hd) => (h.ilerleme[hd.olay] || 0) < (hd.n || 1)).map((hd) => hd.yazi);
  const s = [{ yazi: `💬 Sohbet et${arkadas ? " (arkadaşlarımız 💛)" : ""}`, fn: () => diyalog([["melis", kalan.length ? `Sıradaki işimiz: ${kalan[0]}` : "Harika gidiyorsunuz!"], ["arda", arkadas ? "Sizinle vakit geçirmek çok güzel 😄" : "Şehre alıştınız mı?"]]) }];
  if (b.hedefler.some((hd) => hd.olay === "bagis") && !(h.ilerleme.bagis >= 1)) {
    s.unshift({ yazi: "🏮 Festivale 1000 ₺ bağışla — 1000 ₺", fn: () => {
      if (Durum.kayit.para < 1000) { efekt("hata"); return UI.bildirim("Paran yetmiyor 💸 1000 ₺ biriktirin"); }
      paraEkle(-1000); durumKaydet(); efekt("para");
      diyalog([["melis", "Çok teşekkürler! Bu parayla yüzlerce fener alırız 🏮"]]).then(() => hikayeOlay("bagis"));
    } });
  }
  UI.menuAc(`${REHBERLER.melis.ad} ve ${REHBERLER.arda.ad} · 📖 Bölüm ${h.bolum + 1}: ${b.baslik}`, s);
}

// ---------------- FİNAL: Işık Festivali ----------------
let festivalSayac = 0;
export function hikayeGuncelle(sahne, dt) {
  sonSahne = sahne;
  if (sahne.def.ad !== "sehir" || sahne.sinematik) return;
  if ((festivalSayac -= dt) > 0) return;
  festivalSayac = 1500;
  if (Durum.kayit.bekleyenSohbet && rehberYakin(sahne, 3) && document.getElementById("diyalog")?.hidden !== false) { bekleyenSohbet(); return; }
  if (hikayeBitti()) return;
  const h = hikaye();
  if (BOLUMLER[h.bolum].hedefler[0].olay !== "festival") return;
  const c = sahne.def.nesneler.cesme;
  if (!c || !isikDurumu().lambalar) return;
  if (Math.hypot(sahne.ben.x - c.x, sahne.ben.y - (c.y + 16)) > 56) return;
  festivalSinematigi(sahne);
}

async function festivalSinematigi(sahne) {
  sahne.sinematik = true;
  sinematikMod(true);
  const c = sahne.def.nesneler.cesme;
  const cam = sahne.cameras.main;
  cam.stopFollow();
  await tweenle(sahne, { targets: cam, scrollX: c.x - cam.width / 2, scrollY: c.y - cam.height / 2, duration: 1200, ease: "Sine.easeInOut" });
  const melis = rehberKarakteri(sahne, "melis", [25, 14]);
  const arda = rehberKarakteri(sahne, "arda", [30, 14]);
  melis.yon = "sag"; arda.yon = "sol";
  await diyalog([
    ["melis", "Geldiniz! Bakın, bütün şehir burada 🏮"],
    ["arda", "Büyük feneri siz buldunuz, ilk ışığı da siz yakmalısınız!"],
    ["ben", `${partnerAd()}, hazır mısın? Üç deyince… 💕`],
  ]);
  // Fenerler gökyüzüne
  if (!sahne.textures.exists("fener")) {
    const g = sahne.make.graphics({ add: false });
    g.fillStyle(0xffb040).fillRoundedRect(0, 0, 6, 8, 2); g.fillStyle(0xffe08a).fillRect(1, 2, 4, 4); g.fillStyle(0x8a3a1a).fillRect(2, 8, 2, 1);
    g.generateTexture("fener", 6, 9); g.destroy();
  }
  efekt("kalp");
  const fenerler = sahne.add.particles(0, 0, "fener", {
    x: { min: c.x - 160, max: c.x + 160 }, y: { min: c.y + 20, max: c.y + 60 },
    lifespan: 9000, speedY: { min: -22, max: -12 }, speedX: { min: -4, max: 4 },
    alpha: { start: 1, end: 0.3 }, scale: { min: 1, max: 1.6 }, frequency: 90, quantity: 1, blendMode: "ADD",
  }).setDepth(5000);
  const hale = sahne.add.image(c.x, c.y - 10, "isikHalesi").setDepth(4999).setBlendMode(Phaser.BlendModes.ADD).setScale(0.2).setAlpha(0);
  tweenle(sahne, { targets: hale, scale: 4, alpha: 0.8, duration: 2500 });
  await tweenle(sahne, { targets: cam, scrollY: cam.scrollY - 60, duration: 4000, ease: "Sine.easeInOut" });
  await diyalog([
    ["partner", "Çok güzel… Gökyüzü yıldız doldu sanki ✨"],
    ["melis", "Bu şehre geldiğiniz iyi oldu. Artık siz de buranın bir parçasısınız 💛"],
    ["arda", "Bundan sonra her festival bizim, tamam mı? 😄"],
    ["ben", "Bu şehirde bir evimiz, dostlarımız ve birbirimiz var. Daha ne isteriz? 💕"],
  ]);
  hikayeOlay("festival");
  await bekle(1500);
  fenerler.stop();
  sahne.time.delayedCall(9000, () => { fenerler.destroy(); hale.destroy(); });
  karakterKaldir(sahne, melis); karakterKaldir(sahne, arda);
  cam.startFollow(sahne.ben.sprite, true, 0.15, 0.15, 0, 12);
  sinematikMod(false);
  sahne.sinematik = false;
  setTimeout(() => UI.bildirim("🏮 Işık Festivali yeniden canlandı! Hikaye bitti ama sizin hikayeniz devam ediyor 💕"), 2500);
}

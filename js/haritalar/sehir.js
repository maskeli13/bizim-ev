// ============================================================
//  ŞEHİR — 80 x 56 karelik dış dünya
//  Plan elle yazmak yerine kodla üretiliyor: önce her yer çimen,
//  sonra yollar, kaldırımlar, binalar ve süsler ekleniyor.
//
//  Harfler: g çimen, y yol, - yatay şerit, | dikey şerit,
//           = yaya geçidi (yatay yol), " yaya geçidi (dikey yol),
//           k kaldırım, p patika, w su (yürünemez), X kapı
// ============================================================

import { tarlaBul } from "../tarlalar.js";

const G = 80, Y = 76; // güneye doğru büyüdü: mağara bölgesi (56-75)
const plan = Array.from({ length: Y }, () => Array(G).fill("g"));
const doldur = (s, r, w, h, harf) => {
  for (let y = r; y < r + h; y++) for (let x = s; x < s + w; x++) if (y >= 0 && y < Y && x >= 0 && x < G) plan[y][x] = harf;
};

// --- Yollar ---
for (const r of [22, 44]) { doldur(0, r - 1, G, 1, "k"); doldur(0, r, G, 2, "y"); doldur(0, r + 2, G, 1, "k"); }
doldur(37, 0, 1, Y, "k"); doldur(38, 0, 2, Y, "y"); doldur(40, 0, 1, Y, "k");
for (const r of [22, 44]) for (let x = 0; x < G; x += 2) if (x < 36 || x > 41) plan[r][x] = "-";
for (let y = 0; y < Y; y += 2) if (y < 20 || (y > 25 && y < 42) || y > 47) plan[y][38] = "|";
// Yaya geçitleri
for (const r of [22, 44]) { doldur(34, r, 2, 2, "="); doldur(42, r, 2, 2, "="); }
for (const r of [18, 26, 40, 48]) doldur(38, r, 2, 2, '"');

// --- Park (sol üst) ---
doldur(20, 4, 15, 15, "g");
doldur(21, 11, 14, 1, "p"); doldur(27, 5, 2, 15, "p"); doldur(27, 20, 2, 1, "p");
// --- Satılık evlerin önündeki patikalar ---
doldur(1, 34, 36, 1, "p"); doldur(41, 34, 38, 1, "p");
// --- Gölet (alt şerit) ---
doldur(52, 49, 10, 5, "w");
// Güney: mağaraya giden patika (yoldan), yanında demirci
doldur(41, 71, 10, 1, "p"); doldur(50, 70, 1, 1, "p");
// Güneyde ikinci küçük gölet
doldur(4, 71, 8, 3, "w");
// Güneydeki pahalı evlerin önündeki patikalar (iki katlılar ve villalar)
doldur(1, 69, 36, 1, "p"); doldur(53, 69, 26, 1, "p");
doldur(51, 71, 3, 1, "p"); doldur(53, 70, 1, 1, "p");
// Balıkçı Rıza'nın tezgahına kaldırımdan patika, oradan göle
doldur(45, 47, 1, 3, "p"); doldur(45, 50, 7, 1, "p");
doldur(10, 50, 30, 1, "p");

// Binalar: sol (sütun), alt (binanın altındaki ilk satır), doku, kapı hedefi
// Bina dokusunun genişliği/yüksekliği 16'nın katı olmalı.
// kapiSutun: kapı binanın ortasında değilse soldan kaçıncı sütunda olduğu.
const BINALAR = [
  { id: "ev", doku: "binaEv", w: 10, h: 9, sol: 5, alt: 21, kapiSutun: 7, kapi: "ev:kapi", tabela: ["tabelaEv", -28, -66] },
  { id: "avm", doku: "binaAvm", w: 14, h: 8, sol: 44, alt: 21, kapi: "avm:kapi", tabela: ["tabelaAvm", 0, -110] },
  { id: "kafe", doku: "binaKafe", w: 6, h: 6, sol: 62, alt: 21, kapi: "kafe:kapi", tabela: ["tabelaKafe", 0, -88] },
  { id: "apt1", doku: "binaApartman1", w: 6, h: 9, sol: 71, alt: 21 },
  { id: "sinema", doku: "binaSinema", w: 9, h: 8, sol: 4, alt: 43, kapi: "sinema:kapi", tabela: ["tabelaSinema", 0, -108] },
  { id: "disci", doku: "binaDisci", w: 7, h: 7, sol: 16, alt: 43, kapi: "disci:kapi", tabela: ["tabelaDisci", 0, -89] },
  { id: "market", doku: "binaMarket", w: 7, h: 6, sol: 26, alt: 43, kapi: "market:kapi", tabela: ["tabelaMarket", 0, -80] },
  { id: "apt2", doku: "binaApartman2", w: 6, h: 9, sol: 44, alt: 43 },
  { id: "apt3", doku: "binaApartman3", w: 6, h: 9, sol: 52, alt: 43 },
  { id: "galeri", doku: "binaGaleri", w: 10, h: 6, sol: 66, alt: 54, kapi: "galeri:kapi", tabela: ["tabelaGaleri", 0, -82] },
  { id: "apt4", doku: "binaApartman1", w: 6, h: 9, sol: 72, alt: 43 },
  { id: "magara", doku: "magaraGirisi", w: 5, h: 4, sol: 48, alt: 70, kapi: "magara:giris", tabela: ["tabelaMagara", 0, -70] },
];

// Satılık evler (4. aşamada satın alınabilecek)
// LimeZu evleri 8 kare genişliğinde; kapı sütunu dokuya göre değişiyor
const EV_KAPISI = { binaKucukEv1: 5, binaKucukEv2: 5, binaKucukEv3: 2, binaKucukEv4: 5 };
const SATILIK = [[1, "binaKucukEv1"], [10, "binaKucukEv3"], [19, "binaKucukEv2"], [28, "binaKucukEv4"],
  [42, "binaKucukEv2"], [51, "binaKucukEv4"], [60, "binaKucukEv1"], [69, "binaKucukEv3"]];
// Fiyat evin tipine göre: 0-1 stüdyo, 2-4 küçük, 5-7 geniş (evKucuk.js)
const SATILIK_FIYAT = [2500, 2800, 4000, 4200, 4500, 6000, 6500, 7000];
SATILIK.forEach(([sol, doku], i) => {
  BINALAR.push({ id: `satilik${i}`, doku, w: 8, h: 10, sol, alt: 34, kapiSutun: EV_KAPISI[doku], kapi: `evKucuk:kapi:satilik${i}`, ozel: "satilikEv", fiyat: SATILIK_FIYAT[i], satilik: true });
});
// Güneydeki pahalı evler: iki katlılar ve havuzlu villalar
for (const [id, doku, w, h, sol, kapiSutun, fiyat] of [
  ["ikikat1", "binaIkiKat1", 13, 10, 2, 10, 12000], ["villa1", "binaVilla1", 14, 9, 17, 5, 25000],
  ["ikikat2", "binaIkiKat2", 10, 10, 55, 7, 14000], ["villa2", "binaVilla2", 14, 9, 65, 5, 30000],
]) BINALAR.push({ id, doku, w, h, sol, alt: 66, kapiSutun, kapi: `evKucuk:kapi:${id}`, ozel: "satilikEv", fiyat, satilik: true });

const nesneler = {};
const girisler = {};
for (const b of BINALAR) {
  const x = b.sol * 16 + (b.w * 16) / 2, y = b.alt * 16;
  // Kapı kareleri: binanın alt sırasının ortası
  const kapiSutunlari = b.kapiSutun != null ? [b.sol + b.kapiSutun]
    : b.w % 2 ? [b.sol + (b.w - 1) / 2] : [b.sol + b.w / 2 - 1, b.sol + b.w / 2];
  nesneler[b.id] = {
    doku: b.doku, x, y, alan: [b.sol, b.alt - Math.min(b.h, 4), b.w, Math.min(b.h, 4)],
    // Satılık evlerin kapısına dokununca değil, menüden girilir (önce satın almak lazım)
    kapiKareleri: b.kapi && !b.satilik ? kapiSutunlari.map((s) => [s, b.alt - 1]) : [],
    evKapisi: [kapiSutunlari[0], b.alt],
    fiyat: b.fiyat, evId: b.id,
    hedefKare: [kapiSutunlari[0], b.alt], // binaya dokununca yürünecek yer
    bilgi: b.bilgi,
    ozel: b.ozel, dukkan: b.dukkan,
    tabela: b.tabela,
  };
  if (b.satilik) nesneler[b.id + "Tabela"] = { doku: "satilikTabela", x: b.alt === 66 ? b.sol * 16 + 14 : x - 44, y: y + 14, alan: null, yonlendir: b.id, tabela: ["tabelaSatilik", 0, -19], satilikTabelasi: b.id };
  if (b.kapi) {
    for (const s of kapiSutunlari) plan[b.alt - 1][s] = "X:" + b.kapi;
    girisler[`${b.id}Kapisi`] = { kare: [kapiSutunlari[0], b.alt], yon: "on" };
  }
}

for (const b of BINALAR) if (b.alt === 66) doldur(b.sol + b.kapiSutun, 66, 1, 3, "p");
// Villaların havuzu (kapının sağında): serinlemek için 🏊
for (const [id, sol] of [["villa1", 24], ["villa2", 72]]) {
  nesneler[id + "Havuz"] = {
    doku: "havuz", x: sol * 16 + 48, y: 69 * 16, alan: [sol, 66, 6, 3], derinlik: 66 * 16 - 8, havuzEvi: id,
    yerler: [{ kare: [sol + 1, 65], yon: "on", poz: [sol * 16 + 30, 67 * 16 + 14], derinlik: 67 * 16 + 30 }, { kare: [sol + 4, 65], yon: "on", poz: [sol * 16 + 62, 67 * 16 + 14], derinlik: 67 * 16 + 30 }],
    eylem: { ad: "Havuzda yüz", sure: 6000, ikon: "kalp", ses: "su", etki: { mutluluk: 25, enerji: -5 } },
    birlikte: { sevgi: 15 },
  };
}

// --- Süsler: ağaçlar, lambalar, banklar, çiçekler, çeşme, arabalar ---
const susler = [];
const sus = (doku, s, r, alan = true, ek = {}) => {
  susler.push({ doku, x: s * 16 + 8, y: r * 16 + 16, alan: alan ? [s, r, 1, 1] : null, ...ek });
};
// Harita kenarına ağaç sırası (dışarı çıkılmasın)
const KENAR_AGACLARI = ["agac", "agacBuyuk", "cam", "agac", "agacKucuk", "cam"];
const kenarAgaci = (i) => KENAR_AGACLARI[(i * 7) % KENAR_AGACLARI.length];
for (let s = 0; s < G; s += 3) {
  if (s < 36 || s > 41) sus(kenarAgaci(s), s, 0);
  if ((s < 36 || s > 41) && (s < 48 || s > 77)) sus(s % 2 ? "cicekAgaci" : kenarAgaci(s + 1), s, Y - 1); // gölün önü açık kalsın
}
for (let s = 48; s <= 77; s += 2) if (s < 66 || s > 75) susler.push({ doku: s % 4 ? "cimTutam1" : "cimTutam2", x: s * 16 + 8, y: (Y - 1) * 16 + 16, alan: [s, Y - 1, 2, 1] });
for (let r = 3; r < Y; r += 3) { if (r < 20 || (r > 25 && r < 42) || r > 47) { sus(kenarAgaci(r), 0, r); sus(kenarAgaci(r + 2), G - 1, r); } }
// Park
// Evin önündeki posta kutusu: birbirinize mektup yazın 💌
nesneler.posta = { doku: "postaKutusu", x: 18 * 16 + 8, y: 21 * 16 - 2, alan: [18, 20, 1, 1], hedefKare: [18, 21], ozel: "posta" };
nesneler.cesme = { doku: "cesme", x: 28 * 16, y: 13 * 16 - 4, alan: [26, 11, 4, 2], bilgi: "Bir dilek tut 💫", ses: "su" };
for (const [s, r] of [[22, 6], [33, 6], [22, 16], [33, 16], [24, 9], [31, 9]]) sus(r % 2 ? "cicekAgaci" : r < 10 ? "agacBuyuk" : "agacKucuk", s, r);
for (const [s, r] of [[21, 19], [30, 5], [33, 19]]) susler.push({ doku: "cimObegi", x: s * 16 + 24, y: r * 16 + 16, alan: null, zemin: true });
for (const [s, r] of [[23, 12], [31, 12]]) susler.push({ doku: "bank", x: s * 16 + 16, y: r * 16 + 14, alan: [s, r, 2, 1], oturak: true });
for (const [s, r] of [[21, 14], [32, 14], [22, 8]]) susler.push({ doku: "cicekTarhi", x: s * 16 + 16, y: r * 16 + 16, alan: [s, r, 2, 1] });
// Evin bahçesi
for (const [s, r] of [[2, 15], [17, 15], [2, 9], [17, 9], [10, 9]]) sus(s === 10 ? "cicekAgaci" : "agac", s, r);
susler.push({ doku: "kuyu", x: 2 * 16 + 8, y: 18 * 16 + 16, alan: [2, 17, 1, 2] });
susler.push({ doku: "kutukYigini", x: 16 * 16 + 8, y: 18 * 16 + 16, alan: [16, 18, 1, 1] });
susler.push({ doku: "cicekTarhi", x: 5 * 16, y: 20 * 16 + 16, alan: [4, 20, 2, 1] });
susler.push({ doku: "cicekTarhi", x: 16 * 16, y: 20 * 16 + 16, alan: [15, 20, 2, 1] });
// Sokak lambaları ve çöp kutuları (kaldırım kenarında)
// Kapıların önüne lamba gelmesin
const kapiOnu = (s, r) => Object.values(girisler).some((g) => Math.abs(g.kare[0] - s) <= 1 && Math.abs(g.kare[1] - r) <= 1);
for (let s = 4; s < G; s += 9) if (s < 35 || s > 42) {
  if (!kapiOnu(s, 21)) sus("sokakLambasi", s, 21);
  if (!kapiOnu(s + 4, 43)) sus("sokakLambasi", s + 4, 43);
}
for (let r = 4; r < Y; r += 9) if (r < 20 || (r > 25 && r < 42) || r > 47) sus("sokakLambasi", 37, r);
sus("cop", 36, 20); sus("cop", 41, 42);
// Araba galerisi binasına kaldırımdan patika (bina yolun altında, kapısı aşağı bakıyor)
doldur(65, 47, 1, 8, "p"); doldur(65, 54, 7, 1, "p");
// Balıkçı Rıza'nın tezgahı (gölün solunda): olta, yem, balık satışı
nesneler.balikci = { doku: "tezgahMavi", x: 46 * 16 + 24, y: 49 * 16 + 4, alan: [46, 47, 3, 2], hedefKare: [47, 50], ozel: "balikci", urunler: ["ikon_balik", "ikon_balik", "ikon_balik"] };
// Demirci Kaan (mağaranın yanında): silah, zırh, maden alımı
nesneler.demirci = { doku: "tezgahTuruncu", x: 43 * 16 + 24, y: 69 * 16 + 4, alan: [43, 67, 3, 2], hedefKare: [44, 70], ozel: "demirci", tabela: ["tabelaDemirci", 0, -62] };
susler.push({ doku: "ors", x: 47 * 16, y: 70 * 16, alan: [46, 69, 2, 1] });
// Çiftçi Necla'nın tezgahı (tarlaların yanında): tohum, alet, ürün alımı
nesneler.ciftci = { doku: "tezgahYesil", x: 72 * 16 + 24, y: 7 * 16 + 4, alan: [72, 5, 3, 2], hedefKare: [73, 7], ozel: "ciftci", urunler: ["tohum_cilek", "ikon_kurek", "ikon_sulama", "tohum_karpuz"] };
// Arabamızın park yeri (evin sağı)
export const PARK_YERI = { x: 18 * 16 + 8, y: 20 * 16 + 20, kare: [18, 20] };
// Gölün etrafına ağaçlar
for (const [s, r] of [[50, 49], [63, 48], [50, 53], [56, 48]]) sus(r % 2 ? "husSari" : "cicekAgaci", s, r);
for (const [s, r, d] of [[51, 51, "kaya1"], [62, 51, "kaya2"], [46, 52, "kaya2"], [12, 53, "kaya1"]]) susler.push({ doku: d, x: s * 16 + 8, y: r * 16 + 16, alan: [s, r, 1, 1] });

// Rastgele ağaçlar (boş çimenlere, deterministik); tarlaların üstüne/yakınına ağaç gelmesin
const tarlaYakin = (s, r) => { for (let ds = -2; ds <= 2; ds++) for (let dr = -1; dr <= 4; dr++) if (tarlaBul(s + ds, r - dr)) return true; return false; };
let t = 11;
const rnd = () => ((t = (t * 9301 + 49297) % 233280) / 233280);
const doluMu = (s, r) => susler.some((x) => x.alan && Math.abs(x.alan[0] - s) < 2 && Math.abs(x.alan[1] - r) < 2) ||
  Object.values(nesneler).some((n) => n.alan && s >= n.alan[0] - 1 && s <= n.alan[0] + n.alan[2] && r >= n.alan[1] - 5 && r <= n.alan[1] + n.alan[3]);
for (const [s0, r0, w, h, adet] of [[42, 2, 36, 9, 14], [2, 48, 46, 6, 10], [64, 48, 14, 6, 5], [2, 2, 16, 10, 5], [2, 56, 34, 18, 26], [42, 56, 36, 18, 22]]) {
  for (let i = 0; i < adet; i++) {
    const s = s0 + Math.floor(rnd() * w), r = r0 + Math.floor(rnd() * h);
    if (plan[r][s] === "g" && plan[r + 1]?.[s] === "g" && !doluMu(s, r) && !tarlaYakin(s, r) && !(s >= 39 && s <= 55 && r >= 63 && r <= 74) && !(r >= 50 && r <= 70 && (s <= 36 || s >= 53))) sus(["cicekAgaci", "agac", "agacBuyuk", "cam", "agacKucuk", "husSari", "agac"][Math.floor(rnd() * 7)], s, r);
  }
}
for (const [s, r] of [[46, 11], [58, 11], [72, 11]]) susler.push({ doku: "bank", x: s * 16 + 16, y: r * 16 + 14, alan: [s, r, 2, 1] });

// Gölet: kenarlarda çimenle birleşen LimeZu su karoları
function suKarosu(s, r) {
  const su = (x, y) => plan[y]?.[x] === "w";
  const dikey = !su(s, r - 1) ? "ust" : !su(s, r + 1) ? "alt" : "";
  const yatay = !su(s - 1, r) ? "sol" : !su(s + 1, r) ? "sag" : "";
  return dikey && yatay ? `su_${dikey}_${yatay}` : `su_${dikey || yatay || "orta"}`;
}

// NPC'lere söyletilecek laflar
const NPC_LAFLARI = [
  "Merhaba! 👋", "Bugün hava çok güzel ☀️", "AVM'ye yeni kıyafetler gelmiş!", "Sinemada yeni film var 🍿",
  "Dişçide eleman arıyorlarmış 🦷", "Siz çok tatlı bir çiftsiniz 💕", "Parktaki çeşmeye dilek tuttum ✨",
  "Kafenin pastaları harika 🍰", "Kedimi gören oldu mu? 🐱", "İyi günler!",
];

export default {
  ad: "sehir",
  baslik: "Şehir",
  muzik: "sehir",
  plan: plan.map((satir) => satir),
  karolar: {
    g: { doku: ["cim0", "cim0", "cim0", "cim1", "cim0", "cim0", "cim0", "cim4", "cim0", "cim0", "cim3", "cim0", "cim0", "cim0",
      "cim1", "cim0", "cim0", "cim2", "cim0", "cim0", "cim0", "cim4", "cim0", "cim5", "cim0", "cim0", "cim3", "cim0", "cim6"] },
    y: { doku: "yol" }, "-": { doku: "yolYatayCizgi" }, "|": { doku: "yolDikeyCizgi" },
    "=": { doku: "yayaGecidiYatay" }, '"': { doku: "yayaGecidiDikey" },
    k: { doku: "kaldirim" }, p: { doku: "patika" }, w: { doku: suKarosu, engel: true },
  },
  girisler: { ...girisler, baslangic: { kare: [10, 22], yon: "on" }, otobus: { kare: [24, 21], yon: "on" } },
  susler,
  nesneler,
  sabitNpc: [
    { kare: [25, 14], yon: "on", rehber: true, laf: "Merhaba komşular! 👋", gorunum: { sayfa: "oyuncu2", sac: "#d8a040", ust: "#5aa0e0", ten: "#e0ac7e" } },
    { kare: [26, 14], yon: "on", rehber: true, laf: "Bir şey lazım olursa buradayız 😄", gorunum: { sayfa: "oyuncu1", sac: "#3a2418", ust: "#e07a3a", ten: "#c68a5c" } },
    { kare: [46, 68], yon: "sol", nesne: "demirci", laf: "Mağaraya silahsız girme evlat! ⚒️", gorunum: { sayfa: "oyuncu1", sac: "#2a1a10", ust: "#8a3a2a", ten: "#c68a5c" } },
    { kare: [75, 6], yon: "sol", nesne: "ciftci", laf: "Tohum, kürek, sulama kabı… Toprak bekler! 🌱", gorunum: { sayfa: "oyuncu2", sac: "#8a5a2a", ust: "#6aa84f", ten: "#e0ac7e" } },
    { kare: [49, 49], yon: "sol", nesne: "balikci", laf: "Rastgele! Olta, yem, ne lazımsa bende 🎣", gorunum: { sayfa: "oyuncu1", sac: "#d8d8d8", ust: "#3a6a9a", ten: "#c68a5c" } }],
  npc: { adet: 14, alanlar: ["k", "p"], laflar: NPC_LAFLARI },
};

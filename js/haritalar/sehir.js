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

const G = 150, Y = 140; // büyük şehir: doğuda lunapark + sahil, güneyde orman, göl ve yeni mahalle (okul, hastane, istasyon, pazar)
const KARA = 132; // bu sütundan sonrası kumsal ve deniz
const plan = Array.from({ length: Y }, () => Array(G).fill("g"));
const doldur = (s, r, w, h, harf) => {
  for (let y = r; y < r + h; y++) for (let x = s; x < s + w; x++) if (y >= 0 && y < Y && x >= 0 && x < G) plan[y][x] = harf;
};

// --- Sahil: kum, kıyı, deniz ---
doldur(KARA, 0, 6, Y, "q"); doldur(KARA + 6, 0, G - KARA - 6, Y, "d");

// --- Yollar ---
const YATAY = [22, 44, 88, 118];
const DIKEY = [[38, 0, Y], [108, 21, 99]]; // [sütun, başlangıç satırı, uzunluk]
for (const r of YATAY) { doldur(0, r - 1, KARA, 1, "k"); doldur(0, r, KARA, 2, "y"); doldur(0, r + 2, KARA, 1, "k"); }
for (const [v, r0, n] of DIKEY) { doldur(v - 1, r0, 1, n, "k"); doldur(v, r0, 2, n, "y"); doldur(v + 2, r0, 1, n, "k"); }
for (const r of YATAY) for (let x = 0; x < KARA; x += 2) if (!DIKEY.some(([v, r0, n]) => x >= v - 2 && x <= v + 3 && r >= r0 && r < r0 + n)) plan[r][x] = "-";
for (const [v, r0, n] of DIKEY) for (let y = r0 + (r0 % 2); y < r0 + n; y += 2) if (!YATAY.some((r) => y >= r - 2 && y <= r + 3)) plan[y][v] = "|";
// Yaya geçitleri (kavşakların dört yanı)
for (const [v, r0, n] of DIKEY) for (const r of YATAY) {
  if (r < r0 || r >= r0 + n) continue;
  doldur(v - 4, r, 2, 2, "="); doldur(v + 4, r, 2, 2, "=");
  if (r - 4 >= r0) doldur(v, r - 4, 2, 2, '"');
  if (r + 4 < r0 + n) doldur(v, r + 4, 2, 2, '"');
}

// --- Tren yolu (en güneyde); demiryolu geçidinde yol devam eder ---
for (let x = 0; x < KARA; x++) if (plan[134][x] === "g") { plan[134][x] = "r"; plan[135][x] = "r"; }
// Güney mahallesi: istasyon/pazar/evlerin önündeki patika
doldur(1, 131, 36, 1, "p"); doldur(41, 131, KARA - 42, 1, "p");
// Oyun parkı ve futbol sahası patikası
doldur(62, 116, 30, 1, "p");

// --- Park (sol üst) ---
doldur(20, 4, 15, 15, "g");
doldur(21, 11, 14, 1, "p"); doldur(27, 5, 2, 15, "p"); doldur(27, 20, 2, 1, "p");
// --- Binaların önündeki patikalar ---
doldur(1, 34, 36, 1, "p"); doldur(41, 34, 38, 1, "p");
// --- Gölet (alt şerit) ---
doldur(52, 49, 10, 5, "w");
// Güney: mağaraya giden patika (yoldan), yanında demirci
doldur(41, 71, 10, 1, "p"); doldur(50, 70, 1, 1, "p");
// Güneyde ikinci küçük gölet
doldur(4, 71, 8, 3, "w");
// İki katlı ev, müze ve seranın önündeki patikalar
doldur(1, 69, 36, 1, "p"); doldur(53, 69, 26, 1, "p");
doldur(51, 71, 3, 1, "p"); doldur(53, 70, 1, 1, "p");
// Balıkçı Rıza'nın tezgahına kaldırımdan patika, oradan göle
doldur(45, 47, 1, 3, "p"); doldur(45, 50, 7, 1, "p");
doldur(10, 50, 30, 1, "p");
// Doğu: lunapark meydanı, villa yolu, sahile inen patikalar
doldur(80, 20, 27, 1, "p"); doldur(111, 63, 21, 1, "p");
for (const r of [34, 56, 78]) doldur(111, r, 21, 1, "p");
doldur(80, 34, 27, 1, "p");
// Güneydeki büyük göl ve etrafındaki patika
doldur(52, 95, 18, 7, "w"); doldur(54, 94, 14, 1, "w"); doldur(55, 102, 12, 1, "w"); doldur(50, 97, 2, 3, "w");
doldur(48, 92, 24, 1, "p"); doldur(60, 91, 1, 1, "p");
// Kamp alanına patika
doldur(86, 91, 1, 6, "p"); doldur(80, 97, 14, 1, "p");
// İskele (balık tutulur)
doldur(KARA + 3, 70, 9, 2, "i");

// Binalar: sol (sütun), alt (binanın altındaki ilk satır), doku, kapı hedefi
// Bina dokusunun genişliği/yüksekliği 16'nın katı olmalı.
// kapiSutun: kapı binanın ortasında değilse soldan kaçıncı sütunda olduğu.
const BINALAR = [
  { id: "ev", doku: "binaEv", w: 10, h: 9, sol: 5, alt: 21, kapiSutun: 7, baca: [[34, 46]], kapi: "ev:kapi", tabela: ["tabelaEv", -28, -66] },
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

// Etkinlik binaları: içine girilmez, dokununca aktiviteler.js menüsü açılır
for (const [id, doku, w, h, sol, alt, tabelaY, baca] of [
  ["kutuphane", "binaKutuphane", 9, 7, 11, 34, -79], ["firin", "binaFirin", 7, 6, 43, 34, -77, [[85, 1, false]]],
  ["muze", "binaMuze", 12, 8, 17, 66, -86], ["sera", "binaSera", 9, 6, 58, 66, -64],
  ["lunapark", "binaDonmeDolap", 9, 10, 86, 20, -16], ["fener", "binaFener", 4, 9, KARA, 40, null],
]) BINALAR.push({ id, doku, w, h, sol, alt, baca, ozel: "aktivite", aktivite: id, tabela: tabelaY == null ? null : [`tabela_${id}`, 0, tabelaY] });

// Güney mahallesi (2026-12): okul, hastane, pastane, itfaiye, istasyon ve komşu evleri
for (const [id, doku, w, h, sol, alt, kapiSutun] of [
  ["okul", "binaOkul", 11, 7, 3, 117], ["hastane", "binaHastane", 10, 8, 20, 117], ["pastane", "binaPastane", 7, 6, 44, 117],
  ["itfaiye", "binaItfaiye", 9, 7, 52, 117, 7], ["istasyon", "binaIstasyon", 12, 7, 44, 131],
]) BINALAR.push({ id, doku, w, h, sol, alt, kapiSutun, ozel: "aktivite", aktivite: id, tabela: [`tabela_${id}`, 0, id === "istasyon" ? -58 : -h * 16 + 22] });
for (const [id, doku, w, h, sol, alt] of [
  ["apt5", "binaApartman3", 6, 9, 60, 131], ["apt6", "binaApartman1", 6, 9, 67, 131], ["komsu1", "binaKucukEv1", 8, 10, 75, 131],
  ["komsu2", "binaKucukEv2", 8, 10, 84, 131], ["komsu3", "binaKucukEv4", 8, 10, 93, 131], ["apt7", "binaApartman2", 6, 9, 112, 131],
  ["komsu4", "binaKucukEv3", 8, 10, 120, 131],
]) BINALAR.push({ id, doku, w, h, sol, alt, bilgi: id.startsWith("apt") ? "Apartmandan müzik sesi geliyor 🎶" : "Komşunun evi 🏡 Bahçesi ne güzel" });

// Restoran ve spor salonu: içine girilir (haritalar/mekanlar.js)
BINALAR.push({ id: "spor", doku: "binaSpor", w: 10, h: 7, sol: 53, alt: 34, kapi: "spor:kapi", tabela: ["tabela_spor", 0, -95] });
BINALAR.push({ id: "restoran", doku: "binaRestoran", w: 10, h: 7, sol: 66, alt: 34, kapi: "restoran:kapi", tabela: ["tabela_restoran", 0, -91] });

// Satılık evler: her ev tipinden haritada yalnızca bir tane (evKucuk.js → evTipi)
// LimeZu evleri 8 kare genişliğinde; kapı sütunu dokuya göre değişiyor
const EV_KAPISI = { binaKucukEv1: 5, binaKucukEv2: 5, binaKucukEv3: 2, binaKucukEv4: 5 };
for (const [id, doku, sol, alt, fiyat, baca] of [
  ["satilik0", "binaKucukEv3", 1, 34, 2500], // stüdyo
  ["satilik3", "binaKucukEv2", 24, 34, 4000, [[100, 34]]], // küçük ev
  ["satilik6", "binaKucukEv4", 114, 20, 6500], // geniş ev (lunaparkın yanı)
]) BINALAR.push({ id, doku, w: 8, h: 10, sol, alt, baca, kapiSutun: EV_KAPISI[doku], kapi: `evKucuk:kapi:${id}`, ozel: "satilikEv", fiyat, satilik: true });
// Pahalı evler: iki katlı (güneyde) ve havuzlu villa (sahilde)
for (const [id, doku, w, h, sol, alt, kapiSutun, fiyat, baca] of [
  ["ikikat1", "binaIkiKat1", 13, 10, 2, 66, 10, 12000, [[176, 30]]], ["villa1", "binaVilla1", 14, 9, 114, 60, 5, 25000],
]) BINALAR.push({ id, doku, w, h, sol, alt, baca, kapiSutun, kapi: `evKucuk:kapi:${id}`, ozel: "satilikEv", fiyat, satilik: true, onYolu: true });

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
    ozel: b.ozel, dukkan: b.dukkan, aktivite: b.aktivite,
    tabela: b.tabela,
    // Bacalar: [x, y (bacanın tepesi), çizilsin mi]; duman doga/aktiviteler'de
    baca: b.baca?.map(([ix, iy, ciz = true]) => ({ x: b.sol * 16 + ix, y: (b.alt - b.h) * 16 + iy, ciz, derinlik: b.alt * 16 + 1 })),
  };
  if (b.satilik) nesneler[b.id + "Tabela"] = { doku: "satilikTabela", x: b.sol * 16 + 14, y: y + 14, alan: null, yonlendir: b.id, tabela: ["tabelaSatilik", 0, -19], satilikTabelasi: b.id };
  if (b.kapi) {
    for (const s of kapiSutunlari) plan[b.alt - 1][s] = "X:" + b.kapi;
    girisler[`${b.id}Kapisi`] = { kare: [kapiSutunlari[0], b.alt], yon: "on" };
  }
}

// Galeri vitrinindeki arabalar (oyunda çizilen araba dokuları)
nesneler.galeri.ekler = [["arabaSiyah", 35], ["arabaPembe", 125]].map(([doku, dx]) => ({ doku, x: 66 * 16 + dx, y: 54 * 16 - 13, derinlik: 54 * 16 + 1 }));
for (const b of BINALAR) if (b.onYolu) doldur(b.sol + b.kapiSutun, b.alt, 1, 3, "p");
doldur(119, 20, 1, 1, "p");
// Villanın havuzu (kapının sağında): serinlemek için 🏊
for (const id of ["villa1"]) {
  const b = BINALAR.find((x) => x.id === id), sol = b.sol + 7, alt = b.alt;
  nesneler[id + "Havuz"] = {
    doku: "havuz", x: sol * 16 + 48, y: (alt + 3) * 16, alan: [sol, alt, 6, 3], derinlik: alt * 16 - 8, havuzEvi: id,
    yerler: [{ kare: [sol + 1, alt - 1], yon: "on", poz: [sol * 16 + 30, (alt + 1) * 16 + 14], derinlik: (alt + 1) * 16 + 30 }, { kare: [sol + 4, alt - 1], yon: "on", poz: [sol * 16 + 62, (alt + 1) * 16 + 14], derinlik: (alt + 1) * 16 + 30 }],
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
for (let s = 0; s < KARA; s += 3) {
  if (plan[0][s] === "g") sus(kenarAgaci(s), s, 0);
  if (plan[Y - 1][s] === "g") sus(s % 2 ? "cicekAgaci" : kenarAgaci(s + 1), s, Y - 1);
}
for (let r = 3; r < Y; r += 3) if (plan[r][0] === "g") sus(kenarAgaci(r), 0, r);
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
for (const r of [21, 43, 87]) for (let s = 4; s < KARA - 1; s += 9) {
  const ss = r === 43 ? s + 4 : s;
  if (plan[r][ss] === "k" && !kapiOnu(ss, r)) sus("sokakLambasi", ss, r);
}
for (const [v, r0, n] of DIKEY) for (let r = r0 + 4; r < r0 + n; r += 9) if (plan[r][v - 1] === "k") sus("sokakLambasi", v - 1, r);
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

// --- Doğu ve güney süsleri ---
// Lunaparkın yanında dondurmacı
nesneler.dondurma = { doku: "tezgahPembe", x: 97 * 16 + 24, y: 19 * 16 + 4, alan: [97, 17, 3, 2], hedefKare: [98, 20], ozel: "aktivite", aktivite: "dondurma", tabela: ["tabela_dondurma", 0, -40] };
for (const [s, r] of [[82, 18], [100, 13], [83, 12]]) susler.push({ doku: "balon", x: s * 16 + 8, y: r * 16 + 16, alan: [s, r, 1, 1] });
// Kamp ateşi (güneydoğu ormanında açıklık)
nesneler.kamp = { doku: "kampAtesi", x: 88 * 16 + 8, y: 98 * 16 + 12, alan: [88, 97, 1, 1], hedefKare: [87, 97], ozel: "aktivite", aktivite: "kamp", kampAtesi: true };
for (const [s, r] of [[86, 99], [90, 99], [86, 95], [90, 95]]) susler.push({ doku: "kutukYigini", x: s * 16 + 8, y: r * 16 + 16, alan: [s, r, 1, 1] });
susler.push({ doku: "cadir", x: 92 * 16 + 16, y: 97 * 16 + 16, alan: [91, 96, 3, 2] });
// Büyük gölün etrafına bank ve kayalar
for (const [s, r] of [[52, 91], [64, 91]]) susler.push({ doku: "bank", x: s * 16 + 16, y: r * 16 + 14, alan: [s, r, 2, 1], oturak: true });
for (const [s, r, d] of [[50, 96, "kaya2"], [71, 98, "kaya1"], [68, 103, "kaya2"], [53, 103, "kaya1"]]) susler.push({ doku: d, x: s * 16 + 8, y: r * 16 + 16, alan: [s, r, 1, 1] });
// Sahil: şemsiyeler ve şezlonglar (dokununca güneşlenilir)
let sez = 0;
for (const r of [8, 16, 28, 50, 58, 84, 94, 102]) {
  susler.push({ doku: r % 3 ? "semsiye1" : "semsiye2", x: (KARA + 2) * 16 + 8, y: r * 16 + 16, alan: [KARA + 2, r, 1, 1] });
  nesneler[`sezlong${sez++}`] = { doku: "sezlong", x: (KARA + 3) * 16 + 8, y: r * 16 + 16, alan: [KARA + 3, r, 1, 1], hedefKare: [KARA + 4, r], ozel: "aktivite", aktivite: "sahil" };
}
for (const [s, r] of [[KARA + 1, 40], [KARA + 4, 66], [KARA + 1, 90]]) susler.push({ doku: "kaya1", x: s * 16 + 8, y: r * 16 + 16, alan: [s, r, 1, 1] });

// ================= GÜNEY MAHALLESİ: pazar, oyun parkı, futbol sahası =================
// Pazar tezgahları (pazarcılardan meyve, çiçek, şeker)
const PAZAR = [["manav", ["ikon_elma", "ikon_portakal", "ikon_karpuz"]], ["cicek", ["ikon_gul", "ikon_lale"]], ["tatli", ["ikon_cikolata", "ikon_kruvasan"]],
  ["manav", ["ikon_domates", "ikon_marul", "ikon_havuc"]], ["cicek", ["ikon_lale", "ikon_gul"]], ["manav", ["ikon_uzum", "ikon_cilek", "ikon_misir"]]];
PAZAR.forEach(([reyon, urunler], i) => {
  const s = 4 + i * 5;
  nesneler[`pazar${i}`] = { doku: "pazarTezgahi", x: s * 16 + 24, y: 128 * 16, alan: [s, 126, 3, 2], hedefKare: [s + 1, 128], ozel: "pazar", reyon, urunler };
});
// Oyun parkı: salıncak, kaydırak, tahterevalli (sevgilinle birlikte daha eğlenceli)
nesneler.salincak = {
  doku: "salincak", x: 66.5 * 16, y: 111 * 16, alan: [65, 110, 3, 1],
  yerler: [{ kare: [65, 111], yon: "on", poz: [66.5 * 16 - 9, 111 * 16 - 10], derinlik: 111 * 16 + 2 }, { kare: [67, 111], yon: "on", poz: [66.5 * 16 + 10, 111 * 16 - 10], derinlik: 111 * 16 + 2 }],
  eylem: { ad: "Salıncakta sallanıyorsun", sure: 7000, ikon: "kalp", etki: { mutluluk: 15, enerji: -2 } }, birlikte: { sevgi: 12 },
};
nesneler.kaydirak = {
  doku: "kaydirak", x: 71.5 * 16, y: 111 * 16, alan: [70, 109, 2, 2],
  yerler: [{ kare: [72, 111], yon: "sag", poz: [71.5 * 16 + 14, 111 * 16 - 4] }],
  eylem: { ad: "Kaydıraktan kayıyorsun 🛝", sure: 4000, ikon: "yildiz", etki: { mutluluk: 12 } }, birlikte: { sevgi: 6 },
};
nesneler.tahterevalli = {
  doku: "tahterevalli", x: 75.5 * 16, y: 114 * 16, alan: [74, 113, 3, 1],
  yerler: [{ kare: [73, 113], yon: "sag", poz: [75.5 * 16 - 22, 114 * 16 - 10], derinlik: 114 * 16 + 2 }, { kare: [77, 113], yon: "sol", poz: [75.5 * 16 + 22, 114 * 16 - 10], derinlik: 114 * 16 + 2 }],
  eylem: { ad: "Tahterevallide iniyorsun-çıkıyorsun", sure: 6000, ikon: "kalp", etki: { mutluluk: 12 } }, birlikte: { sevgi: 12 }, birlikteGerek: true,
};
for (const [s, r] of [[64, 114], [69, 114]]) susler.push({ doku: "bank", x: s * 16 + 16, y: r * 16 + 14, alan: [s, r, 2, 1] });
for (const [s, r] of [[63, 108], [78, 108], [63, 113]]) susler.push({ doku: "agacKucuk", x: s * 16 + 8, y: r * 16 + 16, alan: [s, r, 1, 1] });
// Futbol sahası (zemin) + kaleler + top
susler.push({ doku: "futbolSahasi", x: 86 * 16, y: 116 * 16, alt: true, derinlik: -60 });
susler.push({ doku: "futbolCember", x: 86 * 16, y: 112.5 * 16, orta: true, derinlik: -59 });
susler.push({ doku: "kale", x: 80 * 16 + 5, y: 114 * 16 + 1, alt: true });
susler.push({ doku: "kale", x: 92 * 16 - 5, y: 114 * 16 + 1, alt: true, ayna: true });
nesneler.futbolTopu = { doku: "futbolTopu", x: 86 * 16, y: 113 * 16, alan: null, ozel: "aktivite", aktivite: "futbol" };

// ================= SOKAK DETAYLARI: duraklar, trafik ışıkları, yangın muslukları, saksılar =================
// Otobüs durakları (kaldırımın arkasındaki çimende): şehrin her yerine hızlı ulaşım
let durak = 0;
for (const [r, sutunlar] of [[19, [12, 60, 96, 118]], [41, [12, 60, 92, 116]], [85, [16, 70, 116]], [115, [30, 98, 124]]]) {
  for (const s0 of sutunlar) {
    for (let s = s0; s < s0 + 12; s++) {
      if ([0, 1, 2].every((d) => plan[r][s + d] === "g" && plan[r + 1]?.[s + d] === "g") && !Object.values(nesneler).some((n) => n.alan && s + 3 >= n.alan[0] && s <= n.alan[0] + n.alan[2] && r + 2 >= n.alan[1] && r <= n.alan[1] + n.alan[3] + 1)) {
        nesneler[`durak${durak++}`] = { doku: "otobusDuragi", x: s * 16 + 24, y: (r + 2) * 16, alan: [s, r + 1, 3, 1], hedefKare: [s + 1, r + 2], ozel: "aktivite", aktivite: "otobus" };
        break;
      }
    }
  }
}
// Kavşaklarda trafik ışıkları ve yön tabelaları
for (const [v, r0, n] of DIKEY) for (const r of YATAY) {
  if (r < r0 || r >= r0 + n) continue;
  susler.push({ doku: (v + r) % 2 ? "trafikLambasi" : "trafikLambasiYesil", x: (v - 1) * 16 + 8, y: (r - 1) * 16 + 14, alan: null, trafikIsigi: true });
  susler.push({ doku: (v + r) % 2 ? "trafikLambasiYesil" : "trafikLambasi", x: (v + 2) * 16 + 8, y: (r + 2) * 16 + 14, alan: null, trafikIsigi: true });
  if (plan[r - 2]?.[v - 2] === "g") susler.push({ doku: "yonTabelasi", x: (v - 2) * 16 + 8, y: (r - 1) * 16, alan: [v - 2, r - 2, 1, 1] });
}
// Kaldırımlarda yangın muslukları ve çiçekli saksılar (geçişi kapatmasın diye engel değil)
for (const r of YATAY) for (let s = 7; s < KARA - 2; s += 13) {
  if (plan[r + 2][s] === "k" && !kapiOnu(s, r + 2)) susler.push({ doku: "yanginMuslugu", x: s * 16 + 8, y: (r + 2) * 16 + 14, alan: null });
  if (plan[r - 1][s + 6] === "k" && !kapiOnu(s + 6, r - 1)) susler.push({ doku: "buyukSaksi", x: (s + 6) * 16 + 8, y: (r - 1) * 16 + 15, alan: null });
}
// Yeni mahallenin sokak lambaları
const hedefOnu = (s, r) => Object.values(nesneler).some((n) => n.hedefKare && Math.abs(n.hedefKare[0] - s) <= 1 && Math.abs(n.hedefKare[1] - r) <= 1);
for (let s = 4; s < KARA - 1; s += 9) for (const r of [117, 120]) if (plan[r][s] === "k" && !kapiOnu(s, r) && !hedefOnu(s, r)) sus("sokakLambasi", s, r, true);

// Rastgele ağaçlar (boş çimenlere, deterministik); tarlaların üstüne/yakınına ağaç gelmesin
const tarlaYakin = (s, r) => { for (let ds = -2; ds <= 2; ds++) for (let dr = -1; dr <= 4; dr++) if (tarlaBul(s + ds, r - dr)) return true; return false; };
let t = 11;
const rnd = () => ((t = (t * 9301 + 49297) % 233280) / 233280);
const doluMu = (s, r) => susler.some((x) => x.alan && Math.abs(x.alan[0] - s) < 2 && Math.abs(x.alan[1] - r) < 2) ||
  Object.values(nesneler).some((n) => n.alan && s >= n.alan[0] - 1 && s <= n.alan[0] + n.alan[2] && r >= n.alan[1] - 5 && r <= n.alan[1] + n.alan[3]);
for (const [s0, r0, w, h, adet] of [[42, 2, 36, 9, 14], [2, 48, 46, 6, 10], [64, 48, 14, 6, 5], [2, 2, 16, 10, 5], [2, 56, 34, 18, 26], [42, 56, 36, 18, 22],
  [80, 2, 26, 16, 12], [111, 2, 20, 16, 8], [80, 26, 26, 16, 10], [111, 26, 20, 7, 5], [111, 36, 20, 18, 8], [80, 47, 26, 38, 30],
  [111, 66, 20, 10, 6], [111, 80, 20, 6, 4], [2, 76, 34, 10, 16], [42, 76, 64, 10, 20], [2, 92, 34, 16, 40], [42, 92, 64, 16, 26], [111, 92, 20, 16, 12], [2, 100, 34, 6, 8], [96, 104, 10, 12, 6], [111, 104, 20, 12, 10]]) {
  for (let i = 0; i < adet; i++) {
    const s = s0 + Math.floor(rnd() * w), r = r0 + Math.floor(rnd() * h);
    if (r >= Y - 1) continue;
    if (plan[r][s] === "g" && plan[r + 1]?.[s] === "g" && !doluMu(s, r) && !tarlaYakin(s, r) && !(s >= 39 && s <= 55 && r >= 63 && r <= 74) && !(r >= 50 && r <= 70 && (s <= 36 || (s >= 53 && s <= 79))) && !(s >= 82 && s <= 94 && r >= 93 && r <= 101)) sus(["cicekAgaci", "agac", "agacBuyuk", "cam", "agacKucuk", "husSari", "agac"][Math.floor(rnd() * 7)], s, r);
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
  "Dönme dolaptan bütün şehir görünüyor 🎡", "Fırının simitleri sıcacık 🥯", "Sahilde güneşlenmeye gidiyorum 🏖️",
  "Müzeye yeni tablolar gelmiş 🖼️", "Pazarda domatesler çok taze 🍅", "Trenle sahile gitmek çok kolay 🚆", "Çocuklar oyun parkına bayılıyor 🛝",
  "Akşam maç var, sahaya gelin ⚽", "Otobüs durağından her yere gidiliyor 🚌", "Akşam deniz fenerine çıkın, manzara efsane 🌅", "Seradaki çiçekler açmış 🌷",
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
    q: { doku: ["kum0", "kum0", "kum1", "kum0", "kum2"] }, i: { doku: "iskele" }, r: { doku: "ray", engel: true },
    d: { doku: (s, r) => (plan[r][s - 1] === "q" ? "denizKiyi" : (s * 3 + r * 5) % 11 ? "deniz0" : "deniz1"), engel: true },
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
  trafik: { yatay: YATAY, dikey: DIKEY, sinir: KARA, ray: 134 },
  npc: { adet: 36, alanlar: ["k", "p"], laflar: NPC_LAFLARI },
};

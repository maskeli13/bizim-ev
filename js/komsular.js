// ============================================================
//  KOMŞULAR 🏘️ — Şehirdeki bazı insanların adı ve huyu var.
//  Onlarla sohbet et, arkadaş ol. Bazen senden bir şey isterler
//  (çiçek, çikolata, balık...): getirirsen para ve dostluk kazanırsın.
//  Dostluk her oyuncunun kendisine ait (Durum.kayit.dostluk).
// ============================================================
import { Durum, paraEkle, ihtiyacEkle, durumKaydet, partnerAd } from "./durum.js";
import { OrtakDurum, ortakKaydet } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { gorevIlerle } from "./gorevler.js";

export const KOMSULAR = [
  { ad: "Ayşe teyze", laflar: ["Evladım, çok tatlı bir çiftsiniz 🥹", "Bahçenizdeki domatesler ne güzel olmuş!", "Benim zamanımda mektup yazardık 💌"] },
  { ad: "Mehmet amca", laflar: ["Gölde dün kocaman bir yayın balığı gördüm! 🐡", "Hava soğudu, sıkı giyinin 🧣", "Gençler, maç ne oldu?"] },
  { ad: "Zeynep", laflar: ["Kafenin yeni baristası çok iyiymiş ☕", "AVM'de indirim varmış 🛍️", "Sinemada romantik film oynuyor 🎬"] },
  { ad: "Can", laflar: ["Köpeğinizi gezdirirken gördüm, çok şirin 🐶", "Bisikletimi kaybettim, gören oldu mu? 🚲", "Akşam basket oynayalım mı? 🏀"] },
  { ad: "Elif", laflar: ["Çiçekçide lavantalar gelmiş 💜", "Mektup yazmak çok romantik değil mi?", "Kar yağınca şehir çok güzel oluyor ❄️"] },
  { ad: "Kemal usta", laflar: ["Arabanız iyi gidiyor mu? 🚗", "Galeride yeni sarı araba var 😎", "Ev almak büyük iş, hayırlı olsun 🏡"] },
  { ad: "Defne", laflar: ["Altın balığı tutan olmuş, şanslıymış ✨", "Bebek bezi markette indirimde 🧷", "Dans etmeyi çok seviyorum 💃"] },
  { ad: "Bora", laflar: ["Dişçide çalışmak zor mu? 🦷", "Kasiyerlik yaptım, para üstü kafa karıştırıyor 😅", "Bugün çok yorgunum 😴"] },
];

// İstenebilecek şeyler: nereden düşülecek, ödül
const ISTEKLER = [
  { id: "cicek", ad: "bir çiçek buketi 💐", var: () => Durum.kayit.canta?.cicek > 0, al: () => Durum.kayit.canta.cicek--, odul: 90, ipucu: "Marketten alabilirsin" },
  { id: "cikolata", ad: "bir çikolata 🍫", var: () => Durum.kayit.canta?.cikolata > 0, al: () => Durum.kayit.canta.cikolata--, odul: 60, ipucu: "Marketten alabilirsin" },
  { id: "yiyecek", ad: "bir öğün yemek 🥕", var: () => OrtakDurum.veri.esyalar.yiyecek > 0, al: () => { OrtakDurum.veri.esyalar.yiyecek--; ortakKaydet(); }, odul: 70, ipucu: "Buzdolabınızdan (marketten ya da bahçeden)" },
];

const SEVIYELER = [[15, "Can dostu 💖"], [7, "Arkadaş 😊"], [2, "Tanıdık 🙂"], [0, "Yabancı"]];
const seviye = (n) => SEVIYELER.find(([s]) => n >= s)[1];
const dostluk = () => (Durum.kayit.dostluk ||= {});
const bugun = () => { const t = new Date(); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };

function tohum(metin) {
  let h = 2166136261;
  for (const c of metin) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296;
}

// Bugün bu komşunun bir isteği var mı? (günde bir, aynı gün ikinizde aynı)
function bugunkuIstek(komsu) {
  const r = tohum(bugun() + komsu.ad);
  if (r > 0.55) return null;
  const istek = ISTEKLER[Math.floor(tohum(komsu.ad + bugun() + "x") * ISTEKLER.length)];
  const yapilan = Durum.kayit.yapilanIstekler || {};
  return yapilan[komsu.ad] === bugun() ? null : istek;
}

export function komsuAta(sahne, npc, i) {
  if (sahne.def.ad !== "sehir" || !KOMSULAR[i]) return;
  npc.komsu = KOMSULAR[i];
  npc.laflar = npc.komsu.laflar;
}

export function komsuDokunuldu(sahne, npc, konus) {
  const k = npc.komsu;
  const n = dostluk()[k.ad] || 0;
  const istek = bugunkuIstek(k);
  konus(`${k.ad}: ${istek ? `${istek.ad.replace(/^bir /, "Bana bir ")} getirebilir misin? 🙏` : Phaser.Utils.Array.GetRandom(k.laflar)}`);
  const secenekler = [{
    yazi: "Sohbet et 💬",
    fn: () => {
      const d = dostluk();
      const sonSohbet = (Durum.kayit.sonSohbet ||= {});
      if (sonSohbet[k.ad] !== bugun()) { d[k.ad] = (d[k.ad] || 0) + 1; sonSohbet[k.ad] = bugun(); gorevIlerle("sohbet"); }
      ihtiyacEkle({ mutluluk: 4 });
      durumKaydet();
      efekt("bildirim");
      konus(`${k.ad}: ${Phaser.Utils.Array.GetRandom([...k.laflar, `${partnerAd()} nasıl? Selam söyle 👋`])}`);
      UI.bildirim(`${k.ad} ile sohbet ettin · ${seviye(d[k.ad])}`);
    },
  }];
  if (istek) secenekler.unshift({
    yazi: `${istek.ad.replace(/^bir /, "").replace(/^./, (h) => h.toLocaleUpperCase("tr"))} ver (+${istek.odul} ₺)`,
    fn: () => {
      if (!istek.var()) { efekt("hata"); return UI.bildirim(`Yanında yok 🤔 ${istek.ipucu}`); }
      istek.al();
      paraEkle(istek.odul);
      const d = dostluk();
      d[k.ad] = (d[k.ad] || 0) + 3;
      (Durum.kayit.yapilanIstekler ||= {})[k.ad] = bugun();
      ihtiyacEkle({ mutluluk: 8 });
      durumKaydet();
      Ag.kayitGonder(Durum.kayit);
      efekt("para");
      sahne.ben.ikonGoster("kalp");
      konus(`${k.ad}: Çok teşekkür ederim! 🥰`);
      UI.bildirim(`${k.ad} çok sevindi! +${istek.odul} ₺ · ${seviye(d[k.ad])}`);
    },
  });
  UI.menuAc(`${k.ad} · ${seviye(n)}`, secenekler);
}

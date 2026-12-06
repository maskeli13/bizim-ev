// ============================================================
//  OYUNU SIFIRLA 🧹 — Denemeler bitince (ya da hediye etmeden
//  önce) her şeyi ilk günkü haline döndürür: para, bebek,
//  evcil hayvanlar, evler, araba, mobilyalar, bahçe, mektuplar,
//  anı defteri, fotoğraf, görevler, kariyer...
//  Firebase bağlıysa ortak kayıt internette de sıfırlanır.
//  Ayarlar → "Oyunu sıfırla" (iki kez onay ister).
// ============================================================
import { Durum, depo, yeniKayit } from "./durum.js";
import { yeniOrtak } from "./ortakDurum.js";
import { Ag } from "./ag.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";

export function oyunuSifirla() {
  efekt("hata");
  UI.menuAc("🧹 Oyunu sıfırla? Para, bebek, evcil hayvanlar, evler, araba, mobilyalar, bahçe, mektuplar, anılar, fotoğraf… hepsi silinir. Geri alınamaz!", [{
    yazi: "Evet, sıfırla",
    fn: () => UI.menuAc("Son kez soruyorum: gerçekten her şey silinsin mi? 🥺", [{ yazi: "Evet, her şeyi sil 🧹", fn: sifirla }]),
  }]);
}

function sifirla() {
  const zaman = Date.now();
  Durum.sifirlaniyor = true;
  // İnternetteki kayıtlar (Firebase kuruluysa). Ortak durum "daha yeni" olsun ki sevgilinin cihazı da eski veriyi bıraksın.
  if (!Ag.yerel) {
    Ag.ortakGonder({ ...yeniOrtak(), zaman });
    Ag.fotoGonder(null);
    Ag.sinemaGonder(null);
    for (const id of ["oyuncu1", "oyuncu2"]) if (id === Durum.benimId) Ag.kayitGonder({ ...yeniKayit(id), zaman });
  }
  // Bu cihazdaki kayıtlar (karakter seçimi ve ses ayarı kalır)
  for (const k of ["kayit_oyuncu1", "kayit_oyuncu2", "ortak", "foto", "hediyeAcildi", "rehberGoruldu"]) depo.sil(k);
  depo.yaz("ortak", JSON.stringify({ ...yeniOrtak(), zaman }));
  UI.bildirim("Oyun sıfırlandı 🧹 Yeniden açılıyor…");
  setTimeout(() => location.reload(), 900);
}

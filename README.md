# 💕 Bizim Ev — iki kişilik pixel art yaşam oyunu

İkiniz için yapılmış, Sims tarzı küçük bir ev oyunu. iPad'de Safari'den açılıyor, "Ana Ekrana Ekle" ile uygulama gibi tam ekran çalışıyor. İkiniz farklı yerlerden aynı evde, aynı anda oynuyorsunuz.

**Şu an oyunda olanlar (1. aşama)**
- 16x32 piksellik detaylı karakterler, evdeki **gardıroptan** saç, ten, kıyafet ve aksesuar değiştirme
- Büyük ev (mutfak, yatak odası, oturma odası) ve kapıdan çıkınca **şehir**: park, çeşme, yollar, satılık evler, NPC'ler
- Girilebilen binalar: **AVM** (kıyafet, mobilya ve evcil hayvan dükkanları yakında), **Sinema** (koltuklara oturabilirsiniz), **Dişçi**
- Kontroller: dokununca oraya yürür. Basılı tutup sürüklersen parmağının altında **joystick** çıkar. Bilgisayarda ok tuşları veya WASD
- Eşyaları kullanma: atıştır, yemek pişir, kahve yap, masada yemek ye, uyu, TV izle, dans et, kitap oku, çiçek sula
- 4 ihtiyaç barı (açlık, enerji, mutluluk, sevgi) ve para. **Oyun kapalıyken hiçbir şey azalmaz**, kaldığın yerden devam edersin
- Sevgiline dokun: **Sarıl**, **Öpücük**, **El salla**. Aynı eşyayı birlikte kullanınca ekstra sevgi
- ⚙️ menüsü: müzik ve efekt sesi ayarı, tam ekran, karakter değiştirme
- Tüm müzik ve ses efektleri kodla üretiliyor (dosya yok, lisans yok)
- Online senkron (Firebase). Firebase ayarlanmadıysa "yerel mod": evde sevgilini bilgisayar oynatır

**2. aşama (devam ediyor):**
- **Dişçi asistanlığı:** Dişçideki resepsiyona dokun, işe başvur. Sonra koltuğa dokun, mesai başlasın. Üç çeşit hasta geliyor: diş çekme (iğne → kerpetenle sallayarak çek → pamuk), tel takma (braket → tel → lastik rengi) ve temizlik (fırçayla ov → su). Hızlı ve hatasız bitirirsen 3 yıldız ve daha çok para kazanırsın. Her hasta enerji harcatır.

**Sıradaki aşamalar:** 2) para kazanma, meslekler ve mini oyunlar (ilk olarak dişçi), AVM'de alışveriş · 3) sinemada YouTube linkiyle birlikte film izleme · 4) ev ve araba satın alma, evcil hayvan, bebek

**Maliyet:** Phaser (oyun motoru) ve Firebase'in ücretsiz planı yetiyor. Karakterler, ağaçlar, çimen, gölet ve evler [LimeZu](https://limezu.itch.io) paketlerinden (Modern Farm + Character Generator); geri kalan eşyalar şimdilik kodla çiziliyor.

**Lisans notu:** LimeZu paketleri oyunda kullanılabilir ama paketin kendisi başkasına dağıtılamaz. Bu yüzden depoda paketin tamamı değil, sadece oyunda kullanılan kesilmiş parçalar var (`varliklar/`). Kredi: LimeZu.

---

## 📁 Dosyalar ne işe yarıyor?

| Dosya | Ne var içinde |
|---|---|
| `js/ayarlar.js` | **İlk buraya bak.** İsimler, başlangıç görünümleri, oda kodu, Firebase bilgileri, hızlar |
| `js/haritalar/ev.js` | Evin planı ve eşyaları (ne nerede, ne işe yarıyor) |
| `js/haritalar/sehir.js` | Şehir: yollar, binalar, ağaçlar, NPC lafları |
| `js/haritalar/binalar.js` | AVM, sinema ve dişçinin içi |
| `js/grafik/sayfaKarakter.js` | LimeZu karakter sayfaları: animasyon kareleri, gardırop renk boyama, NPC'ler |
| `js/grafik/limezu.js` | `varliklar/limezu/` görsellerini yükler, kodla çizilenlerin yerine koyar |
| `varliklar/karakterler/` | Tarık (`oyuncu1.png`) ve Ela (`oyuncu2.png`) karakter sayfaları |
| `varliklar/limezu/` | Paketten kesilmiş ağaç, çimen, gölet, ev görselleri |
| `araclar/limezu_kes.py` | Bu parçaları paketten kesen Python betiği (bilgisayarda çalışır) |
| `js/grafik/evCiz.js`, `sehirCiz.js`, `binaIciCiz.js` | Mobilya, bina, ağaç vb. tüm çizimler |
| `js/grafik/yazi.js` | Tabelalardaki minik piksel yazı tipi |
| `js/motor/haritaSahnesi.js` | Oyunun kalbi: dokunma, eylemler, kapılar, NPC'ler, senkron |
| `js/motor/karakter.js` | Yürüme, animasyon, kafa üstü ikonlar |
| `js/motor/dokunmatik.js` | Dokunma ve joystick |
| `js/ses.js` | Ses efektleri ve müzikler |
| `js/meslekler.js` | Meslek listesi (yeni iş eklemek için) |
| `js/oyunlar/disciOyunu.js` | Dişçi mini oyunu |
| `js/durum.js` | Kayıt sistemi (ihtiyaçlar, para, görünüm) |
| `js/ag.js` | Firebase bağlantısı |
| `js/arayuz.js`, `css/stil.css` | Üst bar, ayarlar, gardırop, bildirimler |
| `kutuphane/` | Phaser 3.90 ve Firebase (dokunma, hazır kütüphaneler) |

---|---|
| `js/ayarlar.js` | **İlk buraya bak.** İsimler, saç/kıyafet renkleri, oda kodu, Firebase bilgileri, hızlar |
| `js/pikselSanat.js` | Tüm çizimler. Karakterler harf haritası ile, eşyalar dikdörtgenlerle çiziliyor |
| `js/ev.js` | Odanın planı, eşyaların yeri ve her eşyanın ne işe yaradığı |
| `js/oyun.js` | Ana oyun: dokunma, ihtiyaçlar, sarılma, senkron, yerel mod yapay zekası |
| `js/karakter.js` | Yürüme, animasyon, kafa üstü ikonlar |
| `js/yolBul.js` | Eşyalara çarpmadan yol bulma |
| `js/senkron.js` | Firebase bağlantısı |
| `js/arayuz.js` | Barlar, bildirimler, menüler |
| `css/stil.css` | Ekrandaki HTML parçalarının görünümü |
| `kutuphane/` | Phaser 3.90 ve Firebase (dokunma, hazır kütüphaneler) |
| `sw.js`, `manifest.webmanifest`, `ikonlar/` | Uygulama gibi açılması için (PWA) |

---

## 🚀 Adım adım: nereden başlıyoruz?

### Adım 1 — Oyunu kişiselleştir (5 dk)
`js/ayarlar.js` dosyasını aç:
- `oyuncu2.ad` yerine onun adını yaz.
- Saç ve kıyafet renklerini ikinize benzet. Renk kodu bulmak için Google'da "color picker" ara.
- `odaKodu` alanına tahmin edilmesi zor bir şey yaz. Bu, odanızın şifresi gibi.

### Adım 2 — Firebase kur (online oynamak için, ~10 dk, ücretsiz)
1. https://console.firebase.google.com adresine Google hesabınla gir.
2. **Proje oluştur** → ad olarak `bizim-ev` yaz → Google Analytics'i **kapat** → Oluştur.
3. Sol menüde **Build (Oluştur) → Realtime Database** → **Veritabanı oluştur**.
   - Konum: **Belçika (europe-west1)** seç (Türkiye'ye yakın, hızlı).
   - **Kilitli modda başlat** seç → Etkinleştir.
4. Açılan sayfada **Rules (Kurallar)** sekmesine geç, içindekini sil, bunu yapıştır, **Yayınla**:
   ```json
   {
     "rules": {
       "odalar": {
         "$oda": {
           ".read": true,
           ".write": true
         }
       }
     }
   }
   ```
   Bu kural sadece oda kodunu bilen kişinin odaya girmesine izin verir, odaların listesini kimse göremez.
5. Sol üstteki ⚙️ → **Proje ayarları** → aşağıda **Uygulamalarınız** → web simgesi **`</>`** → takma ad `bizim-ev` → **Uygulamayı kaydet**.
6. Ekranda `firebaseConfig = { apiKey: "...", ... }` diye bir blok çıkacak. İçindeki değerleri `js/ayarlar.js` içindeki `firebase:` kısmına tek tek kopyala.
   - **`databaseURL` mutlaka dolu olmalı.** Blokta yoksa Realtime Database sayfasının üstündeki adresi kopyala (`https://bizim-ev-xxxx-default-rtdb.europe-west1.firebasedatabase.app` gibi).

> Not: `apiKey` gizli bir şifre değildir, web sitelerinde herkese açık durması normaldir. Asıl koruma oda kodu ve kurallar.

### Adım 3 — İnternete koy (ücretsiz)
Oyunun iPad'de açılması için bir adresi olmalı. En kolayı **GitHub + Netlify**:
1. https://github.com'da hesap aç.
2. Bu klasördeki dosyaları bir GitHub deposuna (repository) koy. **İstersen bunu ben yaparım**: GitHub hesabını Claude'a bağla, depoyu açıp kodu yükleyeyim.
3. https://app.netlify.com'a **GitHub ile giriş yap** → **Add new project → Import an existing project → GitHub** → depoyu seç → ayarlara dokunmadan **Deploy**.
4. Netlify sana `https://xxxx.netlify.app` gibi bir adres verir. Site ayarlarından adı `bizim-ev-...` diye değiştirebilirsin.

Bundan sonra GitHub'da bir dosyayı her değiştirdiğinde Netlify oyunu yarım dakika içinde kendiliğinden günceller.

### Adım 4 — iPad'e uygulama olarak kur
1. iPad'de **Safari** ile oyunun adresini aç.
2. Paylaş düğmesi (kutudan çıkan ok) → **Ana Ekrana Ekle** → Ekle.
3. Ana ekrandaki kalp ikonundan aç → **Kim oynuyor?** ekranında kendi karakterini seç. Seçim hatırlanır.
4. Sevgilin de aynı adımları yapıp **kendi** karakterini seçer. İkiniz de açınca üstte "… burada 💕" yazar.

Karakter seçimini değiştirmek için üstteki ⚙️'ye iki kez dokun.

---

## 🛠️ iPad'den nasıl geliştiririm? (Mac/PC olmadan)
- **github.dev**: GitHub'da deponun adresindeki `github.com` kısmını `github.dev` yap. Tarayıcıda VS Code açılır; dosyayı düzenle, soldaki kaynak kontrolü simgesinden **Commit & Push** yap. Netlify otomatik günceller.
- Oyunu her güncellediğinde `sw.js` içindeki `SURUM`'u bir artır (`bizim-ev-v2` gibi), yoksa iPad eski sürümü gösterebilir.
- Bir şey bozulursa bana yaz, beraber düzeltiriz.

### Bilgisayarda (varsa) denemek
Klasörde bir terminal aç: `python3 -m http.server 8000` → tarayıcıda `http://localhost:8000`.
İki sekme açıp birinde `?oyuncu=oyuncu1`, diğerinde `?oyuncu=oyuncu2` ile ikisini birden deneyebilirsin.

---

## 💡 İlk değişiklik denemeleri (kolaydan zora)
1. **Renk değiştir:** `ayarlar.js` içinde tişört rengini değiştir.
2. **Yeni eylem:** `ev.js` içinde çiçeğin `etki` değerini `{ mutluluk: 10 }` yerine `{ mutluluk: 10, sevgi: 5 }` yap.
3. **Eşyayı taşı:** `ev.js` içinde radyonun `x`, `engel` ve `yerler` değerlerini değiştir.
4. **Saç modeli çiz:** `pikselSanat.js` içinde `UST_GOVDE` haritasındaki `H` harflerini oynat.
5. **Yeni eşya ekle:** `pikselSanat.js`'e bir çizim, `ev.js`'teki `ESYALAR`'a bir kayıt ekle.

## 🎁 14 Şubat'a kadar eklenebilecek fikirler
- **Gizli mektup kutusu:** 14 Şubat'ta açılınca senin yazdığın mektubu gösteren posta kutusu
- Çerçevede gerçek bir fotoğrafınız
- Gündüz / gece (pencere rengi saate göre değişsin)
- Ses efektleri ve arka plan müziği
- Kıyafet dolabı, yeni odalar (bahçe, balkon)
- Hazır pixel art paketleri: [Kenney](https://kenney.nl/assets) (CC0, serbest), [LimeZu Modern Interiors](https://limezu.itch.io/moderninteriors) (ücretsiz sürümün lisansını oku)

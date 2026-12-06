# LimeZu paketlerinden oyunda kullanılan parçaları kesip varliklar/limezu/ içine yazar.
# Kullanım: python3 araclar/limezu_kes.py <Modern_Farm klasörü> <çıktı klasörü>
# Paketin kendisi depoya konmaz (lisans: dağıtılamaz), sadece kesilmiş parçalar oyunla gelir.
import sys, os, colorsys
from PIL import Image

FARM, CIKTI = sys.argv[1], sys.argv[2]
os.makedirs(CIKTI, exist_ok=True)
def ac(ad): return Image.open(os.path.join(FARM, "16x16", ad)).convert("RGBA")
agaclar, zemin, esya = ac("6_Trees_16x16.png"), ac("1_Terrains_16x16.png"), ac("3_Props_and_Buildings_16x16.png")

def kes(kaynak, x, y, w, h): return kaynak.crop((x, y, x + w, y + h))
def kaydet(ad, im): im.save(os.path.join(CIKTI, ad + ".png"))
def ortala(im, w, h):  # şeffaf kenar ekleyip genişliği/yüksekliği 16'nın katına getirir (alttan hizalı)
    yeni = Image.new("RGBA", (w, h)); yeni.alpha_composite(im, ((w - im.width) // 2, h - im.height)); return yeni
def renkKaydir(im, kosul, derece, doyma=1.0, acma=0.0):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if kosul(h * 360, s, l):
                r2, g2, b2 = colorsys.hls_to_rgb((h + derece / 360) % 1, min(0.95, l + acma), min(1, s * doyma))
                px[x, y] = (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)
    return im

# --- Ağaçlar ---
for ad, kutu in {
    "agac": (65, 54, 61, 74), "agacBuyuk": (129, 36, 79, 92), "agacKucuk": (3, 65, 54, 63),
    "cicekAgaci": (642, 369, 43, 63), "cam": (408, 40, 50, 72), "husSari": (642, 241, 43, 63),
    "agacTuruncu": (65, 358, 61, 74),
}.items(): kaydet(ad, kes(agaclar, *kutu))
# Pembe çiçekli ağaç: şeftali renkli huş ağacını pembeye boya
kaydet("cicekAgaci", renkKaydir(kes(agaclar, 642, 369, 43, 63), lambda h, s, l: 10 < h < 55 and s > 0.25, -50, 0.9, 0.1))

# --- Zemin: çimen ve gölet ---
cim = kes(zemin, 20 * 16, 2 * 16, 16, 16)
kaydet("cim0", cim)
for ad, kutu, yer in [("cim1", (484, 54, 9, 8), (3, 6)), ("cim2", (434, 49, 12, 12), (2, 2)), ("cim3", (452, 38, 8, 6), (5, 6)),
                      ("cim4", (500, 54, 9, 8), (5, 4)), ("cim5", (466, 49, 12, 12), (2, 3)), ("cim6", (450, 49, 12, 12), (2, 2))]:
    k = cim.copy(); k.alpha_composite(kes(esya, *kutu), yer); kaydet(ad, k)
for i, ad in enumerate(["su_ust_sol", "su_ust", "su_ust_sag", "su_sol", "su_orta", "su_sag", "su_alt_sol", "su_alt", "su_alt_sag"]):
    t = cim.copy(); t.alpha_composite(kes(zemin, (16 + i % 3) * 16, (i // 3) * 16, 16, 16)); kaydet(ad, t)

# --- Evler (genişlik 16'nın katı; kapının sütunu haritada ayrıca yazılı) ---
ev1, ev2, ev3 = kes(esya, 2, 572, 124, 148), kes(esya, 129, 585, 158, 135), kes(esya, 292, 560, 120, 160)
kaydet("binaEv", ortala(ev2, 160, 144))
kirmiziCati = lambda h, s, l: (h < 22 or h > 345) and s > 0.35
kaydet("binaKucukEv1", ortala(ev1, 128, 160))
kaydet("binaKucukEv2", ortala(renkKaydir(ev1, kirmiziCati, 200, 0.8), 128, 160))
kaydet("binaKucukEv3", ortala(ev3, 128, 160))
kaydet("binaKucukEv4", ortala(renkKaydir(ev1, kirmiziCati, 110, 0.7), 128, 160))

# --- Küçük süsler ---
for ad, kutu in {
    "kaya1": (2, 425, 28, 21), "kaya2": (34, 425, 28, 21), "kutukYigini": (38, 327, 22, 25),
    "kuyu": (386, 134, 28, 58), "cimTutam1": (453, 16, 9, 14), "cimTutam2": (481, 17, 14, 14),
    "cimObegi": (400, 16, 48, 32),
}.items(): kaydet(ad, kes(esya, *kutu))
print("tamam:", len(os.listdir(CIKTI)), "dosya")

# --- Evcil hayvanlar: her biri 4 satır (boşta, yürüme, uyku, oturma/havlama) ---
#  kedi kareleri 32x32, köpek kareleri 48x32; yön sırası: sağ, arka, sol, ön (6'şar kare)
EVCIL = os.path.join(os.path.dirname(CIKTI.rstrip("/")), "evcil")
os.makedirs(EVCIL, exist_ok=True)
hayvanlar = {
    "kedi_angel": ("Cats/Cat_Angel.png", 32, [2, 4, 8, 10]),
    "kedi_hugo": ("Cats/Cat_Hugo.png", 32, [2, 4, 8, 10]),
    "kedi_rengy": ("Cats/Cat_Rengy.png", 32, [2, 4, 8, 10]),
    "kedi_summer": ("Cats/Cat_Summer.png", 32, [2, 4, 8, 10]),
    "kopek_kurt": ("Dogs/Dog_German_Shepherd_Brown_16x16.png", 48, [2, 4, 12, 10]),
    "kopek_labrador": ("Dogs/Dog_Labrador_Brown_16x16.png", 48, [2, 4, 12, 10]),
    "kopek_beyaz": ("Dogs/Dog_Labrador_White_16x16.png", 48, [2, 4, 12, 10]),
}
for ad, (dosya, w, satirlar) in hayvanlar.items():
    kaynak = Image.open(os.path.join(FARM, "16x16", "Animals_16x16", dosya)).convert("RGBA")
    yeni = Image.new("RGBA", (24 * w, 4 * 32))
    for i, r in enumerate(satirlar): yeni.alpha_composite(kaynak.crop((0, r * 32, 24 * w, r * 32 + 32)), (0, i * 32))
    yeni.save(os.path.join(EVCIL, ad + ".png"))

# --- Bahçe bitkileri: büyüme aşamaları (7 kare, 16 genişlik; numara satırı ve altı atılır) ---
EKIN = {"cilek": "Strawberry", "havuc": "Carrot", "domates": "Tomato", "misir": "Corn", "balkabagi": "Pumpkin", "karpuz": "Watermelon"}
for ad, dosya in EKIN.items():
    k = Image.open(os.path.join(FARM, "16x16", "Crops_Growth_16x16", f"{dosya}_Growth_Stages_16x16.png")).convert("RGBA")
    h = 16 if k.height <= 32 else 32  # uzun bitkilerde: 32 bitki + 16 numara + 16 boş
    k.crop((0, 0, k.width, h)).save(os.path.join(CIKTI, f"ekin_{ad}.png"))
# Bahçe toprağı: sürülmüş tarla otomatik karosundan 5x2'lik parça + ıslak toprak karosu
oto = zemin.crop((0, 128, 48, 176))
tarla = Image.new("RGBA", (80, 32))
for i in range(5):
    for j in range(2):
        tx = 0 if i == 0 else 32 if i == 4 else 16
        tarla.alpha_composite(oto.crop((tx, j * 32, tx + 16, j * 32 + 16)), (i * 16, j * 16))
tarla.save(os.path.join(CIKTI, "bahceTarla.png"))
zemin.crop((16, 208, 32, 224)).save(os.path.join(CIKTI, "islakToprak.png"))

# --- Pazar tezgahları (market içi) ---
tezgah = kes(esya, 192, 240, 48, 64)
kaydet("tezgahTuruncu", tezgah)
for ad, y in [("tezgahYesil", 304), ("tezgahMavi", 337), ("tezgahPembe", 369)]:
    t = tezgah.copy()
    tente = kes(esya, 192, y, 48, 33)
    t.paste((0, 0, 0, 0), (0, 0, 48, 33)); t.alpha_composite(tente, (0, 0))
    kaydet(ad, t)
kaydet("kasaTezgahi", kes(esya, 192, 402, 48, 63))
kaydet("kara_tahta", kes(esya, 256, 440, 15, 25))

# --- Ürün ikonları (tezgahların üstüne dizilir) ---
IKON = os.path.join(FARM, "Icons", "Icons_16x16", "Icons_16x16_Singles")
for ad, dosya in {
    "ikon_elma": "Icons_16x16_Crops_Apple.png", "ikon_domates": "Icons_16x16_Crops_Tomato.png",
    "ikon_karpuz": "Icons_16x16_Crops_Watermelon.png", "ikon_balkabagi": "Icons_16x16_Crops_Pumpkin.png",
    "ikon_cilek": "Icons_16x16_Crops_Strawberry.png", "ikon_marul": "Icons_16x16_Crops_Lettuce.png",
    "ikon_portakal": "Icons_16x16_Crops_Orange.png", "ikon_havuc": "Icons_16x16_Crops_ Carrot.png",
    "ikon_ekmek": "Icons_16x16_Food_Baguette.png", "ikon_peynir": "Icons_16x16_Food_Cheese.png",
    "ikon_kruvasan": "Icons_16x16_Food_Croissant.png", "ikon_kahve": "Icons_16x16_Food_Coffee.png",
    "ikon_yumurta": "Icons_16x16_Food_Egg.png", "ikon_uzum": "Icons_16x16_Crops_Grapes.png",
}.items():
    kaydet(ad, Image.open(os.path.join(IKON, dosya)).convert("RGBA"))

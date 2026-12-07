"""LimeZu Modern Interiors (Free) 16x16 sayfasından oyunda kullanılan
parçaları keser. Kaynak zip dağıtılamaz; sadece kesilen parçalar
private depoda durur. Kullanım:
  python3 araclar/interiors_kes.py <Interiors_free_16x16.png> <Room_Builder_free_16x16.png> varliklar/interiors/
"""
import sys, os
from PIL import Image

SAYFA, ODA, CIKTI = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(CIKTI, exist_ok=True)
im = Image.open(SAYFA).convert("RGBA")
oda = Image.open(ODA).convert("RGBA")

def kirp(kutu, kaynak=im):
    p = kaynak.crop(kutu)
    b = p.getbbox()
    return p.crop(b) if b else p

def kaydet(ad, p):
    p.save(os.path.join(CIKTI, ad + ".png"))

# --- Eşyalar: ad -> piksel kutusu (sol, üst, sağ, alt); boşluklar kırpılır ---
ESYALAR = {
    # oturma
    "kanepeKirmizi": (128, 288, 160, 314), "koltukKirmizi": (160, 288, 176, 314),
    "kanepeGri": (16, 1152, 64, 1186), "kanepeBeyaz": (64, 1152, 112, 1186), "kanepeHasir": (112, 1152, 160, 1186),
    "koltukGri": (48, 1184, 64, 1203), "koltukBeyaz": (96, 1184, 112, 1203),
    "sandalye1": (98, 342, 111, 367), "sandalye2": (113, 342, 126, 367), "tabure": (97, 209, 111, 223),
    # masalar
    "masaSehpa": (117, 216, 155, 237), "masaBuyuk": (13, 161, 51, 198), "masaAcik": (93, 161, 131, 198),
    "masaMor": (81, 737, 111, 768), "masaMorBuyuk": (117, 730, 155, 767), "sehpaMor": (33, 712, 63, 730),
    # dolaplar
    "dolap1": (114, 772, 141, 811), "dolap2": (179, 777, 206, 809), "dolap3": (146, 784, 173, 811),
    "dolapBuyuk": (144, 820, 176, 859), "dolapMor": (3, 727, 29, 764), "kitaplikBeyaz": (32, 296, 96, 328),
    "rafKucuk": (102, 297, 123, 328), "cekmece": (16, 253, 79, 281), "makyajMasasi": (34, 779, 62, 809),
    "komodinMor": (37, 749, 59, 767),
    # lambalar
    "lambaKirmizi": (176, 856, 191, 880), "lambaMavi": (192, 856, 207, 889), "lambaKrem": (176, 887, 191, 912),
    "lambaAbajur": (193, 904, 206, 937), "lambaMasa": (226, 827, 238, 844),
    # bitkiler, süs
    "bitkiKucuk": (2, 790, 14, 804), "saksiAgac": (167, 713, 185, 744), "saksiAgac2": (193, 722, 207, 745),
    "somine": (64, 1086, 98, 1131), "aynaBoy": (134, 1064, 154, 1096), "aynaBoy2": (102, 1080, 122, 1112),
    "kure": (193, 1057, 206, 1078), "meyveSepeti": (1, 856, 16, 873), "vazo": (1, 1068, 16, 1084),
    "tvKucuk": (48, 138, 64, 160),
    # duvar: tablolar, pencereler
    "tablo1": (6, 330, 27, 344), "tablo2": (6, 362, 27, 376), "tablo3": (6, 394, 27, 408), "tablo4": (38, 394, 59, 408),
    "tabloGunbatimi": (130, 330, 158, 343), "tabloDeniz": (130, 362, 158, 375), "tabloOrman": (165, 346, 186, 359),
    "tablo5": (2, 1130, 15, 1145), "tablo6": (18, 1130, 31, 1145), "tablo7": (34, 1130, 47, 1145),
    "tablo8": (2, 1162, 15, 1177), "tablo9": (2, 1226, 15, 1241), "dunyaHaritasi": (160, 1065, 192, 1084),
    "pencereAhsap": (115, 391, 140, 411), "pencereBeyaz": (147, 391, 172, 411), "pencereGenis": (114, 457, 142, 478),
    "pencereKucuk": (146, 457, 158, 473), "pencerePerde": (70, 391, 112, 419),
    # halılar
    "haliMavi": (212, 178, 252, 238), "haliKirmizi": (114, 244, 174, 284), "haliKucukMavi": (181, 254, 205, 272),
    "haliUzun": (212, 258, 252, 318), "haliYesil": (180, 286, 204, 304), "haliBordo": (180, 318, 204, 336),
    "haliLacivert": (211, 334, 235, 352), "haliBuz": (212, 366, 236, 384), "haliZeytin": (163, 451, 189, 479),
    "haliCimen": (3, 674, 46, 702), "haliHasir": (48, 674, 96, 702),
    # merdiven, market rafları
    "merdiven": (192, 80, 240, 136),
    "raf1": (160, 1094, 192, 1128), "raf2": (192, 1094, 224, 1128), "raf3": (224, 1094, 256, 1128),
    "raf4": (160, 1144, 192, 1180), "raf5": (192, 1144, 224, 1180), "raf6": (224, 1144, 256, 1180),
}
for ad, k in ESYALAR.items():
    kaydet(ad, kirp(k))

# --- Duvarlar (16x48): üst kenar + düz orta + süpürgelik ---
DUVARLAR = ["Somon", "Sari", "Nane", "Ahsap", "Koyu", "Kizil", "Gri", "Bej"]
for i, ad in enumerate(DUVARLAR):
    y = 80 + i * 32
    ust = oda.crop((16, y, 32, y + 16)); alt = oda.crop((16, y + 16, 32, y + 32))
    orta = ust.copy(); orta.paste(ust.crop((0, 6, 16, 16)), (0, 0)); orta.paste(ust.crop((0, 6, 16, 12)), (0, 10))
    d = Image.new("RGBA", (16, 48)); d.paste(ust, (0, 0)); d.paste(orta, (0, 16)); d.paste(alt, (0, 32))
    kaydet("duvar" + ad, d)

# --- Zeminler: 2x2 karo (32x32) -> 4 parça ---
# (üst satır, alt satır): balık sırtında tek satır tekrar edince ek yeri görünmüyor
ZEMINLER = {"Tugla": (80, 96), "SariKaro": (112, 128), "NaneKaro": (144, 160), "BalikSirti": (224, 224)}
for ad, satirlar in ZEMINLER.items():
    for j in range(4):
        x0, y0 = 176 + (j % 2) * 16, satirlar[j // 2]
        kaydet(f"zemin{ad}{j}", oda.crop((x0, y0, x0 + 16, y0 + 16)))
print("tamam", len(ESYALAR))

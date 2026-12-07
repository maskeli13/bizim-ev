"""Pahalı evlerin dış görünüşü: LimeZu Modern Farm evinden (zaten kesilmiş
binaKucukEv1.png) iki katlı evler birleştirilir, villa ve havuz aynı
paletle çizilir. Kullanım: python3 araclar/ev_birlestir.py varliklar/limezu/
"""
import sys, os, colorsys
from PIL import Image, ImageDraw

D = sys.argv[1]
ev1 = Image.open(os.path.join(D, "binaKucukEv1.png")).convert("RGBA")
KONTUR = (58, 58, 80, 255)

def kaydet(ad, im): im.save(os.path.join(D, ad + ".png"))

def tuval(w, h): return Image.new("RGBA", (w, h), (0, 0, 0, 0))

def ortala(im, W, H):
    b = im.getbbox(); im = im.crop(b)
    c = tuval(W, H); c.alpha_composite(im, ((W - im.width) // 2, H - im.height)); return c

def cati_boya(im, hue, doy=1.0, parlak=1.0, ymax=None):
    """Kırmızı kiremit piksellerini başka renge çevirir (sadece ymax'ın üstü)."""
    px = im.load()
    for y in range(im.height if ymax is None else ymax):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if (h < 0.04 or h > 0.93) and s > 0.25 and r > g + 25:
                r2, g2, b2 = colorsys.hls_to_rgb(hue, min(1, l * parlak), min(1, s * doy))
                px[x, y] = (int(r2 * 255), int(g2 * 255), int(b2 * 255), a)
    return im

# ---------- İki katlı evler: kanat + iki kule ----------
kanat = ev1.crop((0, 0, 52, 160))
kule = ev1.crop((52, 0, 128, 160))
# Kapısız kule: kapının yerine duvar ve pencere
kule2 = kule.copy()
duz = ev1.crop((66, 122, 76, 155))  # kapı solundaki düz tahta
for x in range(76 - 52 - 2, 102 - 52, 10): kule2.paste(duz, (x, 122))
pencere = ev1.crop((76, 95, 101, 113))
kule2.alpha_composite(pencere, (76 - 52 - 1, 130))
zil = None

def iki_kat(kanatli):
    w = (52 if kanatli else 0) + 70 + 76
    c = tuval(w, 160)
    x = 0
    if kanatli: c.alpha_composite(kanat, (0, 0)); x = 52
    c.alpha_composite(kule2 if kanatli else kule, (x, 0))
    c.alpha_composite(kule if kanatli else kule2, (x + 70, 0))
    return c

ik1 = ortala(iki_kat(True), 208, 160)
kaydet("binaIkiKat1", ik1)
ik2 = cati_boya(ortala(iki_kat(False), 160, 160), 0.6, 0.7, 1.0, ymax=125)
kaydet("binaIkiKat2", ik2)

# ---------- Modern villa ----------
def villa(duvar, golge, koyu, cati, cati_ust, ahsap):
    W, H = 224, 144
    c = tuval(W, H); d = ImageDraw.Draw(c)
    def kutu(x0, y0, x1, y1, ic, kenar=KONTUR): d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=kenar); d.rectangle([x0 + 1, y0 + 1, x1 - 2, y1 - 2], fill=ic)
    def cam(x0, y0, x1, y1, bolme=22):
        kutu(x0, y0, x1, y1, (94, 151, 184, 255))
        d.rectangle([x0 + 2, y0 + 2, x1 - 3, y1 - 3], fill=(142, 201, 230, 255))
        for k in range(x0 + 4, x1 - 6, 9):  # parlama çizgileri
            for t in range(0, 8):
                yy = y0 + 4 + t * 2
                if yy < y1 - 4 and k + t < x1 - 3: d.point((k + t, yy), fill=(200, 236, 247, 255)); d.point((k + t + 1, yy), fill=(200, 236, 247, 255))
        for bx in range(x0 + bolme, x1 - 4, bolme): d.rectangle([bx, y0 + 1, bx + 1, y1 - 2], fill=(70, 70, 92, 255))
        d.line([x0 + 1, y1 - 4, x1 - 2, y1 - 4], fill=(70, 70, 92, 255))
    def tahta(x0, y0, x1, y1):
        kutu(x0, y0, x1, y1, ahsap[0])
        for x in range(x0 + 4, x1 - 1, 4): d.line([x, y0 + 1, x, y1 - 2], fill=ahsap[1])
    # zemin kat
    kutu(4, 78, 220, 140, duvar)
    d.rectangle([5, 79, 218, 84], fill=golge)
    tas = ev1.crop((2, 155, 120, 160))
    for x in range(4, 220, 112): c.alpha_composite(tas.crop((0, 0, min(112, 220 - x), 5)), (x, 139))
    cam(12, 92, 66, 130)
    tahta(104, 86, 120, 139)
    cam(126, 92, 212, 130, 21)
    kapi = ev1.crop((76, 127, 100, 156))
    c.alpha_composite(kapi, (76, 111))
    # teras döşemesi (zemin katın çatısı)
    kutu(0, 70, 224, 80, cati)
    d.rectangle([1, 71, 222, 72], fill=cati_ust)
    # üst kat
    kutu(22, 32, 152, 72, duvar)
    d.rectangle([23, 33, 150, 37], fill=golge)
    cam(32, 42, 112, 66, 20)
    tahta(118, 38, 146, 71)
    # üst çatı
    kutu(14, 22, 160, 34, cati)
    d.rectangle([15, 23, 158, 24], fill=cati_ust)
    # terasta cam korkuluk
    d.rectangle([160, 58, 218, 70], fill=(170, 220, 240, 140))
    d.line([160, 58, 218, 58], fill=koyu)
    for x in range(160, 220, 14): d.rectangle([x, 58, x + 1, 70], fill=koyu)
    # terasta saksı
    for x in (168, 204):
        d.rectangle([x, 62, x + 7, 70], fill=(196, 112, 80, 255)); d.rectangle([x, 62, x + 7, 62], fill=KONTUR)
        d.ellipse([x - 3, 52, x + 10, 63], fill=(60, 150, 80, 255), outline=(40, 100, 60, 255))
    return c

kaydet("binaVilla1", villa((236, 230, 218, 255), (212, 204, 191, 255), (90, 90, 110, 255), (86, 89, 114, 255), (123, 126, 150, 255), [(193, 132, 82, 255), (150, 95, 60, 255)]))
kaydet("binaVilla2", villa((230, 210, 176, 255), (206, 184, 150, 255), (80, 60, 60, 255), (74, 58, 58, 255), (110, 88, 84, 255), [(123, 91, 58, 255), (90, 64, 42, 255)]))

# ---------- Havuz (6x3 kare) ----------
W, H = 96, 48
c = tuval(W, H); d = ImageDraw.Draw(c)
d.rectangle([0, 0, W - 1, H - 1], fill=KONTUR)
d.rectangle([1, 1, W - 2, H - 2], fill=(220, 216, 206, 255))
for x in range(1, W - 1, 8): d.line([x, 1, x, 4], fill=(196, 190, 180, 255)); d.line([x, H - 5, x, H - 2], fill=(196, 190, 180, 255))
d.rectangle([5, 5, W - 6, H - 6], fill=KONTUR)
d.rectangle([6, 6, W - 7, H - 7], fill=(79, 180, 230, 255))
d.rectangle([6, 6, W - 7, 9], fill=(47, 143, 196, 255))
for (x, y) in [(14, 16), (40, 26), (66, 15), (26, 34), (58, 34), (78, 26)]:
    d.line([x, y, x + 6, y], fill=(150, 220, 246, 255)); d.line([x + 2, y - 1, x + 4, y - 1], fill=(150, 220, 246, 255))
for y in (12, 18, 24):
    d.line([W - 16, y, W - 10, y], fill=(200, 200, 210, 255))
d.line([W - 16, 8, W - 16, 26], fill=(160, 160, 175, 255)); d.line([W - 10, 8, W - 10, 26], fill=(160, 160, 175, 255))
kaydet("havuz", c)
print("tamam")

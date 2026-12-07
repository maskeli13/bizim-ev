"""Şehirdeki dükkan binaları (market, dişçi, sinema, AVM): LimeZu Modern Farm
ve Modern Interiors parçaları + aynı paletle çizilen duvar, cam, tente.
Kullanım: python3 araclar/bina_ciz.py varliklar/
(önce limezu_kes.py ve interiors_kes.py çalışmış olmalı)
"""
import sys, os, colorsys
from PIL import Image, ImageDraw

V = sys.argv[1]
LZ, IN = os.path.join(V, "limezu"), os.path.join(V, "interiors")
ac = lambda d, ad: Image.open(os.path.join(d, ad + ".png")).convert("RGBA")
ev1 = ac(LZ, "binaKucukEv1")
KONTUR = (58, 58, 80, 255)
TAS = ev1.crop((2, 155, 120, 160))  # taş temel şeridi
TAHTA_KAPI = ev1.crop((76, 127, 100, 156))

def tuval(w, h): return Image.new("RGBA", (w, h), (0, 0, 0, 0))

def renk_kaydir(im, hue=None, doy=1.0, parlak=1.0):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            r2, g2, b2 = colorsys.hls_to_rgb(h if hue is None else hue, max(0, min(1, l * parlak)), min(1, s * doy))
            px[x, y] = (int(r2 * 255), int(g2 * 255), int(b2 * 255), a)
    return im

class Cizim:
    def __init__(s, w, h): s.im = tuval(w, h); s.d = ImageDraw.Draw(s.im); s.w, s.h = w, h
    def kutu(s, x0, y0, x1, y1, ic, kenar=KONTUR):
        s.d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=kenar)
        if ic: s.d.rectangle([x0 + 1, y0 + 1, x1 - 2, y1 - 2], fill=ic)
    def dikdortgen(s, x0, y0, x1, y1, c): s.d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=c)
    def doku(s, x0, y0, x1, y1, t):
        for y in range(y0, y1, t.height):
            for x in range(x0, x1, t.width):
                s.im.alpha_composite(t.crop((0, 0, min(t.width, x1 - x), min(t.height, y1 - y))), (x, y))
    def yapistir(s, p, x, y): s.im.alpha_composite(p, (int(x), int(y)))
    def temel(s, x0, x1):
        for x in range(x0, x1, 112): s.yapistir(TAS.crop((0, 0, min(112, x1 - x), 5)), x, s.h - 5)
    def cam(s, x0, y0, x1, y1, bolme=0, cerceve=(92, 74, 68, 255)):
        s.kutu(x0, y0, x1, y1, cerceve)
        s.dikdortgen(x0 + 2, y0 + 2, x1 - 2, y1 - 2, (142, 201, 230, 255))
        s.dikdortgen(x0 + 2, y0 + 2, x1 - 2, y0 + 4, (110, 170, 210, 255))
        for k in range(x0 + 4, x1 - 6, 10):
            for t in range(6):
                yy = y0 + 6 + t * 2
                if yy < y1 - 4 and k + t < x1 - 3:
                    s.d.point((k + t, yy), fill=(214, 240, 250, 255)); s.d.point((k + t + 1, yy), fill=(214, 240, 250, 255))
        if bolme:
            for bx in range(x0 + bolme, x1 - 3, bolme): s.dikdortgen(bx, y0 + 1, bx + 2, y1 - 1, cerceve)
    def cam_kapi(s, x0, y0, w=26, h=30):
        s.kutu(x0, y0, x0 + w, y0 + h, (70, 70, 92, 255))
        for k in (0, 1):
            gx = x0 + 2 + k * (w // 2 - 1)
            s.dikdortgen(gx, y0 + 2, gx + w // 2 - 3, y0 + h - 1, (150, 205, 232, 255))
            s.dikdortgen(gx + 2, y0 + 4, gx + 4, y0 + h - 6, (214, 240, 250, 255))
            s.dikdortgen(gx + w // 2 - 6, y0 + h // 2, gx + w // 2 - 5, y0 + h // 2 + 4, (200, 200, 210, 255))
        s.dikdortgen(x0 - 2, y0 + h, x0 + w + 2, y0 + h + 1, (120, 120, 140, 255))
    def duz_duvar(s, x0, y0, x1, y1, renk, golge, cizgi=6):
        s.kutu(x0, y0, x1, y1, renk)
        for y in range(y0 + cizgi, y1 - 1, cizgi): s.dikdortgen(x0 + 1, y, x1 - 1, y + 1, golge)
    def kaydet(s, ad): s.im.save(os.path.join(LZ, ad + ".png"))

# Tente: LimeZu tezgah tentesinden şerit
def tente_seridi(kaynak, renk_hue=None):
    t = ac(LZ, kaynak).crop((8, 9, 28, 31))
    return renk_kaydir(t, renk_hue) if renk_hue is not None else t

def tente(c, x0, x1, y, kaynak, hue=None):
    serit = tente_seridi(kaynak, hue)
    c.dikdortgen(x0 - 2, y - 3, x1 + 2, y, (123, 91, 58, 255)); c.dikdortgen(x0 - 2, y - 3, x1 + 2, y - 2, KONTUR)
    for x in range(x0, x1, serit.width): c.yapistir(serit.crop((0, 0, min(serit.width, x1 - x), serit.height)), x, y)

tugla = ac(IN, "zeminTugla0")
tugla_d = Image.new("RGBA", (32, 32))
for j in range(4): tugla_d.paste(ac(IN, f"zeminTugla{j}"), ((j % 2) * 16, (j // 2) * 16))

# ---------- MARKET (112x96, kapı ortada) ----------
c = Cizim(112, 96)
c.duz_duvar(2, 18, 110, 96, (242, 230, 204, 255), (226, 212, 184, 255))
c.kutu(0, 10, 112, 20, (60, 140, 70, 255)); c.dikdortgen(1, 11, 111, 13, (96, 180, 100, 255))
tente(c, 2, 110, 36, "tezgahYesil")
for x0 in (8, 70):
    c.cam(x0, 60, x0 + 34, 88)
    for i, ad in enumerate(["ikon_elma", "ikon_portakal", "ikon_karpuz"] if x0 < 50 else ["ikon_ekmek", "ikon_domates", "ikon_uzum"]):
        c.yapistir(ac(LZ, ad).resize((12, 12), Image.NEAREST), x0 + 3 + i * 10, 74)
    c.dikdortgen(x0 + 2, 85, x0 + 32, 87, (150, 110, 70, 255))
c.cam_kapi(43, 60)
c.temel(2, 110)
c.yapistir(ac(LZ, "kutukYigini").resize((14, 12), Image.NEAREST) if False else tuval(1, 1), 0, 0)
c.kaydet("binaMarket")

# ---------- DİŞÇİ (112x112, kapı ortada) ----------
c = Cizim(112, 112)
c.duz_duvar(4, 30, 108, 112, (244, 246, 250, 255), (226, 232, 240, 255), 8)
c.kutu(0, 22, 112, 32, (70, 170, 160, 255)); c.dikdortgen(1, 23, 111, 25, (120, 210, 200, 255))
pb = ac(IN, "pencereBeyaz")
for x in (14, 73): c.yapistir(pb, x, 40); c.yapistir(pb, x, 70)
c.kutu(42, 40, 70, 60, (255, 255, 255, 255)); c.dikdortgen(53, 43, 59, 57, (224, 64, 64, 255)); c.dikdortgen(46, 47, 66, 53, (224, 64, 64, 255))
c.kutu(36, 72, 76, 78, (70, 170, 160, 255))
c.cam_kapi(43, 78)
for x in (6, 92): c.yapistir(ac(IN, "saksiAgac2"), x, 85)
c.temel(4, 108)
c.kaydet("binaDisci")

# ---------- SİNEMA (144x128, kapı ortada) ----------
c = Cizim(144, 128)
c.kutu(2, 26, 142, 128, None)
koyu_tugla = renk_kaydir(tugla_d, 0.97, 0.9, 0.7)
c.doku(3, 27, 141, 127, koyu_tugla)
c.kutu(0, 16, 144, 28, (60, 40, 70, 255)); c.dikdortgen(1, 17, 143, 19, (100, 70, 110, 255))
# tabelanın arkasındaki ışıklı pano
c.kutu(14, 6, 130, 34, (176, 48, 58, 255))
for x in range(17, 128, 5): c.dikdortgen(x, 8, x + 2, 10, (255, 220, 90, 255)); c.dikdortgen(x, 30, x + 2, 32, (255, 220, 90, 255))
# ışıklı sayvan
c.kutu(10, 44, 134, 58, (176, 48, 58, 255)); c.dikdortgen(11, 45, 133, 47, (224, 90, 100, 255))
for x in range(14, 132, 6): c.dikdortgen(x, 55, x + 2, 57, (255, 220, 90, 255))
for x in range(14, 132, 6): c.dikdortgen(x + 3, 45, x + 5, 47, (255, 240, 160, 255))
# afişler
for x0, renkler in ((14, [(60, 90, 200), (255, 210, 60), (240, 240, 255)]), (106, [(200, 60, 120), (255, 160, 60), (60, 30, 60)])):
    c.kutu(x0, 66, x0 + 24, 100, (255, 214, 63, 255))
    c.dikdortgen(x0 + 2, 68, x0 + 22, 98, renkler[0] + (255,))
    c.d.ellipse([x0 + 6, 72, x0 + 18, 84], fill=renkler[1] + (255,))
    c.dikdortgen(x0 + 4, 88, x0 + 20, 90, renkler[2] + (255,)); c.dikdortgen(x0 + 6, 92, x0 + 18, 94, renkler[2] + (255,))
# gişe
c.kutu(42, 70, 58, 96, (60, 40, 70, 255)); c.cam(44, 72, 56, 86, cerceve=(60, 40, 70, 255)); c.dikdortgen(44, 88, 56, 90, (255, 214, 63, 255))
c.cam_kapi(59, 96)
c.kutu(86, 70, 102, 96, (60, 40, 70, 255)); c.cam(88, 72, 100, 86, cerceve=(60, 40, 70, 255)); c.dikdortgen(88, 88, 100, 90, (255, 214, 63, 255))
c.temel(2, 142)
c.kaydet("binaSinema")

# ---------- AVM (224x128, kapı ortada: 96..128) ----------
c = Cizim(224, 128)
c.duz_duvar(2, 22, 222, 128, (236, 232, 244, 255), (222, 216, 236, 255), 10)
c.kutu(0, 12, 224, 24, (138, 95, 208, 255)); c.dikdortgen(1, 13, 223, 15, (175, 140, 235, 255))
# cam cephe (üst kat)
c.cam(10, 32, 214, 66, 17, cerceve=(70, 70, 92, 255))
c.kutu(4, 68, 220, 74, (200, 190, 222, 255))
# vitrinler
c.cam(10, 80, 86, 120, 19, cerceve=(70, 70, 92, 255))
c.cam(138, 80, 214, 120, 19, cerceve=(70, 70, 92, 255))
for i, ad in enumerate(["kanepeKirmizi", "lambaKrem"]): c.yapistir(ac(IN, ad), 16 + i * 40, 118 - ac(IN, ad).height)
c.yapistir(ac(IN, "saksiAgac2"), 64, 118 - 23)
for i, ad in enumerate(["dolap2", "koltukBeyaz", "kure"]): im = ac(IN, ad); c.yapistir(im, 146 + i * 22, 118 - im.height)
# giriş saçağı
c.kutu(88, 74, 136, 82, (138, 95, 208, 255)); c.dikdortgen(89, 75, 135, 76, (175, 140, 235, 255))
c.cam_kapi(97, 92, 30, 31)
c.dikdortgen(90, 82, 94, 123, (200, 190, 222, 255)); c.dikdortgen(130, 82, 134, 123, (200, 190, 222, 255))
c.temel(2, 222)
c.kaydet("binaAvm")
# ---------- KAFE (96x96, kapı ortada: 34..62) ----------
c = Cizim(96, 96)
ahsap = ac(IN, "duvarAhsap").crop((0, 16, 16, 32))
c.kutu(2, 22, 94, 96, None); c.doku(3, 23, 93, 95, ahsap)
c.kutu(0, 14, 96, 24, (74, 44, 24, 255)); c.dikdortgen(1, 15, 95, 17, (120, 80, 50, 255))
c.kutu(22, 0, 74, 16, (255, 232, 192, 255)); c.dikdortgen(23, 1, 73, 2, (255, 246, 226, 255))
tente(c, 4, 92, 30, "tezgahTuruncu")
c.cam(8, 56, 32, 84, cerceve=(74, 44, 24, 255)); c.cam(64, 56, 88, 84, cerceve=(74, 44, 24, 255))
c.yapistir(ac(LZ, "ikon_kahve"), 12, 68); c.yapistir(ac(LZ, "ikon_kruvasan"), 68, 68)
c.yapistir(TAHTA_KAPI, 36, 62)
c.kutu(34, 54, 62, 60, (74, 44, 24, 255))
c.temel(2, 94)
c.kaydet("binaKafe")

import math
def ucgen(c, x0, x1, y_alt, y_ust, renk, kenar=KONTUR):
    m = (x0 + x1) / 2
    c.d.polygon([(x0, y_alt), (m, y_ust), (x1, y_alt)], fill=kenar)
    c.d.polygon([(x0 + 3, y_alt - 1), (m, y_ust + 2), (x1 - 3, y_alt - 1)], fill=renk)
def sutun(c, x, y0, y1, w=8):
    c.kutu(x - 1, y0 - 3, x + w + 1, y0 + 1, (236, 230, 214, 255))
    c.kutu(x, y0, x + w, y1, (250, 247, 238, 255)); c.dikdortgen(x + w - 3, y0 + 1, x + w - 1, y1 - 1, (214, 208, 192, 255))
    c.kutu(x - 1, y1 - 2, x + w + 1, y1 + 2, (236, 230, 214, 255))
def basamak(c, x0, x1, y, n=3):
    for i in range(n):
        c.kutu(x0 - i * 4, y + i * 3, x1 + i * 4, y + i * 3 + 4, (200, 198, 196, 255))
def isikli_cam(c, x0, y0, x1, y1, cerceve, kemer=False):
    c.kutu(x0, y0, x1, y1, cerceve)
    c.dikdortgen(x0 + 2, y0 + 2, x1 - 2, y1 - 2, (255, 214, 120, 255))
    c.dikdortgen(x0 + 2, y0 + 2, x1 - 2, y0 + 5, (255, 236, 170, 255))
    c.dikdortgen((x0 + x1) // 2 - 1, y0 + 1, (x0 + x1) // 2 + 1, y1 - 1, cerceve)
    if kemer:
        c.d.pieslice([x0, y0 - (x1 - x0) // 2, x1 - 1, y0 + (x1 - x0) // 2], 180, 360, fill=cerceve)
        c.d.pieslice([x0 + 2, y0 - (x1 - x0) // 2 + 2, x1 - 3, y0 + (x1 - x0) // 2 - 2], 180, 360, fill=(255, 226, 150, 255))
icon = lambda ad, b=12: ac(LZ, ad).resize((b, b), Image.NEAREST)

# ---------- KÜTÜPHANE (144x112, kapı ortada) ----------
c = Cizim(144, 112)
c.duz_duvar(6, 36, 138, 104, (232, 220, 196, 255), (220, 206, 180, 255), 8)
c.kutu(2, 28, 142, 38, (214, 198, 170, 255)); c.dikdortgen(3, 29, 141, 31, (236, 224, 200, 255))
ucgen(c, 0, 144, 29, 2, (196, 176, 146, 255))
# alınlıkta açık kitap
c.kutu(60, 12, 72, 22, (250, 247, 238, 255)); c.kutu(71, 12, 84, 22, (250, 247, 238, 255))
for y in (15, 18): c.dikdortgen(62, y, 70, y + 1, (150, 130, 110, 255)); c.dikdortgen(74, y, 82, y + 1, (150, 130, 110, 255))
for x in (12, 34, 102, 124): sutun(c, x, 42, 98)
for x0 in (21, 111): c.cam(x0, 50, x0 + 13, 88, cerceve=(120, 90, 60, 255))
c.cam(44, 48, 56, 70, cerceve=(120, 90, 60, 255)); c.cam(88, 48, 100, 70, cerceve=(120, 90, 60, 255))
c.kutu(58, 64, 86, 70, (120, 90, 60, 255))
c.yapistir(TAHTA_KAPI, 60, 70); c.yapistir(TAHTA_KAPI.transpose(Image.FLIP_LEFT_RIGHT), 60 + 0, 70)
c.yapistir(TAHTA_KAPI, 60, 70)
basamak(c, 40, 104, 99, 3)
c.temel(6, 138)
c.kaydet("binaKutuphane")

# ---------- FIRIN (112x96, kapı ortada) ----------
c = Cizim(112, 96)
c.kutu(2, 22, 110, 96, None); c.doku(3, 23, 109, 95, renk_kaydir(tugla_d, 0.05, 1.0, 1.05))
c.kutu(78, 0, 92, 22, (140, 70, 50, 255)); c.dikdortgen(79, 1, 91, 4, (90, 60, 50, 255))
c.kutu(0, 14, 112, 24, (90, 56, 34, 255)); c.dikdortgen(1, 15, 111, 17, (140, 96, 60, 255))
tente(c, 4, 108, 32, "tezgahTuruncu", 0.0)
for x0 in (8, 70):
    c.kutu(x0, 56, x0 + 34, 86, (90, 56, 34, 255)); c.dikdortgen(x0 + 2, 58, x0 + 32, 84, (255, 226, 160, 255))
    c.dikdortgen(x0 + 2, 74, x0 + 32, 76, (160, 110, 70, 255))
    for i, ad in enumerate(["ikon_ekmek", "ikon_kruvasan", "ikon_ekmek"]): c.yapistir(icon(ad, 10), x0 + 3 + i * 10, 63)
    for i, ad in enumerate(["ikon_kruvasan", "ikon_ekmek", "ikon_kruvasan"]): c.yapistir(icon(ad, 9), x0 + 4 + i * 10, 77)
c.kutu(40, 50, 72, 56, (90, 56, 34, 255))
c.yapistir(TAHTA_KAPI, 44, 62)
c.temel(2, 110)
c.kaydet("binaFirin")

# ---------- SPOR SALONU (160x112) ----------
c = Cizim(160, 112)
c.duz_duvar(2, 22, 158, 112, (64, 70, 92, 255), (54, 60, 80, 255), 12)
c.kutu(0, 10, 160, 24, (240, 120, 40, 255)); c.dikdortgen(1, 11, 159, 14, (255, 170, 90, 255))
c.cam(8, 32, 152, 66, 18, cerceve=(36, 40, 56, 255))
# camda ağırlık siluetleri
for x in (20, 58, 96, 132):
    c.dikdortgen(x, 52, x + 14, 54, (60, 64, 80, 255)); c.dikdortgen(x - 2, 48, x + 1, 58, (60, 64, 80, 255)); c.dikdortgen(x + 13, 48, x + 16, 58, (60, 64, 80, 255))
c.kutu(4, 68, 156, 74, (240, 120, 40, 255))
c.cam(10, 78, 62, 106, 13, cerceve=(36, 40, 56, 255)); c.cam(98, 78, 150, 106, 13, cerceve=(36, 40, 56, 255))
c.cam_kapi(67, 78, 26, 30)
c.temel(2, 158)
c.kaydet("binaSpor")

# ---------- RESTORAN (160x112) ----------
c = Cizim(160, 112)
c.duz_duvar(2, 26, 158, 112, (120, 40, 52, 255), (104, 32, 44, 255), 10)
c.kutu(0, 14, 160, 28, (40, 30, 34, 255)); c.dikdortgen(1, 15, 159, 17, (90, 70, 74, 255))
for x in range(6, 156, 8): c.dikdortgen(x, 24, x + 3, 27, (255, 214, 120, 255))
for x0 in (10, 38, 106, 134):
    isikli_cam(c, x0, 50, x0 + 18, 90, (40, 30, 34, 255), kemer=True)
for x0 in (10, 38, 106, 134):
    c.dikdortgen(x0 + 5, 82, x0 + 13, 84, (255, 255, 255, 255)); c.dikdortgen(x0 + 8, 78, x0 + 10, 82, (255, 240, 200, 255))
c.kutu(62, 60, 98, 66, (40, 30, 34, 255))
c.kutu(66, 66, 94, 106, (60, 36, 28, 255)); c.dikdortgen(68, 68, 79, 105, (110, 60, 40, 255)); c.dikdortgen(81, 68, 92, 105, (110, 60, 40, 255))
c.dikdortgen(76, 84, 78, 88, (255, 214, 120, 255)); c.dikdortgen(82, 84, 84, 88, (255, 214, 120, 255))
for x in (46, 102): c.yapistir(ac(IN, "saksiAgac2"), x, 106 - 23)
c.temel(2, 158)
c.kaydet("binaRestoran")

# ---------- MÜZE (192x128) ----------
c = Cizim(192, 128)
c.duz_duvar(8, 46, 184, 116, (238, 236, 230, 255), (226, 224, 216, 255), 10)
c.kutu(4, 36, 188, 48, (220, 216, 206, 255)); c.dikdortgen(5, 37, 187, 39, (246, 244, 238, 255))
for x in range(10, 184, 8): c.dikdortgen(x, 44, x + 4, 46, (200, 196, 186, 255))
ucgen(c, 0, 192, 37, 4, (226, 222, 212, 255))
c.d.ellipse([86, 18, 106, 34], fill=KONTUR); c.d.ellipse([88, 20, 104, 32], fill=(255, 214, 63, 255))
for x in (14, 40, 66, 118, 144, 170): sutun(c, x, 52, 108)
# afişler
for x0, ad in ((24, "tablo1"), (148, "tabloDeniz")):
    im = ac(IN, ad); c.kutu(x0, 56, x0 + 22, 92, (138, 40, 52, 255)); c.yapistir(im.crop((0, 0, min(18, im.width), min(28, im.height))), x0 + 2, 60)
c.kutu(80, 70, 112, 108, (90, 74, 62, 255)); c.dikdortgen(82, 72, 95, 107, (140, 110, 80, 255)); c.dikdortgen(97, 72, 110, 107, (140, 110, 80, 255))
basamak(c, 60, 132, 112, 3)
c.temel(8, 184)
c.kaydet("binaMuze")

# ---------- SERA (144x96) ----------
c = Cizim(144, 96)
cer = (240, 244, 240, 255)
c.d.pieslice([2, 6, 141, 74], 180, 360, fill=KONTUR); c.d.pieslice([4, 8, 139, 72], 180, 360, fill=(170, 220, 200, 200))
c.kutu(2, 38, 142, 92, (170, 220, 200, 200), KONTUR)
for x in range(10, 140, 16): c.dikdortgen(x, 10 if 30 < x < 114 else 22, x + 2, 92, cer)
for y in (38, 62): c.dikdortgen(3, y, 141, y + 2, cer)
for i, ad in enumerate(["saksiAgac", "bitkiKucuk", "saksiAgac2", "bitkiKucuk", "saksiAgac"]):
    im = ac(IN, ad); x = 10 + i * 26
    if i != 2: c.yapistir(im, x, 90 - im.height)
for i, ad in enumerate(["ekin_cilek", "ekin_domates", "ekin_havuc"]):
    im = ac(LZ, ad); c.yapistir(im.crop((0, max(0, im.height - 16), min(16, im.width), im.height)), 14 + i * 40, 44)
c.kutu(58, 58, 86, 92, cer); c.dikdortgen(60, 60, 84, 92, (196, 236, 220, 220)); c.dikdortgen(71, 60, 73, 92, cer)
c.dikdortgen(0, 91, 144, 96, (120, 110, 100, 255))
c.kaydet("binaSera")

# ---------- DÖNME DOLAP (144x160) ----------
c = Cizim(144, 160)
cx, cy, R = 72, 70, 62
ayak = (90, 90, 110, 255)
for dx in (-1, 1):
    c.d.line([(cx, cy), (cx + dx * 44, 150)], fill=KONTUR, width=6); c.d.line([(cx, cy), (cx + dx * 44, 150)], fill=ayak, width=4)
# Çark ve kabinler oyunda çiziliyor (dönebilsin diye: js/lunapark.js)
c.d.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], fill=KONTUR); c.d.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(255, 210, 63, 255))
c.kutu(48, 136, 96, 160, (232, 69, 60, 255)); c.dikdortgen(49, 137, 95, 140, (255, 140, 130, 255))
c.cam(54, 142, 72, 156); c.kutu(76, 144, 92, 160, (90, 56, 34, 255))
c.kaydet("binaDonmeDolap")

# ---------- DENİZ FENERİ (64x144) ----------
c = Cizim(64, 144)
for i, y in enumerate(range(40, 128, 11)):
    t = (y - 40) / 88; yar = int(12 + t * 10)
    c.kutu(32 - yar, y, 32 + yar, y + 12, (232, 69, 60, 255) if i % 2 == 0 else (248, 248, 252, 255))
    c.dikdortgen(32 + yar - 5, y + 1, 32 + yar - 1, y + 11, (190, 50, 50, 255) if i % 2 == 0 else (214, 216, 224, 255))
c.kutu(14, 32, 50, 40, (60, 60, 80, 255))
c.kutu(20, 14, 44, 33, (60, 60, 80, 255)); c.dikdortgen(22, 16, 42, 31, (255, 230, 120, 255)); c.dikdortgen(30, 16, 34, 31, (60, 60, 80, 255))
c.d.polygon([(18, 15), (32, 2), (46, 15)], fill=KONTUR); c.d.polygon([(21, 14), (32, 5), (43, 14)], fill=(232, 69, 60, 255))
for x in range(15, 50, 4): c.dikdortgen(x, 30, x + 1, 36, (40, 40, 56, 255))
c.kutu(10, 120, 54, 144, (230, 224, 210, 255)); c.yapistir(TAHTA_KAPI.resize((16, 20), Image.NEAREST), 24, 124)
c.cam(32 - 4, 70, 32 + 4, 82, cerceve=(60, 60, 80, 255))
c.kaydet("binaFener")

# ---------- ARABA GALERİSİ (160x96, kapı ortada 67..93) ----------
c = Cizim(160, 96)
c.duz_duvar(2, 20, 158, 96, (218, 222, 230, 255), (204, 208, 218, 255), 12)
c.kutu(0, 4, 160, 22, (28, 36, 64, 255)); c.dikdortgen(1, 5, 159, 7, (63, 127, 217, 255))
for i in range(0, 156, 6):
    c.dikdortgen(2 + i, 18, 5 + i, 20, (255, 255, 255, 255) if (i // 6) % 2 else (30, 30, 40, 255))
# büyük cam vitrinler (arabalar oyunda üstüne konuyor)
c.cam(6, 28, 64, 88, 29, cerceve=(40, 44, 60, 255)); c.cam(96, 28, 154, 88, 29, cerceve=(40, 44, 60, 255))
for x0 in (8, 98): c.dikdortgen(x0, 80, x0 + 54, 86, (160, 168, 184, 255))
c.kutu(64, 28, 96, 60, (40, 44, 60, 255)); c.dikdortgen(66, 30, 94, 58, (63, 127, 217, 255))
# direksiyon logosu
c.d.ellipse([70, 34, 90, 54], outline=(255, 255, 255, 255), width=2); c.dikdortgen(71, 43, 89, 45, (255, 255, 255, 255)); c.dikdortgen(79, 44, 81, 53, (255, 255, 255, 255))
c.cam_kapi(67, 62, 26, 30)
for x in (20, 46, 112, 138): c.dikdortgen(x, 22, x + 3, 26, (255, 214, 63, 255))
c.temel(2, 158)
c.kaydet("binaGaleri")

# ================= GÜNEY MAHALLESİ =================
# ---------- OKUL (176x112, kapı ortada 75..101) ----------
c = Cizim(176, 112)
c.duz_duvar(4, 30, 172, 106, (240, 200, 150, 255), (226, 184, 132, 255), 8)
c.kutu(0, 22, 176, 32, (176, 72, 60, 255)); c.dikdortgen(1, 23, 175, 25, (210, 110, 96, 255))
c.kutu(64, 2, 112, 26, (176, 72, 60, 255)); c.dikdortgen(65, 3, 111, 5, (210, 110, 96, 255))
c.d.ellipse([78, 6, 98, 24], fill=KONTUR); c.d.ellipse([80, 8, 96, 22], fill=(250, 250, 250, 255))
c.dikdortgen(87, 10, 89, 16, KONTUR); c.dikdortgen(88, 15, 93, 17, KONTUR)  # saat
for x in (12, 36, 120, 144):
    c.cam(x, 40, x + 20, 62, 10, cerceve=(80, 110, 160, 255)); c.cam(x, 72, x + 20, 94, 10, cerceve=(80, 110, 160, 255))
c.kutu(70, 40, 106, 66, (60, 120, 70, 255)); c.dikdortgen(72, 42, 104, 64, (50, 100, 60, 255))
for i, y in enumerate((48, 54)): c.dikdortgen(76, y, 98 - i * 8, y + 1, (240, 240, 240, 255))  # karatahta yazısı
c.cam_kapi(75, 72)
c.dikdortgen(166, 4, 168, 40, (160, 160, 176, 255)); c.kutu(150, 4, 167, 14, (232, 69, 60, 255)); c.dikdortgen(151, 8, 166, 10, (250, 250, 250, 255))  # bayrak direği
c.temel(4, 172)
c.kaydet("binaOkul")

# ---------- HASTANE (160x128, kapı ortada 67..93) ----------
c = Cizim(160, 128)
c.duz_duvar(4, 22, 156, 122, (246, 248, 252, 255), (228, 234, 242, 255), 10)
c.kutu(0, 14, 160, 24, (70, 130, 200, 255)); c.dikdortgen(1, 15, 159, 17, (120, 176, 230, 255))
for y in (32, 60):
    for x in (12, 38, 100, 126): c.cam(x, y, x + 22, y + 20, 11, cerceve=(90, 110, 140, 255))
c.kutu(62, 28, 98, 56, (255, 255, 255, 255)); c.dikdortgen(75, 32, 85, 52, (224, 64, 64, 255)); c.dikdortgen(66, 37, 94, 47, (224, 64, 64, 255))
c.kutu(54, 84, 106, 92, (70, 130, 200, 255)); c.dikdortgen(55, 85, 105, 87, (120, 176, 230, 255))
c.cam_kapi(67, 92)
for x in (12, 38, 100, 126): c.cam(x, 90, x + 22, 110, 11, cerceve=(90, 110, 140, 255))
c.temel(4, 156)
c.kaydet("binaHastane")

# ---------- İTFAİYE (144x112, kapı: sağdaki kapı 108..134) ----------
c = Cizim(144, 112)
c.kutu(2, 26, 142, 112, None); c.doku(3, 27, 141, 111, renk_kaydir(tugla_d, 0.0, 1.2, 0.85))
c.kutu(0, 18, 144, 28, (200, 50, 44, 255)); c.dikdortgen(1, 19, 143, 21, (240, 100, 90, 255))
c.kutu(36, 2, 108, 22, (200, 50, 44, 255)); c.dikdortgen(37, 3, 107, 5, (240, 100, 90, 255))
for x in range(40, 104, 10): c.dikdortgen(x, 10, x + 6, 14, (255, 214, 63, 255))
for x0 in (8, 56):  # iki büyük garaj kapısı
    c.kutu(x0, 50, x0 + 44, 106, (230, 230, 236, 255))
    for y in range(54, 104, 7): c.dikdortgen(x0 + 2, y, x0 + 42, y + 1, (190, 190, 204, 255))
    c.cam(x0 + 4, 56, x0 + 40, 68, 9, cerceve=(120, 120, 140, 255))
c.kutu(106, 44, 136, 52, (200, 50, 44, 255))
c.yapistir(TAHTA_KAPI, 108, 76); c.cam(108, 54, 134, 70, cerceve=(120, 120, 140, 255))
c.kutu(118, 34, 126, 42, (255, 214, 63, 255))
c.temel(2, 142)
c.kaydet("binaItfaiye")

# ---------- TREN İSTASYONU (192x112, kapı ortada 83..109) ----------
c = Cizim(192, 112)
c.duz_duvar(10, 40, 182, 106, (236, 226, 206, 255), (222, 208, 184, 255), 8)
ucgen(c, 6, 186, 42, 12, (120, 72, 52, 255))
c.kutu(70, 4, 122, 40, (236, 226, 206, 255))
c.d.ellipse([84, 10, 108, 34], fill=KONTUR); c.d.ellipse([86, 12, 106, 32], fill=(255, 250, 230, 255))
c.dikdortgen(95, 15, 97, 23, KONTUR); c.dikdortgen(96, 22, 102, 24, KONTUR)
for x in (18, 46, 128, 156): isikli_cam(c, x, 52, x + 18, 92, (120, 72, 52, 255), kemer=True)
c.kutu(76, 52, 116, 62, (40, 70, 120, 255)); c.dikdortgen(78, 54, 114, 56, (80, 120, 180, 255))
c.cam_kapi(83, 70)
for x in (66, 120): c.yapistir(ac(IN, "saksiAgac2"), x, 106 - 23)
c.temel(10, 182)
c.kaydet("binaIstasyon")

# ---------- KAFE-PASTANE (köşe dükkan, 112x96, kapı ortada) ----------
c = Cizim(112, 96)
c.duz_duvar(2, 22, 110, 96, (250, 220, 230, 255), (236, 200, 214, 255), 7)
c.kutu(0, 14, 112, 24, (200, 90, 140, 255)); c.dikdortgen(1, 15, 111, 17, (240, 140, 180, 255))
tente(c, 2, 110, 36, "tezgahPembe")
c.cam(8, 60, 40, 88); c.cam(72, 60, 104, 88)
for i, col in enumerate([(255, 200, 220, 255), (250, 240, 200, 255), (200, 140, 100, 255)]):
    c.kutu(12 + i * 9, 76, 19 + i * 9, 84, col); c.kutu(76 + i * 9, 76, 83 + i * 9, 84, col)
c.cam_kapi(43, 60)
c.temel(2, 110)
c.kaydet("binaPastane")

print("tamam")

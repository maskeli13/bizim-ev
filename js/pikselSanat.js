// ============================================================
//  PİKSEL SANAT — Tüm görseller burada KODLA çiziliyor.
//  Dışarıdan resim dosyası yok, yani lisans derdi de yok.
//
//  Nasıl çalışıyor?
//  Her karakter/ikon bir "harita": her satır bir piksel sırası,
//  her harf bir renk. "." = boş (şeffaf).
//  Harfi değiştir, oyunu yenile, karakter değişsin. Bu kadar.
// ============================================================

// --- Ortak renkler (harf -> renk) ---------------------------
const KONTUR = "#1d1626"; // dış çizgi rengi

// Bir haritayı (satır dizisi) Phaser dokusuna (texture) çevirir.
// renkler: { "O": "#000", "H": "#3b2a20", ... }
export function haritadanDoku(sahne, anahtar, harita, renkler) {
  const yukseklik = harita.length;
  const genislik = Math.max(...harita.map((s) => s.length));
  const doku = sahne.textures.createCanvas(anahtar, genislik, yukseklik);
  const ctx = doku.context;
  harita.forEach((satir, y) => {
    [...satir].forEach((harf, x) => {
      const renk = renkler[harf];
      if (!renk) return; // "." veya tanımsız harf = şeffaf
      ctx.fillStyle = renk;
      ctx.fillRect(x, y, 1, 1);
    });
  });
  doku.refresh();
  return doku;
}

// Bir rengi biraz koyulaştırır (gölge tonları için).
function koyulastir(hex, oran = 0.75) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * oran);
  const g = Math.round(((n >> 8) & 255) * oran);
  const b = Math.round((n & 255) * oran);
  return `rgb(${r},${g},${b})`;
}

// ============================================================
//  KARAKTERLER (12 x 17 piksel)
//  Üst gövde (kafa + tişört) + bacaklar ayrı çizildi;
//  yürüme animasyonu sadece bacakları değiştiriyor.
//  Harfler: O kontur, H saç, h saç gölgesi, S ten, s ten gölgesi,
//           E göz, M yanak (pembe), K fiyonk, T tişört, P pantolon,
//           B ayakkabı
// ============================================================

const UST_GOVDE = {
  kisa: {
    on: [
      "...OOOOOO...",
      "..OHHHHHHO..",
      ".OHHHHHHHHO.",
      ".OHHhHHHhHO.",
      ".OHSSSSSShO.",
      ".OSSSSSSSSO.",
      ".OSESSSSESO.",
      ".OSMSSSSMSO.",
      "..OSSssSSO..",
      "...OOOOOO...",
      "..OTTTTTTO..",
      ".OTTTTTTTTO.",
      ".OSTTTTTTSO.",
    ],
    arka: [
      "...OOOOOO...",
      "..OHHHHHHO..",
      ".OHHHHHHHHO.",
      ".OHHHHHHHHO.",
      ".OHHHHHHHHO.",
      ".OHHHHHHHHO.",
      ".OhHHHHHHhO.",
      ".OShhhhhhSO.",
      "..OSSSSSSO..",
      "...OOOOOO...",
      "..OTTTTTTO..",
      ".OTTTTTTTTO.",
      ".OSTTTTTTSO.",
    ],
    yan: [
      "...OOOOO....",
      "..OHHHHHO...",
      ".OHHHHHHHO..",
      ".OHHHHHHHO..",
      ".OHHHSSSSO..",
      ".OHHSSSSSO..",
      ".OHSSSSESO..",
      ".OhSSSSMSO..",
      "..OSSSSSO...",
      "...OOOOO....",
      "...OTTTTO...",
      "...OTTTTO...",
      "...OTSTTO...",
    ],
  },
  uzun: {
    on: [
      "...OOOOOO...",
      "..OHHHHHKKO.",
      ".OHHHHHHKKO.",
      ".OHHHHHHHHO.",
      "OHHSSSSSSHHO",
      "OHSSSSSSSSHO",
      "OHSESSSSESHO",
      "OHSMSSSSMSHO",
      "OHHSSssSSHHO",
      "OHhOOOOOOhHO",
      "OhOTTTTTTOhO",
      ".OTTTTTTTTO.",
      ".OSTTTTTTSO.",
    ],
    arka: [
      "...OOOOOO...",
      "..OHHHHHKKO.",
      ".OHHHHHHKKO.",
      ".OHHHHHHHHO.",
      "OHHHHHHHHHHO",
      "OHHHHHHHHHHO",
      "OHHHHHHHHHHO",
      "OHHHHHHHHHHO",
      "OHHHHHHHHHHO",
      "OHhhhhhhhhHO",
      "OhOTTTTTTOhO",
      ".OTTTTTTTTO.",
      ".OSTTTTTTSO.",
    ],
    yan: [
      "...OOOOO....",
      "..OHHHHKKO..",
      ".OHHHHHHKO..",
      "OHHHHHHHHO..",
      "OHHHHSSSSO..",
      "OHHHSSSSSO..",
      "OHHSSSSESO..",
      "OHHSSSSMSO..",
      "OHHOSSSSO...",
      "OhHHOOOOO...",
      ".OhOTTTTO...",
      "...OTTTTO...",
      "...OTSTTO...",
    ],
  },
};

// Bacaklar: [duruş, adım1, adım2]
const BACAKLAR = {
  on: [
    ["..OPPPPPPO..", "..OPPOOPPO..", "..OBBOOBBO..", "...OO..OO..."],
    ["..OPPPPPPO..", "..OPPOOPPO..", "..OBBOOPPO..", "...OO.OBBO.."],
    ["..OPPPPPPO..", "..OPPOOPPO..", "..OPPOOBBO..", "..OBBO.OO..."],
  ],
  yan: [
    ["...OPPPPO...", "...OPPPPO...", "...OBBBBO...", "....OOOO...."],
    ["...OPPPPO...", "..OPPOOPPO..", "..OBO..OBO..", "..OO....OO.."],
    ["...OPPPPO...", "...OPPPPO...", "...OBBBBO...", "....OOOO...."],
  ],
};

// Bir karakterin tüm karelerini (yön x kare) üretir.
// Doku isimleri: "<id>_<yon>_<kare>"  örn: "oyuncu1_on_0"
export function karakterDokulariUret(sahne, id, tanim) {
  const r = tanim.renkler;
  const renkler = {
    O: KONTUR,
    H: r.sac,
    h: koyulastir(r.sac),
    S: r.ten,
    s: koyulastir(r.ten, 0.85),
    E: "#1d1626",
    M: "#f08ca0",
    K: "#e83b5a",
    T: r.tisort,
    P: r.pantolon,
    B: r.ayakkabi,
  };
  for (const yon of ["on", "arka", "yan"]) {
    const ust = UST_GOVDE[tanim.sac][yon];
    const bacakSeti = yon === "yan" ? BACAKLAR.yan : BACAKLAR.on;
    bacakSeti.forEach((bacak, kare) => {
      haritadanDoku(sahne, `${id}_${yon}_${kare}`, [...ust, ...bacak], renkler);
    });
  }
}

// ============================================================
//  İKONLAR (karakterin kafasının üstünde çıkan minik baloncuklar)
// ============================================================
const IKONLAR = {
  kalp: {
    harita: [
      ".OO.OO.",
      "OKKOKKO",
      "OKkKKKO",
      "OKKKKKO",
      ".OKKKO.",
      "..OKO..",
      "...O...",
    ],
    renkler: { O: KONTUR, K: "#ff4d6d", k: "#ffd1dc" },
  },
  nota: {
    harita: ["..OOOO", "..OYYO", "..O..O", "..O..O", "OOO.OO", "OYO.OY", "OO..OO"],
    renkler: { O: KONTUR, Y: "#ffd23f" },
  },
  zzz: {
    harita: ["OOOO...", "..O....", ".O.....", "OOOO...", "...OOO.", "....O..", "...OOO."],
    renkler: { O: "#9ad1ff" },
  },
  yemek: {
    harita: ["..OOO..", ".OKKKO.", "OKkKKKO", "OKKKKKO", ".OKKKO.", "..OGO..", "...O..."],
    renkler: { O: KONTUR, K: "#e8453c", k: "#ffb3a8", G: "#4caf50" },
  },
  cicek: {
    harita: [".O.O.", "OKOKO", ".OYO.", "OKOKO", ".OGO.", "..G..", ".GGG."],
    renkler: { O: KONTUR, K: "#ff8fb1", Y: "#ffd23f", G: "#4caf50" },
  },
  yildiz: {
    harita: ["...O...", "..OYO..", "OOOYOOO", ".OYYYO.", "..OYO..", ".OY.YO.", ".O...O."],
    renkler: { O: KONTUR, Y: "#ffd23f" },
  },
};

export function ikonDokulariUret(sahne) {
  for (const [ad, ikon] of Object.entries(IKONLAR)) {
    haritadanDoku(sahne, `ikon_${ad}`, ikon.harita, ikon.renkler);
  }
}

// ============================================================
//  EV: zemin, duvar, halı ve eşyalar
//  Eşyalar "dikdörtgen listesi" ile çiziliyor:
//  [x, y, genişlik, yükseklik, renk]  (piksel cinsinden)
// ============================================================

function sekillerdenDoku(sahne, anahtar, genislik, yukseklik, sekiller) {
  const doku = sahne.textures.createCanvas(anahtar, genislik, yukseklik);
  const ctx = doku.context;
  for (const [x, y, w, h, renk] of sekiller) {
    ctx.fillStyle = renk;
    ctx.fillRect(x, y, w, h);
  }
  doku.refresh();
  return doku;
}

// Kenarlıklı kutu: önce kontur, sonra iç dolgu.
const kutu = (x, y, w, h, dolgu) => [
  [x, y, w, h, KONTUR],
  [x + 1, y + 1, w - 2, h - 2, dolgu],
];

export function evDokulariUret(sahne) {
  // --- Ahşap zemin (16x16) ---
  sekillerdenDoku(sahne, "zemin", 16, 16, [
    [0, 0, 16, 16, "#c98b5a"],
    [0, 0, 16, 1, "#a86e45"],
    [0, 8, 16, 1, "#a86e45"],
    [5, 1, 1, 7, "#a86e45"],
    [12, 9, 1, 7, "#a86e45"],
    [2, 3, 2, 1, "#d9a070"],
    [8, 12, 3, 1, "#d9a070"],
  ]);

  // --- Duvar kağıdı (16x16), pembe çizgili ---
  sekillerdenDoku(sahne, "duvar", 16, 16, [
    [0, 0, 16, 16, "#f7d6e0"],
    [3, 0, 2, 16, "#f2c1d1"],
    [11, 0, 2, 16, "#f2c1d1"],
    [7, 6, 2, 2, "#ff9db8"],
  ]);

  // --- Süpürgelik (duvarın alt kenarı) ---
  sekillerdenDoku(sahne, "supurgelik", 16, 4, [
    [0, 0, 16, 4, "#7a4a2e"],
    [0, 0, 16, 1, "#9b6440"],
  ]);

  // --- Kenar duvarı (koyu) ---
  sekillerdenDoku(sahne, "kenar", 16, 16, [
    [0, 0, 16, 16, "#3a2b3f"],
    [0, 0, 16, 1, "#4d3a53"],
  ]);

  // --- Pencere (32x24) ---
  sekillerdenDoku(sahne, "pencere", 32, 24, [
    ...kutu(0, 0, 32, 24, "#9ad1ff"),
    [2, 2, 28, 8, "#bfe3ff"],
    [15, 1, 2, 22, KONTUR],
    [1, 11, 30, 2, KONTUR],
    [4, 4, 6, 2, "#ffffff"], // bulut
    [20, 15, 8, 2, "#ffffff"],
    [0, 0, 5, 24, "#e8607e"], // perdeler
    [27, 0, 5, 24, "#e8607e"],
    [2, 0, 1, 24, "#c94c68"],
    [29, 0, 1, 24, "#c94c68"],
  ]);

  // --- Fotoğraf çerçevesi (14x12) — içine ikinizin kalbi ---
  sekillerdenDoku(sahne, "cerceve", 14, 12, [
    ...kutu(0, 0, 14, 12, "#d4a64a"),
    [2, 2, 10, 8, "#fff4e0"],
    [4, 4, 2, 2, "#ff4d6d"],
    [7, 4, 2, 2, "#ff4d6d"],
    [5, 5, 3, 2, "#ff4d6d"],
    [6, 7, 1, 1, "#ff4d6d"],
  ]);

  // --- Buzdolabı (16x30) ---
  sekillerdenDoku(sahne, "buzdolabi", 16, 30, [
    ...kutu(0, 0, 16, 30, "#e9f1f7"),
    [1, 10, 14, 1, KONTUR],
    [12, 4, 1, 4, "#8a9aa8"],
    [12, 13, 1, 6, "#8a9aa8"],
    [2, 2, 1, 7, "#ffffff"],
    [4, 14, 3, 3, "#ff9db8"], // magnet kalp
  ]);

  // --- Ocak (16x22) ---
  sekillerdenDoku(sahne, "ocak", 16, 22, [
    ...kutu(0, 0, 16, 22, "#d8d8e0"),
    [1, 1, 14, 5, "#3a3a46"],
    [3, 2, 4, 3, "#e8453c"],
    [9, 2, 4, 3, "#5a5a66"],
    ...kutu(3, 9, 10, 10, "#2a2a36"),
    [5, 11, 6, 1, "#ffb347"],
  ]);

  // --- Çift kişilik yatak (32x34) ---
  sekillerdenDoku(sahne, "yatak", 32, 34, [
    ...kutu(0, 0, 32, 10, "#8b5a3c"), // başlık
    [2, 2, 28, 2, "#a8704c"],
    ...kutu(1, 8, 30, 24, "#ffffff"), // çarşaf
    ...kutu(3, 9, 12, 6, "#fff4fa"), // yastık 1
    ...kutu(17, 9, 12, 6, "#fff4fa"), // yastık 2
    ...kutu(1, 16, 30, 16, "#ff8fb1"), // yorgan
    [2, 17, 28, 2, "#ffb3c8"],
    [13, 21, 2, 2, "#e83b5a"], // yorgan üstü kalp
    [17, 21, 2, 2, "#e83b5a"],
    [14, 22, 4, 3, "#e83b5a"],
    [15, 25, 2, 1, "#e83b5a"],
    [1, 31, 3, 3, KONTUR], // ayaklar
    [28, 31, 3, 3, KONTUR],
  ]);

  // Yorgan ayrı bir katman: yatağa yatan karakter bunun ALTINDA kalır
  sekillerdenDoku(sahne, "yatak_yorgan", 32, 34, [
    ...kutu(1, 16, 30, 16, "#ff8fb1"),
    [2, 17, 28, 2, "#ffb3c8"],
    [13, 21, 2, 2, "#e83b5a"],
    [17, 21, 2, 2, "#e83b5a"],
    [14, 22, 4, 3, "#e83b5a"],
    [15, 25, 2, 1, "#e83b5a"],
  ]);

  // --- Kanepe (40x22) ---
  sekillerdenDoku(sahne, "kanepe", 40, 22, [
    ...kutu(2, 0, 36, 12, "#6a8fd8"), // sırt
    [4, 2, 32, 2, "#86a6e8"],
    ...kutu(0, 6, 7, 14, "#5577c4"), // kolluklar
    ...kutu(33, 6, 7, 14, "#5577c4"),
    ...kutu(6, 10, 14, 9, "#7b9fe6"), // minderler
    ...kutu(20, 10, 14, 9, "#7b9fe6"),
    [9, 12, 4, 3, "#ff9db8"], // kalpli yastık
    [2, 19, 3, 3, KONTUR],
    [35, 19, 3, 3, KONTUR],
  ]);

  // --- Televizyon (28x24) — kanepeye dönük, biz arkasını görüyoruz ---
  sekillerdenDoku(sahne, "tv", 28, 24, [
    ...kutu(0, 0, 28, 15, "#3a3a46"),
    [3, 3, 22, 1, "#55556a"], // havalandırma çizgileri
    [3, 6, 22, 1, "#55556a"],
    [3, 9, 22, 1, "#55556a"],
    [0, 0, 28, 2, "#9ff0e5"], // ekranın ışığı üstten taşıyor
    ...kutu(4, 14, 20, 10, "#8b5a3c"), // sehpa
    [6, 17, 16, 1, "#6b4430"],
  ]);

  // --- Radyo / pikap (18x16) ---
  sekillerdenDoku(sahne, "radyo", 18, 16, [
    ...kutu(0, 4, 18, 12, "#c27b4a"),
    ...kutu(2, 6, 8, 8, "#2b2b35"),
    [4, 8, 4, 4, "#5a5a66"],
    [12, 7, 4, 2, "#ffd23f"],
    [12, 11, 4, 2, "#ffd23f"],
    [8, 0, 1, 5, KONTUR], // anten
  ]);

  // --- Saksıda çiçek (14x20) ---
  sekillerdenDoku(sahne, "cicek", 14, 20, [
    [6, 6, 2, 8, "#3f8f3f"],
    [2, 8, 4, 3, "#4caf50"],
    [8, 6, 4, 3, "#4caf50"],
    [4, 0, 6, 6, "#ff8fb1"],
    [5, 1, 4, 4, "#ffd1dc"],
    [6, 2, 2, 2, "#ffd23f"],
    ...kutu(2, 13, 10, 7, "#c9643c"),
    [3, 14, 8, 1, "#e07a50"],
  ]);

  // --- Kalp şeklinde halı (64x44) — kalp denklemiyle çiziliyor ---
  const hali = sahne.textures.createCanvas("hali", 64, 44);
  const ctx = hali.context;
  for (let py = 0; py < 44; py++) {
    for (let px = 0; px < 64; px++) {
      // (x² + y² - 1)³ - x²·y³ ≤ 0  → nokta kalbin içinde
      const x = (px - 31.5) / 20;
      const y = -(py - 21) / 17;
      const d = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y;
      if (d <= 0) {
        ctx.fillStyle = d > -0.06 ? "#c94c68" : (px + py) % 4 === 0 ? "#ff9db8" : "#f7a8c0";
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }
  hali.refresh();
}

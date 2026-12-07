// ============================================================
//  SES — Tüm ses efektleri ve müzik kodla üretiliyor (WebAudio).
//  Dosya yok, lisans yok. Yeni efekt eklemek için EFEKTLER'e bak.
//  Not: iPad sesi ancak ekrana ilk dokunuştan sonra açar.
// ============================================================

let ctx = null, muzikKazanc = null, efektKazanc = null;
let ayar = { muzik: 0.5, efekt: 0.8 };
const notaFrek = (n) => 440 * Math.pow(2, (n - 69) / 12);

function hazirla() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  muzikKazanc = ctx.createGain();
  efektKazanc = ctx.createGain();
  muzikKazanc.connect(ctx.destination);
  efektKazanc.connect(ctx.destination);
  sesSeviyesi(ayar.muzik, ayar.efekt);
  return true;
}

export function sesSeviyesi(muzik, efekt) {
  ayar = { muzik, efekt };
  if (!ctx) return;
  muzikKazanc.gain.value = muzik * 0.5;
  efektKazanc.gain.value = efekt;
}

// İlk dokunuşta çağrılır (iPad kuralı)
export function sesKilidiAc() {
  if (!hazirla()) return;
  if (ctx.state === "suspended") ctx.resume();
}

// Tek bir ton: frekans, süre, dalga tipi, ses, başlangıç gecikmesi, bitiş frekansı
function ton(f, sure, tip = "square", ses = 0.15, gecikme = 0, bitisF = null, hedef = efektKazanc) {
  const t = ctx.currentTime + gecikme;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = tip;
  osc.frequency.setValueAtTime(f, t);
  if (bitisF) osc.frequency.exponentialRampToValueAtTime(bitisF, t + sure);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(ses, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  osc.connect(g).connect(hedef);
  osc.start(t);
  osc.stop(t + sure + 0.02);
}

// Gürültü (çıtırtı, adım, su sesi için)
let gurultuTamponu = null;
function gurultu(sure, filtreF = 1000, filtreTip = "bandpass", ses = 0.2, gecikme = 0) {
  if (!gurultuTamponu) {
    gurultuTamponu = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = gurultuTamponu.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + gecikme;
  const kaynak = ctx.createBufferSource();
  kaynak.buffer = gurultuTamponu;
  const filtre = ctx.createBiquadFilter();
  filtre.type = filtreTip;
  filtre.frequency.value = filtreF;
  const g = ctx.createGain();
  g.gain.setValueAtTime(ses, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  kaynak.connect(filtre).connect(g).connect(efektKazanc);
  kaynak.start(t);
  kaynak.stop(t + sure + 0.02);
}

const EFEKTLER = {
  marsBas: () => { gurultu(0.5, 300, "lowpass", 0.25); ton(60, 0.25, "sawtooth", 0.12, 0, 90); ton(90, 0.4, "sawtooth", 0.1, 0.25, 55); },
  korna: () => { ton(392, 0.25, "square", 0.08); ton(494, 0.25, "square", 0.06); },
  tik: () => ton(880, 0.05, "square", 0.08),
  adim: () => gurultu(0.05, 500, "lowpass", 0.12),
  kapi: () => { gurultu(0.15, 300, "lowpass", 0.3); ton(220, 0.12, "triangle", 0.15, 0.05); },
  kalp: () => [1047, 1319, 1568, 2093].forEach((f, i) => ton(f, 0.15, "triangle", 0.12, i * 0.07)),
  opucuk: () => { ton(900, 0.12, "sine", 0.2, 0, 1800); ton(1400, 0.1, "sine", 0.12, 0.1, 2400); },
  yemek: () => [0, 0.12, 0.24].forEach((g) => gurultu(0.07, 2500, "bandpass", 0.35, g)),
  cizirti: () => gurultu(1.2, 5000, "highpass", 0.08),
  su: () => [0, 0.08, 0.16, 0.25, 0.33].forEach((g) => ton(600 + Math.random() * 700, 0.06, "sine", 0.12, g, 1400)),
  zzz: () => ton(220, 0.8, "sine", 0.08, 0, 150),
  nota: () => [784, 988, 1175, 988].forEach((f, i) => ton(f, 0.12, "triangle", 0.1, i * 0.12)),
  tv: () => [523, 659, 523].forEach((f, i) => ton(f, 0.07, "square", 0.05, i * 0.09)),
  sayfa: () => gurultu(0.12, 3000, "highpass", 0.15),
  para: () => { ton(988, 0.08, "square", 0.12); ton(1319, 0.3, "square", 0.12, 0.08); },
  hata: () => ton(160, 0.22, "sawtooth", 0.1, 0, 110),
  bildirim: () => { ton(660, 0.08, "sine", 0.12); ton(880, 0.15, "sine", 0.12, 0.08); },
  tamam: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.15, "triangle", 0.12, i * 0.08)),
  elsalla: () => ton(700, 0.15, "sine", 0.12, 0, 1100),
  // Dişçi mini oyunu
  aglama: () => { ton(620, 0.35, "sawtooth", 0.05, 0, 470); ton(650, 0.45, "sawtooth", 0.05, 0.45, 440); ton(600, 0.5, "sawtooth", 0.04, 1.0, 420); },
  igne: () => { ton(1800, 0.05, "sine", 0.08); gurultu(0.08, 6000, "highpass", 0.06, 0.03); },
  cit: () => { ton(2400, 0.03, "square", 0.08); ton(1600, 0.04, "square", 0.06, 0.03); },
  gicirti: () => ton(300 + Math.random() * 200, 0.08, "sawtooth", 0.06, 0, 200),
  kilic: () => gurultu(0.12, 1800, "bandpass", 0.25),
  vurus: () => { ton(180, 0.1, "square", 0.15, 0, 90); gurultu(0.06, 900, "lowpass", 0.3); },
  aci: () => ton(300, 0.25, "sawtooth", 0.12, 0, 120),
  pop: () => { ton(400, 0.08, "sine", 0.2, 0, 1200); gurultu(0.05, 2000, "bandpass", 0.2, 0.02); },
  ay: () => { ton(700, 0.12, "triangle", 0.15, 0, 1100); ton(1000, 0.25, "triangle", 0.12, 0.1, 500); },
  firca: () => gurultu(0.09, 4000, "bandpass", 0.12),
  matkap: () => ton(900, 0.6, "sawtooth", 0.04, 0, 1100),
};

// Piyano notası (piyano mini oyunu): yumuşak tını, uzun sönüm
export function piyanoNotasi(f) {
  if (!ctx || ctx.state !== "running") return;
  try {
    ton(f, 1.3, "triangle", 0.22);
    ton(f * 2, 0.6, "sine", 0.06);
    ton(f / 2, 0.9, "sine", 0.05);
  } catch (e) { /* ses hatası oyunu durdurmasın */ }
}

// ---------------- ARABA MOTORU ----------------
// Sürerken sürekli çalan motor uğultusu: hız arttıkça incelir (testere + alçak geçiren filtre)
let motor = null;
export function motorSesi(acik, hizOrani = 0) {
  if (!ctx || ctx.state !== "running") return;
  try {
    if (acik && !motor) {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o1.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 420;
      g.gain.value = 0.0001;
      o1.connect(f); o2.connect(f); f.connect(g).connect(efektKazanc);
      o1.start(); o2.start();
      motor = { o1, o2, f, g };
      g.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.3);
    }
    if (!motor) return;
    if (!acik) {
      const m = motor; motor = null;
      m.g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      m.o1.stop(ctx.currentTime + 0.45); m.o2.stop(ctx.currentTime + 0.45);
      return;
    }
    const t = ctx.currentTime, frek = 38 + hizOrani * 52;
    motor.o1.frequency.setTargetAtTime(frek, t, 0.15);
    motor.o2.frequency.setTargetAtTime(frek * 0.5, t, 0.15);
    motor.f.frequency.setTargetAtTime(300 + hizOrani * 500, t, 0.2);
    motor.g.gain.setTargetAtTime(0.035 + hizOrani * 0.03, t, 0.2);
  } catch (e) { /* ses hatası oyunu durdurmasın */ }
}

export function efekt(ad) {
  if (!ctx || ctx.state !== "running" || !EFEKTLER[ad]) return;
  try { EFEKTLER[ad](); } catch (e) { /* ses hatası oyunu durdurmasın */ }
}

// ---------------- MÜZİK ----------------
// Her parça: tempo (vuruş/dk), melodi ve bas (MIDI nota numaraları, 0 = sus)
const C = 72; // Do
const PARCALAR = {
  ev: {
    tempo: 92, dalga: "triangle",
    melodi: [72, 0, 76, 0, 79, 0, 76, 74, 72, 0, 74, 76, 74, 0, 72, 0, 69, 0, 72, 0, 76, 0, 74, 72, 71, 0, 72, 74, 72, 0, 0, 0],
    bas: [48, 48, 53, 53, 45, 45, 43, 43],
  },
  sehir: {
    tempo: 118, dalga: "square",
    melodi: [76, 79, 81, 79, 76, 74, 72, 74, 76, 76, 79, 0, 77, 76, 74, 0, 72, 74, 76, 79, 81, 0, 79, 76, 74, 72, 74, 76, 72, 0, 0, 0],
    bas: [48, 48, 43, 43, 45, 45, 41, 41],
  },
  avm: {
    tempo: 124, dalga: "square",
    melodi: [79, 0, 79, 81, 79, 0, 76, 0, 77, 0, 77, 79, 77, 0, 74, 0, 76, 0, 76, 77, 76, 0, 72, 74, 76, 74, 72, 71, 72, 0, 0, 0],
    bas: [48, 48, 41, 41, 43, 43, 48, 43],
  },
  sinema: {
    tempo: 76, dalga: "triangle",
    melodi: [69, 0, 72, 0, 76, 0, 0, 0, 74, 0, 72, 0, 71, 0, 0, 0, 69, 0, 72, 0, 77, 0, 76, 0, 74, 0, 0, 0, 0, 0, 0, 0],
    bas: [45, 45, 41, 41, 45, 45, 40, 40],
  },
  magara: {
    tempo: 70, dalga: "triangle",
    melodi: [57, 0, 0, 60, 0, 0, 59, 0, 55, 0, 0, 0, 57, 0, 53, 0, 52, 0, 0, 55, 0, 0, 57, 0, 0, 0, 60, 59, 57, 0, 0, 0],
    bas: [33, 33, 29, 29, 31, 31, 28, 28],
  },
  restoran: { // ağır, romantik vals
    tempo: 84, dalga: "sine",
    melodi: [76, 0, 0, 79, 77, 76, 74, 0, 0, 72, 0, 0, 77, 0, 0, 81, 79, 77, 76, 0, 0, 0, 0, 0,
      74, 0, 0, 77, 76, 74, 72, 0, 0, 71, 0, 0, 72, 0, 0, 76, 74, 71, 72, 0, 0, 0, 0, 0],
    bas: [45, 45, 45, 41, 41, 41, 43, 43, 43, 36, 36, 36],
  },
  spor: { // hızlı, enerjik
    tempo: 140, dalga: "square",
    melodi: [72, 72, 0, 72, 75, 0, 72, 0, 70, 0, 72, 0, 67, 0, 0, 0, 72, 72, 0, 72, 75, 0, 77, 0, 75, 0, 72, 0, 70, 0, 0, 0],
    bas: [36, 36, 36, 36, 39, 39, 34, 34],
  },
  disci: {
    tempo: 104, dalga: "sine",
    melodi: [84, 0, 79, 0, 76, 0, 79, 0, 81, 0, 77, 0, 74, 0, 77, 0, 79, 0, 76, 0, 72, 0, 76, 0, 74, 0, 79, 0, 72, 0, 0, 0],
    bas: [48, 48, 41, 41, 43, 43, 48, 48],
  },
};

let calan = null, adim = 0, sonrakiZaman = 0, zamanlayici = null;
export function muzikCal(ad) {
  if (calan === ad) return;
  calan = ad;
  adim = 0;
  if (!PARCALAR[ad]) return muzikDur();
  if (!zamanlayici) zamanlayici = setInterval(planla, 50);
  sonrakiZaman = 0;
}
export function muzikDur() { calan = null; }

function planla() {
  if (!ctx || ctx.state !== "running" || !calan) return;
  const p = PARCALAR[calan];
  const adimSure = 60 / p.tempo / 2; // sekizlik nota
  if (sonrakiZaman < ctx.currentTime) sonrakiZaman = ctx.currentTime + 0.05;
  while (sonrakiZaman < ctx.currentTime + 0.25) {
    const gecikme = sonrakiZaman - ctx.currentTime;
    const n = p.melodi[adim % p.melodi.length];
    if (n) ton(notaFrek(n), adimSure * 0.9, p.dalga, 0.08, gecikme, null, muzikKazanc);
    if (adim % 4 === 0) {
      const b = p.bas[Math.floor(adim / 4) % p.bas.length];
      ton(notaFrek(b), adimSure * 3.5, "triangle", 0.12, gecikme, null, muzikKazanc);
    }
    adim++;
    sonrakiZaman += adimSure;
  }
}

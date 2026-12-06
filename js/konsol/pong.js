// ============================================================
//  PING PONG 🏓 — Dikey masa, herkes kendini altta görür.
//  Ev sahibi topun fiziğini hesaplar ve ~15 kez/sn yazar;
//  misafir topu araya tahminle (hız × geçen süre) çizer.
//  Raketi parmağınla sağa sola sürükle. 7 sayı alan kazanır.
// ============================================================
import { Ag } from "../ag.js";
import { efekt } from "../ses.js";
import { sonucGoster } from "./konsol.js";

const W = 300, H = 460, RW = 64, RH = 10, TOP = 8, HEDEF = 7;
const ALT_Y = H - 26, UST_Y = 26; // raketlerin y'si (ev sahibinin koordinatlarında)

export function pongBaslat(kok, { rol, yapay, oturum, rakipAd, bitir }) {
  const ev = rol === "ev";
  const yol = `${oturum}`;
  kok.innerHTML = `
    <div class="mini-gorev kart pong-skor"></div>
    <div class="pong-kutu"><canvas width="${W}" height="${H}"></canvas></div>
    <div class="mini-araclar"><button data-s="cik">Çık</button></div>`;
  const tuval = kok.querySelector("canvas"), c = tuval.getContext("2d");
  const skorYazi = kok.querySelector(".pong-skor");
  // Durum ev sahibinin koordinatlarında: ev sahibi altta, misafir üstte
  let top, benimX = W / 2, rakipX = W / 2, skor = [0, 0] /* [ev, misafir] */, bitti = false, son = performance.now(), dongu, gonderSayac = 0;
  let uzakTop = null, uzakZaman = 0; // misafir için son gelen top
  const yeniTop = (yon) => ({ x: W / 2, y: H / 2, vx: (Math.random() < 0.5 ? -1 : 1) * 90, vy: yon * 170, bekle: 900 });
  top = yeniTop(Math.random() < 0.5 ? 1 : -1);

  const skorCiz = () => {
    const [ben, o] = ev ? skor : [skor[1], skor[0]];
    skorYazi.textContent = `🏓 Sen ${ben} — ${o} ${rakipAd} · ${HEDEF} olan kazanır`;
  };
  skorCiz();

  // ---- Giriş: parmakla sürükle ----
  const konumAl = (e) => {
    const r = tuval.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    benimX = Math.max(RW / 2, Math.min(W - RW / 2, x));
  };
  tuval.addEventListener("pointerdown", (e) => { e.preventDefault(); tuval.setPointerCapture(e.pointerId); konumAl(e); });
  tuval.addEventListener("pointermove", (e) => { e.preventDefault(); konumAl(e); });

  // ---- Ağ ----
  let kapatDinle = () => {};
  if (!yapay) {
    kapatDinle = Ag.konsolDinle(yol, (v) => {
      if (!v) return;
      if (ev) { if (v.misafir) rakipX = W - v.misafir.x; if (v.cikti === "misafir") rakipCikti(); }
      else {
        if (v.ev) rakipX = v.ev.x; // ev sahibi koordinatı
        if (v.top) { uzakTop = v.top; uzakZaman = performance.now(); skor = v.top.skor || skor; skorCiz(); }
        if (v.bitti && !bitti) bitis(v.bitti === "ev");
        if (v.cikti === "ev") rakipCikti();
      }
    });
  }
  const rakipCikti = () => { if (bitti) return; bitti = true; cancelAnimationFrame(dongu); sonucGoster(kok, null, `${rakipAd} oyundan çıktı`, () => bitir(null)); };

  // ---- Fizik (ev sahibi ya da bilgisayara karşı) ----
  function fizik(dt) {
    if (top.bekle > 0) { top.bekle -= dt * 1000; return; }
    top.x += top.vx * dt; top.y += top.vy * dt;
    if (top.x < TOP / 2) { top.x = TOP / 2; top.vx = Math.abs(top.vx); efekt("tik"); }
    if (top.x > W - TOP / 2) { top.x = W - TOP / 2; top.vx = -Math.abs(top.vx); efekt("tik"); }
    const raket = (rx, ry, yon) => {
      if (Math.abs(top.y - ry) < RH / 2 + TOP / 2 && Math.abs(top.x - rx) < RW / 2 + TOP / 2 && Math.sign(top.vy) === yon) {
        const ofset = (top.x - rx) / (RW / 2); // -1..1
        const hiz = Math.min(520, Math.hypot(top.vx, top.vy) * 1.06);
        const aci = ofset * 1.0;
        top.vx = Math.sin(aci) * hiz; top.vy = -yon * Math.cos(aci) * hiz;
        top.y = ry - yon * (RH / 2 + TOP / 2 + 1);
        efekt("pop");
      }
    };
    // ev sahibi koordinatı: "ben" ev sahibi ise benimX altta; misafirse durum zaten ev sahibinde hesaplanır
    raket(ev ? benimX : W - benimX, ALT_Y, 1);
    raket(rakipX, UST_Y, -1);
    if (top.y > H + 10) sayi(1);
    if (top.y < -10) sayi(0);
  }
  function sayi(kazanan) { // 0 = ev, 1 = misafir
    skor[kazanan]++;
    efekt(kazanan === 0 ? "para" : "hata");
    skorCiz();
    top = yeniTop(kazanan === 0 ? -1 : 1);
    if (skor[kazanan] >= HEDEF) {
      if (!yapay) Ag.konsolGuncelle(yol, { bitti: kazanan === 0 ? "ev" : "misafir", top: { ...top, skor } });
      bitis(kazanan === 0);
    }
  }
  function yapayZeka(dt) {
    // Topu takip eder ama hızı sınırlı ve biraz şaşırır
    const hedef = top.vy < 0 ? top.x + Math.sin(performance.now() / 400) * 18 : W / 2;
    const fark = hedef - rakipX;
    rakipX += Math.sign(fark) * Math.min(Math.abs(fark), 190 * dt);
  }
  function bitis(kazandimEvGozuyle) {
    if (bitti) return;
    bitti = true;
    cancelAnimationFrame(dongu);
    const kazandim = ev ? kazandimEvGozuyle : !kazandimEvGozuyle;
    const [ben, o] = ev ? skor : [skor[1], skor[0]];
    sonucGoster(kok, kazandim ? "kazandim" : "kaybettim", `${kazandim ? "Kazandın!" : `${rakipAd} kazandı!`} (${ben} - ${o})`, bitir,
      yapay ? () => { skor = [0, 0]; bitti = false; top = yeniTop(1); skorCiz(); son = performance.now(); dongu = requestAnimationFrame(kare); } : null);
  }

  // ---- Çizim (her oyuncu kendini altta görür) ----
  function ciz() {
    c.fillStyle = "#2e7d5a"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffffff"; c.fillRect(0, H / 2 - 1, W, 2); c.fillRect(W / 2 - 1, 0, 2, H);
    c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.strokeRect(1.5, 1.5, W - 3, H - 3);
    c.fillStyle = "#e0607e"; c.fillRect(benimX - RW / 2, ALT_Y - RH / 2, RW, RH);
    c.fillStyle = "#3f7fd9"; c.fillRect((ev ? rakipX : W - rakipX) - RW / 2, UST_Y - RH / 2, RW, RH);
    let t = top;
    if (!ev && !yapay) {
      if (!uzakTop) { c.fillStyle = "#fff"; c.font = "16px sans-serif"; c.textAlign = "center"; c.fillText("Top geliyor…", W / 2, H / 2 - 12); return; }
      const gecen = Math.min(0.25, (performance.now() - uzakZaman) / 1000);
      t = uzakTop.bekle > 0 ? uzakTop : { x: uzakTop.x + uzakTop.vx * gecen, y: uzakTop.y + uzakTop.vy * gecen };
    }
    const tx = ev ? t.x : W - t.x, ty = ev ? t.y : H - t.y;
    c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(tx - TOP / 2 + 2, ty - TOP / 2 + 3, TOP, TOP);
    c.fillStyle = "#fff6d0"; c.fillRect(tx - TOP / 2, ty - TOP / 2, TOP, TOP);
  }

  function kare(t) {
    const dt = Math.min(0.033, (t - son) / 1000); son = t;
    if (!bitti) {
      if (ev || yapay) {
        if (yapay) yapayZeka(dt);
        fizik(dt);
      }
      if (!yapay && (gonderSayac += dt) > 0.066) {
        gonderSayac = 0;
        if (ev) Ag.konsolGuncelle(yol, { ev: { x: benimX }, top: { x: Math.round(top.x), y: Math.round(top.y), vx: Math.round(top.vx), vy: Math.round(top.vy), bekle: Math.round(top.bekle), skor } });
        else Ag.konsolGuncelle(yol, { misafir: { x: Math.round(benimX) } });
      }
    }
    ciz();
    if (!bitti) dongu = requestAnimationFrame(kare);
  }
  dongu = requestAnimationFrame(kare);

  kok.querySelector('[data-s="cik"]').onclick = (e) => {
    e.stopPropagation(); efekt("tik");
    if (!yapay && !bitti) Ag.konsolGuncelle(yol, { cikti: ev ? "ev" : "misafir" });
    bitti = true; cancelAnimationFrame(dongu); bitir(null);
  };
  return () => { cancelAnimationFrame(dongu); kapatDinle(); };
}

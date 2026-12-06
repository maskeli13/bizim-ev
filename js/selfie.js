// ============================================================
//  BİRLİKTE FOTOĞRAF 📸 — Sevgilinle yan yanayken oyunun içinden
//  bir kare çeker. Fotoğrafı iPad'e kaydedebilir/paylaşabilir ya da
//  evdeki çerçeveye koyabilirsin.
// ============================================================
import { Durum, ihtiyacEkle, durumKaydet, partnerAd } from "./durum.js";
import { efekt } from "./ses.js";
import * as UI from "./arayuz.js";
import { resmiCerceveyeKoy } from "./foto.js";

const W = 176, H = 132; // oyun pikseli cinsinden kare (4:3)

export function selfieCek(sahne) {
  const cam = sahne.cameras.main;
  const ben = sahne.ben, p = sahne.partner;
  const orta = { x: (ben.x + p.x) / 2, y: (ben.y + p.y) / 2 - 12 };
  const z = cam.zoom;
  const ekranX = (orta.x - cam.worldView.x) * z, ekranY = (orta.y - cam.worldView.y) * z;
  const w = Math.min(W * z, sahne.scale.width), h = Math.min(H * z, sahne.scale.height);
  const x = Phaser.Math.Clamp(Math.round(ekranX - w / 2), 0, sahne.scale.width - w);
  const y = Phaser.Math.Clamp(Math.round(ekranY - h / 2), 0, sahne.scale.height - h);
  // Herkes kameraya baksın
  ben.durdur?.();
  ben.yon = "on"; p.yon = "on";
  efekt("tik");
  UI.bildirim("Gülümseee 📸");
  sahne.time.delayedCall(700, () => {
    sahne.game.renderer.snapshotArea(x, y, Math.round(w), Math.round(h), (img) => {
      cam.flash(250, 255, 255, 255);
      efekt("pop");
      ihtiyacEkle({ mutluluk: 5, sevgi: 3 });
      durumKaydet();
      goster(sahne, img);
    });
  });
}

function goster(sahne, img) {
  const $ = (s) => document.querySelector(s);
  const kutu = $("#foto");
  // Pikselleri net büyüt (480x360)
  const c = document.createElement("canvas");
  c.width = 480; c.height = 360;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, 480, 360);
  ctx.font = "bold 16px sans-serif"; ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.fillText(`💕 ${new Date().toLocaleDateString("tr-TR")}`, 10, 350);
  const url = c.toDataURL("image/png");
  $("#foto-resim").src = url;
  $("#foto-alt").innerHTML = `<div class="foto-dugmeler"><button data-f="kaydet">💾 Kaydet / paylaş</button><button data-f="cerceve">🖼️ Çerçeveye koy</button><button data-f="kapat">Kapat</button></div>`;
  kutu.hidden = false;
  kutu.onclick = (e) => { if (e.target === kutu) { efekt("tik"); kutu.hidden = true; } };
  $("#foto-alt").onclick = async (e) => {
    const f = e.target.dataset?.f;
    if (!f) return;
    e.stopPropagation();
    efekt("tik");
    if (f === "kapat") { kutu.hidden = true; return; }
    if (f === "cerceve") {
      const resim = new Image();
      resim.onload = () => resmiCerceveyeKoy(sahne, resim);
      resim.src = url;
      kutu.hidden = true;
      return;
    }
    // iPad: paylaşım menüsü ("Resmi kaydet" var); olmazsa indir
    const ad = `bizim-ev-${Date.now()}.png`;
    try {
      const dosya = new File([await (await fetch(url)).blob()], ad, { type: "image/png" });
      if (navigator.canShare?.({ files: [dosya] })) { await navigator.share({ files: [dosya], title: `${partnerAd()} ile 💕` }); return; }
    } catch (err) { if (err?.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = url; a.download = ad; a.click();
  };
}

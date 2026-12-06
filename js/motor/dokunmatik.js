// ============================================================
//  DOKUNMATİK KONTROL
//  - Kısa dokunuş  : oraya yürü / eşyayı kullan / kişiyle konuş
//  - Basılı tut + sürükle: parmağının altında joystick çıkar,
//    karakteri istediğin yöne yürütürsün
//  - Bilgisayarda: ok tuşları veya WASD
// ============================================================

const YARICAP = 30; // joystick'in ne kadar uzağa çekilebileceği (piksel)

export class Dokunmatik {
  constructor(sahne, dokununca) {
    this.sahne = sahne;
    this.dokununca = dokununca;
    this.vektor = { x: 0, y: 0 };
    this.aktif = null;

    // Joystick görselleri (kameraya sabit)
    this.taban = sahne.add.circle(0, 0, YARICAP, 0xffffff, 0.18).setStrokeStyle(2, 0xffffff, 0.5);
    this.topuz = sahne.add.circle(0, 0, 12, 0xffffff, 0.55).setStrokeStyle(2, 0x1d1626, 0.6);
    for (const g of [this.taban, this.topuz]) g.setScrollFactor(0).setDepth(9000).setVisible(false);

    sahne.input.addPointer(1); // ikinci parmak için
    sahne.input.on("pointerdown", (p) => this._bas(p));
    sahne.input.on("pointermove", (p) => this._surukle(p));
    sahne.input.on("pointerup", (p) => this._birak(p));
    sahne.input.on("pointerupoutside", (p) => this._birak(p));

    this.tuslar = sahne.input.keyboard?.addKeys("UP,DOWN,LEFT,RIGHT,W,A,S,D", false); // false: yazı kutularında W A S D yazılabilsin
  }

  _bas(p) {
    if (this.aktif !== null) return;
    this.aktif = p.id;
    this.bas = { x: p.x, y: p.y, zaman: this.sahne.time.now };
    this.joystickModu = false;
  }

  _surukle(p) {
    if (p.id !== this.aktif || !p.isDown) return;
    const dx = p.x - this.bas.x, dy = p.y - this.bas.y;
    const d = Math.hypot(dx, dy);
    if (!this.joystickModu && d > 10) {
      this.joystickModu = true;
      this.taban.setPosition(this.bas.x, this.bas.y).setVisible(true);
      this.topuz.setVisible(true);
    }
    if (this.joystickModu) {
      const k = Math.min(d, YARICAP) / (d || 1);
      this.topuz.setPosition(this.bas.x + dx * k, this.bas.y + dy * k);
      const guc = Math.min(1, d / YARICAP);
      this.vektor = { x: (dx / (d || 1)) * guc, y: (dy / (d || 1)) * guc };
    }
  }

  _birak(p) {
    if (p.id !== this.aktif) return;
    if (!this.joystickModu && this.sahne.time.now - this.bas.zaman < 450) this.dokununca(p.worldX, p.worldY);
    this.aktif = null;
    this.joystickModu = false;
    this.vektor = { x: 0, y: 0 };
    this.taban.setVisible(false);
    this.topuz.setVisible(false);
  }

  // Joystick + klavye birleşik yön vektörü
  yon() {
    const t = this.tuslar;
    if (t && document.activeElement?.tagName !== "INPUT") {
      const x = (t.RIGHT.isDown || t.D.isDown ? 1 : 0) - (t.LEFT.isDown || t.A.isDown ? 1 : 0);
      const y = (t.DOWN.isDown || t.S.isDown ? 1 : 0) - (t.UP.isDown || t.W.isDown ? 1 : 0);
      if (x || y) { const d = Math.hypot(x, y); return { x: x / d, y: y / d }; }
    }
    return this.vektor;
  }
}

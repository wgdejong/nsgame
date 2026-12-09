// Ronde schermknoppen voor touch-apparaten (multi-touch).

import { fixed, txt } from '../utils/helpers.js';

export class TouchControls {
  /** defs: [{ key, x, y, r, label, color }] */
  constructor(scene, defs) {
    this.scene = scene;
    this.state = {};
    this.pressed = {};
    this.buttons = {};
    scene.input.addPointer(3);
    defs.forEach((d) => this.add(d));
    scene.input.on('pointerup', (p) => this.releasePointer(p));
  }

  add({ key, x, y, r = 70, label, color = 0xffffff }) {
    const scene = this.scene;
    const c = scene.add.container(x, y).setDepth(900);
    const g = scene.add.graphics();
    const t = txt(scene, 0, 0, label, { fontSize: `${Math.round(r * 0.4)}px`, fontStyle: 'bold', align: 'center' }).setOrigin(0.5);
    c.add([g, t]);
    c.setSize(r * 2, r * 2);
    c.setInteractive(new Phaser.Geom.Circle(r, r, r), Phaser.Geom.Circle.Contains);
    const b = { c, g, r, color, pid: null };
    this.draw(b, false);
    c.on('pointerdown', (p) => {
      b.pid = p.id;
      this.state[key] = true;
      this.pressed[key] = true;
      this.draw(b, true);
    });
    c.on('pointerout', (p) => {
      if (b.pid === p.id) this.release(key);
    });
    fixed(c);
    this.buttons[key] = b;
  }

  draw(b, down) {
    b.g.clear();
    b.g.fillStyle(b.color, down ? 0.45 : 0.2).fillCircle(0, 0, b.r);
    b.g.lineStyle(4, 0xffffff, down ? 1 : 0.6).strokeCircle(0, 0, b.r);
  }

  release(key) {
    const b = this.buttons[key];
    this.state[key] = false;
    if (b) {
      b.pid = null;
      this.draw(b, false);
    }
  }

  releasePointer(p) {
    for (const [key, b] of Object.entries(this.buttons)) {
      if (b.pid === p.id) this.release(key);
    }
  }

  isDown(key) {
    return !!this.state[key];
  }

  /** true als de knop sinds de vorige aanroep is ingedrukt. */
  justPressed(key) {
    const v = !!this.pressed[key];
    this.pressed[key] = false;
    return v;
  }

  setVisible(key, visible) {
    const b = this.buttons[key];
    if (!b) return;
    b.c.setVisible(visible);
    if (!visible) this.release(key);
  }
}

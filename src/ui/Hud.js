// Klein informatiepaneel linksboven: tekstregels en balkjes.

import { txt } from '../utils/helpers.js';

const ROW_H = 34;

export class Hud {
  /** rows: [{ key, label, type: 'text' | 'bar', color }] */
  constructor(scene, rows, { x = 16, y = 16, w = 300 } = {}) {
    this.scene = scene;
    this.items = {};
    const h = rows.length * ROW_H + 18;
    this.objects = [];
    const track = (o) => {
      this.objects.push(o);
      return o;
    };
    const bg = track(scene.add.graphics().setScrollFactor(0).setDepth(800));
    bg.fillStyle(0x0b1433, 0.65).fillRoundedRect(x, y, w, h, 14);
    bg.lineStyle(2, 0xffffff, 0.35).strokeRoundedRect(x, y, w, h, 14);

    rows.forEach((r, i) => {
      const ry = y + 12 + i * ROW_H;
      track(txt(this.scene, x + 14, ry + 2, r.label, { fontSize: '20px', color: '#c9d6ff' }).setScrollFactor(0).setDepth(801));
      if (r.type === 'bar') {
        const g = track(scene.add.graphics().setScrollFactor(0).setDepth(801));
        this.items[r.key] = { type: 'bar', g, x: x + 120, y: ry + 6, w: w - 140, color: r.color ?? 0x4cd964, value: -1 };
        this.set(r.key, 1);
      } else {
        const t = track(txt(this.scene, x + 120, ry + 1, '', { fontSize: '22px', fontStyle: 'bold' }).setScrollFactor(0).setDepth(801));
        this.items[r.key] = { type: 'text', t };
      }
    });
  }

  fadeOut(duration = 400) {
    this.scene.tweens.add({ targets: this.objects, alpha: 0, duration });
  }

  set(key, value) {
    const it = this.items[key];
    if (!it) return;
    if (it.type === 'text') {
      if (it.t.text !== value) it.t.setText(value);
      return;
    }
    const v = Phaser.Math.Clamp(value, 0, 1);
    if (Math.abs(v - it.value) < 0.002) return;
    it.value = v;
    const color = typeof it.color === 'function' ? it.color(v) : it.color;
    it.g.clear();
    it.g.fillStyle(0x000000, 0.5).fillRoundedRect(it.x, it.y, it.w, 18, 9);
    if (v > 0) it.g.fillStyle(color).fillRoundedRect(it.x, it.y, Math.max(18, it.w * v), 18, 9);
    it.g.lineStyle(2, 0xffffff, 0.6).strokeRoundedRect(it.x, it.y, it.w, 18, 9);
  }
}

/** Groen → oranje → rood afhankelijk van een waarde 0..1 (1 = goed). */
export function healthColor(v) {
  if (v > 0.66) return 0x4cd964;
  if (v > 0.33) return 0xffb020;
  return 0xff4040;
}

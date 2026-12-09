// Achtergrond, sneeuw en kerstverlichting die door meerdere scènes gedeeld worden.

import { W, H } from '../config.js';

/** Nachtlucht met sterren en maan, vast op het scherm. */
export function addSky(scene) {
  scene.add.image(0, 0, 'sky').setOrigin(0).setDisplaySize(W, H).setScrollFactor(0).setDepth(-100);
  for (let i = 0; i < 90; i++) {
    const s = scene.add
      .circle(Math.random() * W, Math.random() * H * 0.55, Math.random() * 1.4 + 0.4, 0xffffff, Math.random() * 0.6 + 0.3)
      .setScrollFactor(0)
      .setDepth(-99);
    if (i % 6 === 0) {
      scene.tweens.add({ targets: s, alpha: 0.1, duration: 800 + Math.random() * 1600, yoyo: true, repeat: -1 });
    }
  }
  const moonX = W * 0.82;
  scene.add.image(moonX, 110, 'glow').setScale(2.4).setAlpha(0.25).setScrollFactor(0).setDepth(-98);
  scene.add.image(moonX, 110, 'moon').setScrollFactor(0).setDepth(-97);
}

/** Glooiende besneeuwde heuvels als parallax-laag. */
export function addHills(scene, { sf = 0.2, baseY = 470, amp = 60, color = 0x7d93c4, width = W, seed = 1, depth = -90 } = {}) {
  const g = scene.add.graphics().setScrollFactor(sf).setDepth(depth);
  const pts = [{ x: 0, y: H }];
  for (let x = 0; x <= width + 40; x += 40) {
    const y = baseY - amp * (0.5 + 0.3 * Math.sin(x * 0.0035 + seed) + 0.2 * Math.sin(x * 0.011 + seed * 3));
    pts.push({ x, y });
  }
  pts.push({ x: width + 40, y: H });
  g.fillStyle(color).fillPoints(pts, true);
  return g;
}

/** Vallende sneeuw over het hele scherm. */
export function addSnow(scene, { depth = 60, frequency = 45 } = {}) {
  const e = scene.add.particles(0, 0, 'flake', {
    x: { min: -60, max: W + 60 },
    y: -20,
    lifespan: 15000,
    speedY: { min: 50, max: 110 },
    speedX: { min: -30, max: 20 },
    scale: { min: 0.25, max: 0.8 },
    alpha: { min: 0.5, max: 1 },
    frequency,
    quantity: 1,
  });
  e.setScrollFactor(0).setDepth(depth);
  if (e.fastForward) e.fastForward(12000, 50);
  return e;
}

const LIGHT_COLORS = [0xff3b3b, 0x3bff6b, 0xffd23b, 0x3bb4ff, 0xff5bf0];

/** Snoeren met knipperende kerstlampjes. */
export class LightString {
  constructor(scene) {
    this.scene = scene;
    this.bulbs = [];
    this.phase = 0;
    this.count = 0;
    scene.time.addEvent({ delay: 450, loop: true, callback: () => this.tick() });
  }

  /** points: [[x,y], [x,y], ...] in wereldcoördinaten van de laag. */
  addPath(points, { sf = 1, depth = 5, spacing = 22, sag = 7, scale = 1 } = {}) {
    const wire = this.scene.add.graphics().setScrollFactor(sf).setDepth(depth);
    wire.lineStyle(1.5, 0x1b2a1b, 0.9);
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.max(1, Math.round(len / (spacing * scale)));
      const at = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag * scale];
      wire.beginPath();
      wire.moveTo(x1, y1);
      for (let k = 1; k <= 16; k++) {
        const [x, y] = at(k / 16);
        wire.lineTo(x, y);
      }
      wire.strokePath();
      for (let k = 0; k < n; k++) {
        const [x, y] = at((k + 0.5) / n);
        const color = LIGHT_COLORS[this.count % LIGHT_COLORS.length];
        const glow = this.scene.add
          .image(x, y + 3 * scale, 'glow')
          .setTint(color)
          .setScale(0.3 * scale)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setScrollFactor(sf)
          .setDepth(depth);
        const bulb = this.scene.add.circle(x, y + 3 * scale, 3.2 * scale, color).setScrollFactor(sf).setDepth(depth);
        this.bulbs.push({ bulb, glow, group: this.count % 3 });
        this.count++;
      }
    }
  }

  tick() {
    this.phase = (this.phase + 1) % 3;
    for (const b of this.bulbs) {
      const on = b.group !== this.phase;
      b.bulb.setAlpha(on ? 1 : 0.35);
      b.glow.setAlpha(on ? 0.8 : 0.1);
    }
  }
}

/** Lampjes langs de dakrand van een gegenereerd huis (origin 0.5,1). */
export function lightsOnHouse(lights, key, x, baseY, scale, opts) {
  const tw = key === 'martinHouse' ? 520 : 300;
  const th = key === 'martinHouse' ? 380 : 300;
  const roof = key === 'martinHouse' ? [[14, 166], [260, 28], [506, 166]] : [[14, 136], [150, 38], [286, 136]];
  const pts = roof.map(([px, py]) => [x + (px - tw / 2) * scale, baseY - (th - py) * scale]);
  lights.addPath(pts, { ...opts, scale });
}

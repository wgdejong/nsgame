// Vuurwerk in de lucht, inclusief een vuurwerk-versie van het Equinix-logo.
// Alles staat vast op het scherm (scrollFactor 0).

import { W, H } from '../config.js';
import { audio } from '../audio/AudioManager.js';
import { txt, tweenP, waitP } from '../utils/helpers.js';

const DEPTH = 940;
const ADD = Phaser.BlendModes.ADD;
const EQUINIX_RED = 0xed1c24;
const COLORS = [0xff3b3b, 0x3bff6b, 0xffd23b, 0x3bb4ff, 0xff5bf0, 0xffffff, 0xff9a3b];

// Omtrek van het Equinix-beeldmerk (nagetekend uit het aangeleverde logo).
// Coördinaten in de oorspronkelijke afbeelding; midden ≈ (956, 265).
const EQUINIX_MARK = [
  [956, 10], [1034, 38], [1034, 446], [1086, 429], [1086, 57], [1242, 111], [1242, 374],
  [1294, 356], [1294, 129], [1347, 147], [1347, 393], [1190, 447], [1190, 147], [1138, 129],
  [1138, 466], [982, 520], [982, 74], [956, 65], [930, 74], [930, 520], [774, 466],
  [774, 129], [721, 147], [721, 447], [566, 393], [566, 147], [618, 129], [618, 356],
  [670, 374], [670, 111], [826, 57], [826, 429], [878, 446], [878, 38],
];
const MARK_CX = 956;
const MARK_CY = 265;

const rand = (a, b) => a + Math.random() * (b - a);

export class Fireworks {
  constructor(scene) {
    this.scene = scene;
    this.timer = null;
  }

  /** Eén vuurpijl die omhoog gaat en uiteenspat. */
  rocket(x, y, color = Phaser.Utils.Array.GetRandom(COLORS)) {
    const s = this.scene;
    audio.whistle();
    const head = s.add
      .image(x, H + 10, 'glow')
      .setTint(0xfff3c0)
      .setScale(0.1)
      .setBlendMode(ADD)
      .setScrollFactor(0)
      .setDepth(DEPTH + 1);
    const trail = s.add.particles(0, 0, 'glow', {
      follow: head,
      tint: 0xffc46b,
      scale: { start: 0.07, end: 0 },
      alpha: { start: 0.8, end: 0 },
      speedY: { min: 20, max: 60 },
      speedX: { min: -10, max: 10 },
      lifespan: 450,
      frequency: 15,
      blendMode: 'ADD',
    });
    trail.setScrollFactor(0).setDepth(DEPTH);
    s.tweens.add({
      targets: head,
      y,
      x: x + rand(-40, 40),
      duration: rand(850, 1150),
      ease: 'Quad.out',
      onComplete: () => {
        this.burst(head.x, head.y, color);
        head.destroy();
        trail.stop();
        s.time.delayedCall(600, () => trail.destroy());
      },
    });
  }

  burst(x, y, color) {
    const s = this.scene;
    audio.boom();
    const flash = s.add.image(x, y, 'glow').setTint(color).setScale(1.4).setAlpha(0.7).setBlendMode(ADD).setScrollFactor(0).setDepth(DEPTH);
    s.tweens.add({ targets: flash, alpha: 0, scale: 2, duration: 400, onComplete: () => flash.destroy() });
    const e = s.add.particles(x, y, 'glow', {
      speed: { min: 60, max: 330 },
      angle: { min: 0, max: 360 },
      gravityY: 90,
      scale: { start: 0.13, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 900, max: 1600 },
      tint: [color, color, 0xffffff],
      blendMode: 'ADD',
      emitting: false,
    });
    e.setScrollFactor(0).setDepth(DEPTH);
    e.explode(80);
    s.time.delayedCall(1800, () => e.destroy());
  }

  /** Blijft willekeurige vuurpijlen afschieten, buiten de gegeven zone. */
  startShow({ avoid = null } = {}) {
    const fire = () => {
      let x = rand(80, W - 80);
      if (avoid && x > avoid.x1 && x < avoid.x2) x = rand(avoid.x2, W - 80);
      this.rocket(x, rand(70, 280));
      this.timer = this.scene.time.delayedCall(rand(450, 900), fire);
    };
    fire();
  }

  stopShow() {
    if (this.timer) this.timer.remove();
    this.timer = null;
  }

  /**
   * Het Equinix-beeldmerk als vuurwerk: vonken vliegen naar de omtrek,
   * het logo licht op met de tekst "Equinix Kerstcadeau" en valt daarna uiteen.
   */
  async logo(cx, cy, scale = 0.45, hold = 7000) {
    const s = this.scene;
    const pts = EQUINIX_MARK.map(([x, y]) => ({ x: cx + (x - MARK_CX) * scale, y: cy + (y - MARK_CY) * scale }));

    // Punten langs de omtrek
    const samples = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 9));
      for (let k = 0; k < steps; k++) samples.push({ x: a.x + ((b.x - a.x) * k) / steps, y: a.y + ((b.y - a.y) * k) / steps });
    }

    // Vuurpijl naar het midden
    audio.whistle();
    const head = s.add.image(cx, H + 10, 'glow').setTint(0xffffff).setScale(0.14).setBlendMode(ADD).setScrollFactor(0).setDepth(DEPTH + 2);
    await tweenP(s, { targets: head, y: cy, duration: 1000, ease: 'Quad.out' });
    head.destroy();
    audio.boom();
    audio.boom();
    const flash = s.add.image(cx, cy, 'glow').setScale(3).setAlpha(0.9).setBlendMode(ADD).setScrollFactor(0).setDepth(DEPTH);
    s.tweens.add({ targets: flash, alpha: 0, scale: 5, duration: 700, onComplete: () => flash.destroy() });

    // Vonken vliegen naar het logo
    const sparks = samples.map((p) => {
      const im = s.add
        .image(cx, cy, 'glow')
        .setTint(Math.random() < 0.15 ? 0xffffff : EQUINIX_RED)
        .setScale(0.07)
        .setAlpha(0)
        .setBlendMode(ADD)
        .setScrollFactor(0)
        .setDepth(DEPTH + 1);
      s.tweens.add({ targets: im, x: p.x, y: p.y, alpha: 1, duration: rand(600, 1000), ease: 'Cubic.out' });
      return im;
    });

    // Gevulde vorm + tekst
    const fill = s.add.graphics().setScrollFactor(0).setDepth(DEPTH);
    fill.fillStyle(EQUINIX_RED, 1).fillPoints(pts, true);
    fill.setAlpha(0);
    s.tweens.add({ targets: fill, alpha: 0.92, delay: 900, duration: 500 });

    const markBottom = cy + (520 - MARK_CY) * scale;
    const name = txt(s, cx, markBottom + 38, 'EQUINIX', { fontSize: '44px', color: '#ffffff' })
      .setOrigin(0.5)
      .setShadow(0, 0, '#ffffff', 12, false, true)
      .setScrollFactor(0)
      .setDepth(DEPTH + 2)
      .setAlpha(0);
    if (name.setLetterSpacing) name.setLetterSpacing(18);
    const sub = txt(s, cx, markBottom + 88, 'Kerstcadeau', { fontSize: '36px', fontStyle: 'bold italic', color: '#ffd23b' })
      .setOrigin(0.5)
      .setStroke('#7a1010', 6)
      .setShadow(0, 0, '#ffd23b', 14, true, true)
      .setScrollFactor(0)
      .setDepth(DEPTH + 2)
      .setAlpha(0);
    s.tweens.add({ targets: [name, sub], alpha: 1, delay: 1200, duration: 600 });
    s.tweens.add({ targets: sub, scale: { from: 0.6, to: 1 }, delay: 1200, duration: 700, ease: 'Back.out' });

    // Twinkelen
    const twinkle = s.time.addEvent({
      delay: 110,
      loop: true,
      callback: () => {
        for (let i = 0; i < 18; i++) {
          const sp = Phaser.Utils.Array.GetRandom(sparks);
          sp.setAlpha(rand(0.3, 1)).setScale(rand(0.04, 0.1));
        }
      },
    });

    await waitP(s, hold);

    // Uiteenvallen
    twinkle.remove();
    sparks.forEach((sp) =>
      s.tweens.add({ targets: sp, y: sp.y + rand(60, 160), x: sp.x + rand(-20, 20), alpha: 0, duration: rand(1200, 1900), ease: 'Quad.in' }),
    );
    await tweenP(s, { targets: [fill, name, sub], alpha: 0, duration: 1200 });
    sparks.forEach((sp) => sp.destroy());
    fill.destroy();
    name.destroy();
    sub.destroy();
  }
}

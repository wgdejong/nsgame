// Scorescherm met puntenoverzicht, sterren en highscore.

import { W, H, COLORS, STORAGE } from '../config.js';
import { audio } from '../audio/AudioManager.js';
import { addSky, addSnow } from '../gfx/environment.js';
import { addTopBar } from '../ui/TopBar.js';
import { makeButton } from '../ui/Button.js';
import { txt, storage } from '../utils/helpers.js';
import { computeScore, newRun } from '../utils/scoring.js';

export class ScoreScene extends Phaser.Scene {
  constructor() {
    super('Score');
  }

  init(data) {
    this.run = data && data.run ? data.run : newRun();
  }

  create() {
    this.cameras.main.fadeIn(400, 0, 0, 0);
    addSky(this);
    addSnow(this, { depth: 5 });

    const { rows, total, stars } = computeScore(this.run);
    const best = parseInt(storage.get(STORAGE.highscore, '0'), 10) || 0;
    const isRecord = total > best;
    if (isRecord) storage.set(STORAGE.highscore, total);

    const panel = this.add.graphics().setDepth(10);
    panel.fillStyle(0x0b1433, 0.88).fillRoundedRect(W / 2 - 430, 50, 860, 640, 28);
    panel.lineStyle(5, COLORS.orange).strokeRoundedRect(W / 2 - 430, 50, 860, 640, 28);

    txt(this, W / 2, 110, 'Bezorging voltooid!', { fontSize: '50px', fontStyle: 'bold', color: '#ffd36b' })
      .setOrigin(0.5)
      .setStroke('#c8102e', 8)
      .setDepth(11);

    // sterren
    for (let i = 0; i < 3; i++) {
      const s = txt(this, W / 2 + (i - 1) * 80, 182, '★', {
        fontSize: '72px',
        color: i < stars ? '#ffd23b' : '#3a4870',
      })
        .setOrigin(0.5)
        .setDepth(11)
        .setScale(0);
      this.tweens.add({
        targets: s,
        scale: 1,
        delay: 300 + i * 250,
        duration: 400,
        ease: 'Back.out',
        onStart: () => i < stars && audio.pop(),
      });
    }

    // regels
    const left = W / 2 - 380;
    const right = W / 2 + 380;
    rows.forEach((r, i) => {
      const y = 260 + i * 66;
      const delay = 900 + i * 350;
      const label = txt(this, left, y, r.label, { fontSize: '28px', fontStyle: 'bold' }).setDepth(11).setAlpha(0);
      const detail = txt(this, left, y + 32, r.detail, { fontSize: '19px', color: '#c9d6ff' }).setDepth(11).setAlpha(0);
      const pts = txt(this, right, y + 8, '0', { fontSize: '34px', fontStyle: 'bold', color: '#ffe08a' })
        .setOrigin(1, 0)
        .setDepth(11)
        .setAlpha(0);
      this.tweens.add({ targets: [label, detail, pts], alpha: 1, delay, duration: 300 });
      this.tweens.addCounter({
        from: 0,
        to: r.points,
        delay,
        duration: 600,
        onUpdate: (tw) => pts.setText(String(Math.round(tw.getValue()))),
        onComplete: () => audio.click(),
      });
    });

    const lineY = 260 + rows.length * 66 + 6;
    const line = this.add.graphics().setDepth(11);
    line.lineStyle(3, 0xffffff, 0.5).lineBetween(left, lineY, right, lineY);

    const totalDelay = 900 + rows.length * 350 + 300;
    const tl = txt(this, left, lineY + 14, 'Totaal', { fontSize: '36px', fontStyle: 'bold' }).setDepth(11).setAlpha(0);
    const tv = txt(this, right, lineY + 10, '0', { fontSize: '44px', fontStyle: 'bold', color: '#4cd964' })
      .setOrigin(1, 0)
      .setDepth(11)
      .setAlpha(0);
    this.tweens.add({ targets: [tl, tv], alpha: 1, delay: totalDelay, duration: 300 });
    this.tweens.addCounter({
      from: 0,
      to: total,
      delay: totalDelay,
      duration: 900,
      onUpdate: (tw) => tv.setText(String(Math.round(tw.getValue()))),
      onComplete: () => {
        audio.success();
        const msg = isRecord ? 'Nieuw record!' : `Beste score: ${best}`;
        const rec = txt(this, W / 2, lineY + 34, msg, {
          fontSize: '26px',
          fontStyle: 'bold',
          color: isRecord ? '#ff7bd5' : '#c9d6ff',
        })
          .setOrigin(0.5)
          .setDepth(11)
          .setScale(0);
        this.tweens.add({ targets: rec, scale: 1, duration: 400, ease: 'Back.out' });
      },
    });

    makeButton(this, W / 2 - 160, 636, 'Nog een keer', () => this.go('Drive'), { w: 270, h: 62, fontSize: 26 }).setDepth(12);
    makeButton(this, W / 2 + 160, 636, 'Menu', () => this.go('Menu'), { w: 270, h: 62, fontSize: 26, fill: COLORS.blue }).setDepth(12);

    this.input.keyboard.on('keydown-ENTER', () => this.go('Drive'));
    addTopBar(this);
  }

  go(key) {
    if (this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(420, () => this.scene.start(key));
  }
}

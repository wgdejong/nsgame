import { COLORS } from '../config.js';
import { audio } from '../audio/AudioManager.js';
import { txt } from '../utils/helpers.js';

/** Afgeronde knop met tekst. Geeft een container terug. */
export function makeButton(scene, x, y, label, onClick, { w = 280, h = 68, fill = COLORS.orange, fontSize = 28 } = {}) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const hoverFill = Phaser.Display.Color.IntegerToColor(fill).lighten(12).color;
  const draw = (hover) => {
    g.clear();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2 + 3, -h / 2 + 6, w, h, 20);
    g.fillStyle(hover ? hoverFill : fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    g.fillStyle(0xffffff, 0.18).fillRoundedRect(-w / 2 + 6, -h / 2 + 5, w - 12, h * 0.38, 14);
    g.lineStyle(3, 0xffffff, 0.95).strokeRoundedRect(-w / 2, -h / 2, w, h, 20);
  };
  draw(false);
  const t = txt(scene, 0, 0, label, { fontSize: `${fontSize}px`, fontStyle: 'bold' })
    .setOrigin(0.5)
    .setShadow(0, 2, '#000000', 3, false, true);
  c.add([g, t]);
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => draw(true));
  c.on('pointerout', () => {
    draw(false);
    c.setScale(1);
  });
  c.on('pointerdown', () => c.setScale(0.95));
  c.on('pointerup', () => {
    c.setScale(1);
    audio.click();
    onClick();
  });
  c.label = t;
  return c;
}

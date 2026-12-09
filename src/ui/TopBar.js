// Geluid aan/uit en volledig scherm, rechtsboven in elke scène.

import { W } from '../config.js';
import { audio } from '../audio/AudioManager.js';
import { fixed } from '../utils/helpers.js';

function iconButton(scene, x, y, draw, onClick) {
  const c = scene.add.container(x, y).setDepth(1000);
  const g = scene.add.graphics();
  c.add(g);
  c.setSize(64, 64);
  c.setInteractive({ useHandCursor: true });
  const redraw = () => {
    g.clear();
    g.fillStyle(0x0b1433, 0.6).fillCircle(0, 0, 28);
    g.lineStyle(2.5, 0xffffff, 0.9).strokeCircle(0, 0, 28);
    draw(g);
  };
  redraw();
  c.on('pointerup', () => {
    onClick();
    redraw();
  });
  fixed(c);
  return { c, redraw };
}

function drawSpeaker(g) {
  g.fillStyle(0xffffff);
  g.fillRect(-13, -6, 8, 12);
  g.fillTriangle(-6, -6, 4, -14, 4, 14);
  g.fillTriangle(-6, -6, -6, 6, 4, 14);
  g.lineStyle(3, 0xffffff);
  if (audio.muted) {
    g.lineBetween(8, -7, 18, 7);
    g.lineBetween(18, -7, 8, 7);
  } else {
    g.beginPath();
    g.arc(4, 0, 9, -0.8, 0.8);
    g.strokePath();
    g.beginPath();
    g.arc(4, 0, 15, -0.8, 0.8);
    g.strokePath();
  }
}

function drawFullscreen(g) {
  g.lineStyle(3, 0xffffff);
  const s = 11;
  const l = 6;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.lineBetween(sx * s, sy * s, sx * s - sx * l, sy * s);
    g.lineBetween(sx * s, sy * s, sx * s, sy * s - sy * l);
  }
}

export function addTopBar(scene) {
  const mute = iconButton(scene, W - 46, 44, drawSpeaker, () => audio.toggleMute());
  if (scene.sys.game.device.fullscreen.available) {
    iconButton(scene, W - 116, 44, drawFullscreen, () => scene.scale.toggleFullscreen());
  }
  scene.input.keyboard?.on('keydown-M', () => {
    audio.toggleMute();
    mute.redraw();
  });
}

import { W, H } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { DriveScene } from './scenes/DriveScene.js';
import { DeliveryScene } from './scenes/DeliveryScene.js';
import { ScoreScene } from './scenes/ScoreScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#0b1433',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: {
    activePointers: 4,
  },
  render: {
    antialias: true,
    roundPixels: false,
  },
  scene: [BootScene, MenuScene, DriveScene, DeliveryScene, ScoreScene],
};

window.game = new Phaser.Game(config);

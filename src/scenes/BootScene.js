import { W, H } from '../config.js';
import { generateTextures } from '../gfx/textures.js';
import { audio } from '../audio/AudioManager.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    this.add.text(W / 2, H / 2, 'Laden…', { fontSize: '32px', color: '#ffffff' }).setOrigin(0.5);
    generateTextures(this);
    audio.init(this.game);
    this.scene.start('Menu');
  }
}

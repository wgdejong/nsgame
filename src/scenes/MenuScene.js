// Startscherm met rijdende truck, uitleg en highscore.

import { W, H, COLORS, STORAGE, VERSION, BUILD } from '../config.js';
import { audio } from '../audio/AudioManager.js';
import { createTruck, TRUCK } from '../objects/Truck.js';
import { addSky, addHills, addSnow, LightString, lightsOnHouse } from '../gfx/environment.js';
import { addTopBar } from '../ui/TopBar.js';
import { makeButton } from '../ui/Button.js';
import { txt, storage, isTouch } from '../utils/helpers.js';

const ROAD_Y = 610;

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.cameras.main.fadeIn(400, 0, 0, 0);
    const lights = new LightString(this);
    addSky(this);
    addHills(this, { sf: 0, baseY: 470, amp: 70, color: 0x5b6f9e, seed: 2, depth: -95 });

    // huizenrij
    const base = 560;
    const g = this.add.graphics().setDepth(-60);
    g.fillStyle(0xdfe8f5).fillRect(0, base - 4, W, H);
    [150, 520, 890, 1240].forEach((x, i) => {
      const key = `house${i % 3}`;
      this.add.image(x, base, key).setOrigin(0.5, 1).setScale(0.85).setDepth(-58);
      lightsOnHouse(lights, key, x, base, 0.85, { depth: -57 });
    });
    [335, 705, 1065].forEach((x) => this.add.image(x, base + 6, 'tree').setOrigin(0.5, 1).setScale(0.75).setDepth(-59));

    // weg
    const road = this.add.graphics().setDepth(5);
    road.fillStyle(0xe9f1fb).fillRect(0, ROAD_Y, W, H - ROAD_Y);
    road.fillStyle(0x454b57).fillRect(0, ROAD_Y, W, 26);
    road.lineStyle(3, 0xffffff, 0.7).lineBetween(0, ROAD_Y, W, ROAD_Y);
    road.fillStyle(0xffffff);
    for (let x = 20; x < W; x += 55) road.fillCircle(x, ROAD_Y + 30, 8 + (x % 3) * 3);

    // rijdende truck
    this.truck = createTruck(this, -300, ROAD_Y - TRUCK.groundY, { wheels: true });
    this.truck.container.setDepth(10);

    addSnow(this);

    // titel
    const title = txt(this, W / 2, 112, 'Kerstpakket voor Martin', {
      fontSize: '76px',
      fontStyle: 'bold',
      color: '#ffffff',
    })
      .setOrigin(0.5)
      .setStroke('#c8102e', 12)
      .setShadow(0, 6, '#000000', 8, true, true)
      .setDepth(100);
    this.tweens.add({ targets: title, y: 120, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    txt(this, W / 2, 190, 'Rijd door de sneeuw, parkeer netjes en bezorg het cadeau heelhuids!', {
      fontSize: '26px',
      color: '#ffe08a',
      fontStyle: 'bold',
    })
      .setOrigin(0.5)
      .setStroke('#0b1433', 6)
      .setDepth(100);

    makeButton(this, W / 2, 290, 'Start ▶', () => this.startGame(), { w: 300, h: 80, fontSize: 36 }).setDepth(100);
    makeButton(this, W / 2, 385, 'Hoe speel je?', () => this.toggleHelp(), { w: 260, h: 58, fontSize: 24, fill: COLORS.blue }).setDepth(100);

    const best = parseInt(storage.get(STORAGE.highscore, '0'), 10) || 0;
    if (best > 0) {
      txt(this, W / 2, 448, `Beste score: ${best}`, { fontSize: '24px', fontStyle: 'bold' })
        .setOrigin(0.5)
        .setStroke('#0b1433', 5)
        .setDepth(100);
    }

    txt(this, W - 16, H - 12, `v${VERSION} · build ${BUILD}`, { fontSize: '18px', color: '#3a4870' })
      .setOrigin(1, 1)
      .setDepth(100);

    this.buildHelp();
    addTopBar(this);

    this.input.keyboard.on('keydown-ENTER', () => this.startGame());
    this.input.keyboard.on('keydown-SPACE', () => this.startGame());

    audio.startMusic();
  }

  buildHelp() {
    const touch = isTouch(this);
    const lines = touch
      ? [
          '1.  Rijden: houd GAS (rechts) en REM (links) ingedrukt.',
          '2.  Rustig over de drempels, anders raakt het pakket beschadigd.',
          '3.  Stop zo precies mogelijk in het gele vak bij Martin.',
          '4.  Tik op "Laadklep openen" om de pallet uit te laden.',
          '5.  ◀ ▶ rijden met de pompwagen, ▲ ▼ van baan wisselen.',
          '6.  Ontwijk fiets, slee en sneeuwpop en ga rustig over de stoeprand.',
        ]
      : [
          '1.  Rijden: → / D is gas, ← / A is remmen en achteruit. H = toeteren.',
          '2.  Rustig over de drempels, anders raakt het pakket beschadigd.',
          '3.  Stop zo precies mogelijk in het gele vak bij Martin.',
          '4.  Spatie of de knop opent de laadklep.',
          '5.  Pompwagen: ← → rijden, ↑ ↓ van baan wisselen.',
          '6.  Ontwijk fiets, slee en sneeuwpop en ga rustig over de stoeprand.',
        ];
    const c = this.add.container(W / 2, H / 2).setDepth(500).setVisible(false);
    const bg = this.add.graphics();
    bg.fillStyle(0x0b1433, 0.95).fillRoundedRect(-480, -230, 960, 460, 24);
    bg.lineStyle(4, COLORS.orange).strokeRoundedRect(-480, -230, 960, 460, 24);
    const head = txt(this, 0, -195, 'Hoe speel je?', { fontSize: '38px', fontStyle: 'bold', color: '#ffd36b' }).setOrigin(0.5);
    const body = txt(this, -440, -140, lines.join('\n'), { fontSize: '23px', lineSpacing: 14, wordWrap: { width: 880 } });
    const pts = txt(this, 0, 120, 'Punten voor: netjes parkeren · snel rijden · snel bezorgen · pakket heel houden', {
      fontSize: '20px',
      color: '#c9d6ff',
    }).setOrigin(0.5);
    const close = makeButton(this, 0, 180, 'Sluiten', () => this.toggleHelp(), { w: 200, h: 54, fontSize: 24 });
    c.add([bg, head, body, pts, close]);
    this.help = c;
  }

  toggleHelp() {
    this.help.setVisible(!this.help.visible);
  }

  startGame() {
    if (this.starting || this.help.visible) return;
    this.starting = true;
    audio.resume();
    audio.horn();
    this.cameras.main.fadeOut(450, 0, 0, 0);
    this.time.delayedCall(470, () => this.scene.start('Drive'));
  }

  update(time, deltaMs) {
    const dt = deltaMs / 1000;
    const c = this.truck.container;
    const v = 260;
    c.x += v * dt;
    if (c.x > W + 300) c.x = -300;
    c.y = ROAD_Y - TRUCK.groundY + Math.sin(time * 0.02) * 0.8;
    const spin = (v * dt) / TRUCK.wheelRadius;
    this.truck.wheelR.rotation += spin;
    this.truck.wheelF.rotation += spin;
  }
}

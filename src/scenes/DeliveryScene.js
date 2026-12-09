// Deel 2: met de pompwagen het cadeau naar de voordeur brengen,
// obstakels ontwijken, en daarna het feest bij Martin.

import { W, H, COLORS } from '../config.js';
import { audio } from '../audio/AudioManager.js';
import { createTruck, TRUCK } from '../objects/Truck.js';
import { createPresent } from '../objects/Present.js';
import { createMartin } from '../objects/Martin.js';
import { createRack } from '../objects/Rack.js';
import { Fireworks } from '../gfx/fireworks.js';
import { addSky, addHills, addSnow, LightString, lightsOnHouse } from '../gfx/environment.js';
import { addTopBar } from '../ui/TopBar.js';
import { TouchControls } from '../ui/TouchControls.js';
import { Hud, healthColor } from '../ui/Hud.js';
import { makeButton } from '../ui/Button.js';
import { txt, fixed, tweenP, waitP, fmtTime, isTouch } from '../utils/helpers.js';
import { newRun } from '../utils/scoring.js';

const WORLD_W = 3150;
const FACADE_Y = 480;
const LANES = [530, 600, 670];
const CURB_X = 640;
const EDGE_X = 1180;
const HX = 2800; // midden van de voordeur (ruim 550 px vrij na het laatste obstakel)
const HOUSE_SCALE = 1.25;
const ARRIVE_FRONT = HX - 80;

const MAX_V = 250;
const ACCEL = 430;
const FRICTION = 520;
const TILT_LIMIT = 0.55;
const SAFE_CURB_SPEED = 110;

const OBSTACLES = [
  { type: 'bike', x: 950, lane: 0, w: 90 },
  { type: 'sled', x: 1090, lane: 2, w: 80 },
  { type: 'snowman', x: 1390, lane: 1, w: 52 },
  { type: 'bike', x: 1780, lane: 2, w: 90 },
  { type: 'bin', x: 1960, lane: 0, w: 46 },
];

const CURBS = [
  { x: CURB_X, name: 'stoeprand', dmg: 8 },
  { x: EDGE_X, name: 'tuinrand', dmg: 5 },
];

const laneScale = (y) => 0.86 + ((y - LANES[0]) / (LANES[2] - LANES[0])) * 0.14;

export class DeliveryScene extends Phaser.Scene {
  constructor() {
    super('Delivery');
  }

  init(data) {
    this.run = data && data.run ? data.run : newRun();
  }

  create() {
    this.state = 'play';
    this.x = 250;
    this.vx = 0;
    this.lane = 1;
    this.tilt = 0;
    this.tiltV = 0;
    this.invuln = 0;

    this.cameras.main.setBounds(0, 0, WORLD_W, H);
    this.cameras.main.fadeIn(500, 0, 0, 0);

    this.lights = new LightString(this);
    addSky(this);
    addHills(this, { sf: 0.15, baseY: 430, amp: 70, color: 0x6f86b8, width: W + WORLD_W * 0.15, seed: 4, depth: -95 });
    this.buildBackdrop();
    this.buildGround();
    this.buildHouse();
    this.buildTruck();
    this.buildObstacles();
    this.buildRig();

    this.snow = addSnow(this);
    this.cameras.main.startFollow(this.rig, true, 0.12, 0.12, -180, 0);
    this.cameras.main.setFollowOffset(-180, 0);

    this.setupInput();
    this.buildHud();
    addTopBar(this);
    audio.startMusic();
  }

  // ------------------------------------------------------------------ wereld

  buildBackdrop() {
    // huizen in de verte
    const sf = 0.35;
    const g = this.add.graphics().setScrollFactor(sf).setDepth(-80);
    for (let x = 0; x < W + WORLD_W * sf; x += 150) {
      const h = 80 + ((x * 13) % 50);
      g.fillStyle(0x2b3d6e).fillRect(x, 430 - h, 110, h + 20);
      g.fillTriangle(x - 8, 432 - h, x + 55, 390 - h, x + 118, 432 - h);
      g.fillStyle(0xffffff, 0.85).fillTriangle(x - 8, 432 - h, x + 55, 390 - h, x + 118, 432 - h);
      g.fillStyle(0x2b3d6e).fillTriangle(x, 434 - h, x + 55, 398 - h, x + 110, 434 - h);
      g.fillStyle(0xffd36b, 0.9).fillRect(x + 18, 450 - h, 18, 16).fillRect(x + 72, 450 - h, 18, 16);
    }
    // heg met sneeuw
    const hedge = this.add.graphics().setDepth(-40);
    for (let x = CURB_X + 40; x < HX - 360; x += 46) {
      hedge.fillStyle(0x1f4d33).fillCircle(x, FACADE_Y - 22, 30);
      hedge.fillStyle(0xffffff).fillEllipse(x, FACADE_Y - 46, 46, 14);
    }
    this.lights.addPath(
      [[CURB_X + 30, FACADE_Y - 40], [EDGE_X, FACADE_Y - 44], [HX - 380, FACADE_Y - 40]],
      { depth: -39, spacing: 26, sag: 10 },
    );
  }

  buildGround() {
    const g = this.add.graphics().setDepth(-30);
    // sneeuw
    g.fillStyle(0xe8eff9).fillRect(0, FACADE_Y, WORLD_W, H - FACADE_Y);
    // straat
    g.fillStyle(0x454b57).fillRect(0, FACADE_Y + 2, CURB_X, H);
    g.fillStyle(0xffffff, 0.6);
    for (let x = 20; x < CURB_X; x += 70) g.fillEllipse(x, FACADE_Y + 6, 60, 10);
    // stoeprand
    g.fillStyle(0x9aa3ad).fillRect(CURB_X, FACADE_Y, 24, H);
    g.fillStyle(0xd5dbe3).fillRect(CURB_X, FACADE_Y, 8, H);
    // stoep met tegels
    g.fillStyle(0xc9d2de).fillRect(CURB_X + 24, FACADE_Y, EDGE_X - CURB_X - 24, H);
    g.lineStyle(2, 0xaeb8c6);
    for (let x = CURB_X + 24; x < EDGE_X; x += 56) g.lineBetween(x, FACADE_Y, x, H);
    for (let y = FACADE_Y + 20; y < H; y += 48) g.lineBetween(CURB_X + 24, y, EDGE_X, y);
    // tuinrand
    g.fillStyle(0x7d808b).fillRect(EDGE_X - 6, FACADE_Y, 14, H);
    g.fillStyle(0xb8bcc6).fillRect(EDGE_X - 6, FACADE_Y, 5, H);
    // tuinpad
    g.fillStyle(0xd8cbb0).fillRect(EDGE_X + 8, FACADE_Y + 6, WORLD_W, H);
    g.fillStyle(0xc4b391);
    for (let i = 0; i < 260; i++) {
      const px = EDGE_X + 10 + ((i * 97) % (WORLD_W - EDGE_X));
      const py = FACADE_Y + 12 + ((i * 53) % (H - FACADE_Y - 16));
      g.fillCircle(px, py, 2 + (i % 3));
    }
    // sneeuwplekken langs de randen
    g.fillStyle(0xffffff, 0.9);
    for (let x = EDGE_X + 20; x < WORLD_W; x += 90) g.fillEllipse(x, FACADE_Y + 8, 80, 14);
    // banen subtiel aangeven
    g.lineStyle(2, 0xffffff, 0.18);
    for (const y of [(LANES[0] + LANES[1]) / 2, (LANES[1] + LANES[2]) / 2]) {
      for (let x = CURB_X + 30; x < WORLD_W; x += 40) g.lineBetween(x, y + 6, x + 20, y + 6);
    }

    // lantaarnpaal op de hoek
    this.add.image(CURB_X - 40, FACADE_Y, 'lamp').setOrigin(0.5, 1).setDepth(-35);
    this.add
      .image(CURB_X - 23, FACADE_Y - 228, 'glow')
      .setScale(1.8)
      .setTint(0xfff1b0)
      .setAlpha(0.55)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(-34);

    // waarschuwing bij de stoeprand
    const warn = txt(this, CURB_X + 40, 330, '⚠ Rustig over\nde stoeprand', {
      fontSize: '20px',
      fontStyle: 'bold',
      align: 'center',
      color: '#ffe08a',
    })
      .setOrigin(0.5)
      .setShadow(0, 2, '#000', 3, false, true)
      .setDepth(-20);
    this.tweens.add({ targets: warn, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });
  }

  buildHouse() {
    const s = HOUSE_SCALE;
    this.add.image(HX, FACADE_Y, 'martinHouse').setOrigin(0.5, 1).setScale(s).setDepth(-25);
    lightsOnHouse(this.lights, 'martinHouse', HX, FACADE_Y, s, { depth: -24, spacing: 24 });

    // warm licht achter de deur
    this.doorGlow = this.add
      .image(HX, FACADE_Y - 90, 'glow')
      .setScale(2.6, 3.2)
      .setTint(0xffc46b)
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(-23);

    // Martin staat al klaar achter de deur
    this.martin = createMartin(this, HX, FACADE_Y);
    this.martin.container.setScale(0.95).setDepth(-22);

    this.door = this.add
      .image(HX - 42 * s, FACADE_Y, 'door')
      .setOrigin(0, 1)
      .setScale(s)
      .setDepth(-21);

    // naambordje
    const sx = HX + 135;
    const sy = FACADE_Y - 130;
    this.add.image(sx, sy, 'sign').setDepth(-20);
    txt(this, sx, sy + 2, 'Martin', { fontSize: '30px', fontStyle: 'bold', color: '#fff5d6' })
      .setOrigin(0.5)
      .setShadow(0, 2, '#3b2410', 2, false, true)
      .setDepth(-19);

    // kerstboom naast het huis
    this.add.image(HX - 420, FACADE_Y + 10, 'tree').setOrigin(0.5, 1).setScale(1.1).setDepth(-26);
    this.lights.addPath(
      [[HX - 470, FACADE_Y - 160], [HX - 370, FACADE_Y - 110], [HX - 460, FACADE_Y - 60], [HX - 360, FACADE_Y - 20]],
      { depth: -25, sag: 6 },
    );

    // deurmat-doel
    const mat = this.add.graphics().setDepth(-29);
    mat.fillStyle(0x8b5a2b, 0.9).fillRoundedRect(ARRIVE_FRONT - 10, FACADE_Y + 8, 150, 24, 6);
    txt(this, ARRIVE_FRONT + 65, FACADE_Y + 20, 'WELKOM', { fontSize: '16px', fontStyle: 'bold', color: '#f5e1b8' })
      .setOrigin(0.5)
      .setDepth(-28);
  }

  buildTruck() {
    const s = 0.7;
    const t = createTruck(this, 470, FACADE_Y + 18 - TRUCK.groundY * s, { wheels: true, headlight: false });
    t.container.setScale(s).setDepth(-31);
    t.tailgate.setRotation(-Math.PI / 2).setY(TRUCK.groundY - 8);
    t.present.container.setVisible(false);
  }

  buildObstacles() {
    this.obstacles = OBSTACLES.map((o) => {
      const y = LANES[o.lane];
      const sprite = this.add
        .image(o.x, y, o.type)
        .setOrigin(0.5, 1)
        .setScale(laneScale(y))
        .setDepth(y - 1);
      return { ...o, y, sprite };
    });
  }

  buildRig() {
    this.rig = this.add.container(this.x, LANES[this.lane]);
    this.courier = this.add.image(-62, 0, 'courier').setOrigin(0.5, 1);
    const jack = this.add.image(-40, 0, 'jack').setOrigin(0, 1);
    this.present = createPresent(this, 80, -20);
    this.rig.add([this.courier, jack, this.present.container]);
    this.rig.setScale(laneScale(this.rig.y)).setDepth(this.rig.y);
  }

  // ------------------------------------------------------------------ input & HUD

  setupInput() {
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,SPACE,ENTER');
    this.touch = null;
    if (isTouch(this)) {
      this.touch = new TouchControls(this, [
        { key: 'left', x: 110, y: H - 110, r: 72, label: '◀' },
        { key: 'right', x: 280, y: H - 110, r: 72, label: '▶' },
        { key: 'up', x: W - 120, y: H - 250, r: 66, label: '▲' },
        { key: 'down', x: W - 120, y: H - 100, r: 66, label: '▼' },
      ]);
    }
  }

  readInput() {
    const k = this.keys;
    const t = this.touch;
    const JD = Phaser.Input.Keyboard.JustDown;
    return {
      left: k.LEFT.isDown || k.A.isDown || (t && t.isDown('left')),
      right: k.RIGHT.isDown || k.D.isDown || (t && t.isDown('right')),
      up: JD(k.UP) || JD(k.W) || (t && t.justPressed('up')),
      down: JD(k.DOWN) || JD(k.S) || (t && t.justPressed('down')),
      action: JD(k.SPACE) || JD(k.ENTER),
    };
  }

  buildHud() {
    this.hud = new Hud(this, [
      { key: 'time', label: 'Tijd', type: 'text' },
      { key: 'health', label: 'Pakket', type: 'bar', color: healthColor },
      { key: 'balance', label: 'Balans', type: 'bar', color: healthColor },
    ]);
    const hint = isTouch(this)
      ? '◀ ▶ rijden · ▲ ▼ van baan wisselen · ontwijk de obstakels!'
      : '← → rijden · ↑ ↓ van baan wisselen · ontwijk fiets, slee en sneeuwpop!';
    this.hint = txt(this, W / 2, H - 24, hint, { fontSize: '22px', fontStyle: 'bold' })
      .setOrigin(0.5, 1)
      .setShadow(0, 2, '#000', 3, false, true)
      .setScrollFactor(0)
      .setDepth(800);
    this.time.delayedCall(8000, () => this.tweens.add({ targets: this.hint, alpha: 0, duration: 800 }));
  }

  flash(text, color = '#ffffff') {
    const t = txt(this, W / 2, 200, text, { fontSize: '32px', fontStyle: 'bold', color, align: 'center' })
      .setOrigin(0.5)
      .setStroke('#0b1433', 6)
      .setScrollFactor(0)
      .setDepth(850);
    this.tweens.add({ targets: t, y: 160, alpha: 0, delay: 800, duration: 900, onComplete: () => t.destroy() });
  }

  addDamage(n) {
    this.run.damage = Math.min(100, this.run.damage + n);
  }

  // ------------------------------------------------------------------ update

  update(time, deltaMs) {
    if (!deltaMs) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    const input = this.readInput();

    if (this.state === 'celebrate') {
      if (input.action && this.scoreButton) this.toScore();
      return;
    }

    const canDrive = this.state === 'play';
    const prevVx = this.vx;

    if (canDrive && input.right) this.vx += ACCEL * dt;
    else if (canDrive && input.left) this.vx -= ACCEL * dt;
    else {
      const f = FRICTION * dt;
      this.vx = Math.abs(this.vx) <= f ? 0 : this.vx - Math.sign(this.vx) * f;
    }
    this.vx = Phaser.Math.Clamp(this.vx, -160, MAX_V);

    // van baan wisselen
    if (canDrive && (input.up || input.down)) {
      const nl = Phaser.Math.Clamp(this.lane + (input.up ? -1 : 1), 0, LANES.length - 1);
      if (nl !== this.lane) {
        this.lane = nl;
        this.tiltV += (Math.random() < 0.5 ? -1 : 1) * (Math.abs(this.vx) / MAX_V) * 1.1;
      }
    }

    const prevFront = this.x + 150;
    this.x += this.vx * dt;
    if (this.x < 180) {
      this.x = 180;
      this.vx = 0;
    }
    const front = this.x + 150;

    // y richting baan
    const ty = LANES[this.lane];
    const dy = ty - this.rig.y;
    const step = 280 * dt;
    this.rig.y = Math.abs(dy) <= step ? ty : this.rig.y + Math.sign(dy) * step;

    // stoepranden
    for (const c of CURBS) {
      if ((prevFront < c.x && front >= c.x) || (prevFront > c.x && front <= c.x)) this.onCurb(c);
    }

    // obstakels
    this.invuln = Math.max(0, this.invuln - dt);
    if (this.state === 'play' && this.invuln === 0) {
      for (const o of this.obstacles) {
        if (Math.abs(o.y - this.rig.y) > 34) continue;
        if (front >= o.x - o.w / 2 && this.x - 80 <= o.x + o.w / 2) {
          this.onHit(o);
          break;
        }
      }
    }


    // kantelen van het cadeau
    if (this.state === 'play') {
      const ax = (this.vx - prevVx) / dt;
      this.tiltV += (-ax * 0.0035 - 28 * this.tilt - 2.2 * this.tiltV) * dt;
      this.tilt += this.tiltV * dt;
      this.present.cargo.rotation = this.tilt;
      if (Math.abs(this.tilt) > TILT_LIMIT) this.dropCargo();
    }

    // positie en loopanimatie
    this.rig.x = this.x;
    this.rig.setScale(laneScale(this.rig.y)).setDepth(this.rig.y);
    this.courier.y = Math.abs(this.vx) > 10 ? -Math.abs(Math.sin(time * 0.012)) * 4 : 0;
    this.rig.alpha = this.invuln > 0 ? (Math.floor(time / 80) % 2 ? 0.5 : 1) : 1;

    if (this.state !== 'arrived') this.run.deliverTime += dt;

    this.hud.set('time', fmtTime(this.run.deliverTime));
    this.hud.set('health', 1 - this.run.damage / 100);
    this.hud.set('balance', 1 - Math.min(1, Math.abs(this.tilt) / TILT_LIMIT));

    if (this.state === 'play' && front >= ARRIVE_FRONT) this.arrive();
  }

  onCurb(c) {
    const speed = Math.abs(this.vx);
    this.tweens.add({ targets: this.present.container, y: -28, duration: 90, yoyo: true });
    if (speed > SAFE_CURB_SPEED) {
      this.addDamage(c.dmg);
      this.tiltV += 2.6 * Math.sign(this.vx);
      audio.thud(1);
      this.cameras.main.shake(200, 0.006);
      this.flash(`Te snel over de ${c.name}!  −${c.dmg}%`, '#ff7b7b');
    } else {
      this.tiltV += 0.5 * Math.sign(this.vx);
      audio.thud(0.35);
    }
  }

  onHit(o) {
    const names = { bike: 'de fiets', sled: 'de slee', snowman: 'de sneeuwpop', bin: 'de kliko' };
    const dmg = 10;
    this.addDamage(dmg);
    this.run.hits++;
    this.invuln = 0.9;
    const dir = this.vx >= 0 ? 1 : -1;
    this.tiltV += 2.4 * dir;
    this.vx = -dir * Math.max(90, Math.abs(this.vx) * 0.5);
    if (dir > 0) this.x = Math.min(this.x, o.x - o.w / 2 - 152);
    audio.thud(0.9);
    this.cameras.main.shake(180, 0.006);
    this.tweens.add({ targets: o.sprite, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => o.sprite.setAngle(0) });
    this.flash(`Bots! Tegen ${names[o.type]}  −${dmg}%`, '#ff7b7b');
  }

  async dropCargo() {
    this.state = 'dropped';
    this.run.drops++;
    this.addDamage(20);
    this.vx = 0;
    const dir = Math.sign(this.tilt) || 1;
    const cargo = this.present.cargo;
    audio.crash();
    this.cameras.main.shake(300, 0.01);
    this.flash('Oeps! Het cadeau is gevallen!  −20%', '#ff5050');
    await tweenP(this, { targets: cargo, rotation: dir * 1.45, x: dir * 70, y: 26, duration: 380, ease: 'Quad.in' });
    audio.thud(0.8);
    await waitP(this, 1100);
    await tweenP(this, { targets: cargo, rotation: 0, x: 0, y: -20, duration: 500, ease: 'Back.out' });
    this.tilt = 0;
    this.tiltV = 0;
    if (this.state === 'dropped') this.state = 'play';
  }

  // ------------------------------------------------------------------ aankomst en feest

  async arrive() {
    this.state = 'arrived';
    this.vx = 0;
    this.tilt = 0;
    this.present.cargo.rotation = 0;
    this.rig.alpha = 1;
    if (this.touch) ['left', 'right', 'up', 'down'].forEach((k) => this.touch.setVisible(k, false));

    this.hud.fadeOut();
    this.tweens.add({ targets: this.hint, alpha: 0, duration: 300 });
    const cam = this.cameras.main;
    cam.stopFollow();
    cam.pan(HX - 230, H / 2, 900, 'Sine.easeInOut');

    await waitP(this, 500);
    audio.dingDong();
    this.flash('Ding dong!', '#ffe08a');
    await waitP(this, 1300);

    // deur open
    audio.creak();
    this.tweens.add({ targets: this.doorGlow, alpha: 0.85, duration: 600 });
    await tweenP(this, { targets: this.door, scaleX: 0.22, duration: 700, ease: 'Sine.out' });
    this.door.setTint(0x9aa8b8);

    // Martin stapt naar buiten
    const m = this.martin;
    await tweenP(this, { targets: m.container, y: FACADE_Y + 26, scale: 1.02, duration: 600, ease: 'Sine.out' });
    m.container.setDepth(FACADE_Y + 26);
    m.setHappy();
    this.state = 'celebrate';
    this.celebrate();
  }

  celebrate() {
    const m = this.martin;
    m.dance();
    audio.cheer();
    this.time.delayedCall(700, () => audio.success());

    // confetti over het hele scherm
    const colors = [0xff3b3b, 0x3bff6b, 0xffd23b, 0x3bb4ff, 0xff5bf0, 0xffffff];
    const rain = this.add.particles(0, 0, 'px', {
      x: { min: 0, max: W },
      y: -20,
      speedY: { min: 120, max: 300 },
      speedX: { min: -120, max: 120 },
      gravityY: 120,
      rotate: { start: 0, end: 720 },
      scale: { min: 0.6, max: 1.3 },
      tint: colors,
      lifespan: 5000,
      frequency: 18,
      quantity: 2,
    });
    rain.setScrollFactor(0).setDepth(900);
    this.time.delayedCall(5000, () => rain.stop());

    const burst = this.add.particles(HX, FACADE_Y - 120, 'px', {
      speed: { min: 250, max: 650 },
      angle: { min: 200, max: 340 },
      gravityY: 700,
      rotate: { start: 0, end: 540 },
      scale: { min: 0.7, max: 1.4 },
      tint: colors,
      lifespan: 2600,
      emitting: false,
    });
    burst.setDepth(950);
    burst.explode(120);
    this.time.addEvent({ delay: 1400, repeat: 3, callback: () => burst.explode(60) });

    // extra sneeuw
    this.snow.setFrequency(12);

    // tekst
    const title = txt(this, W / 2, 140, 'Vrolijk kerstfeest, Martin!', {
      fontSize: '66px',
      fontStyle: 'bold',
      color: '#ffffff',
    })
      .setOrigin(0.5)
      .setStroke(Phaser.Display.Color.IntegerToColor(COLORS.red).rgba, 12)
      .setShadow(0, 6, '#000000', 8, true, true)
      .setScrollFactor(0)
      .setDepth(960)
      .setScale(0);
    this.tweens.add({
      targets: title,
      scale: 1,
      duration: 800,
      ease: 'Back.out',
      onComplete: () => this.tweens.add({ targets: title, scale: 1.06, angle: { from: -2, to: 2 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' }),
    });
    const sub = txt(this, W / 2, 215, 'Het kerstcadeau van Equinix is bezorgd!', { fontSize: '28px', fontStyle: 'bold', color: '#ffe08a' })
      .setOrigin(0.5)
      .setStroke('#0b1433', 6)
      .setScrollFactor(0)
      .setDepth(960)
      .setAlpha(0);
    this.tweens.add({ targets: sub, alpha: 1, delay: 700, duration: 600 });

    this.tweens.add({ targets: this.present.bow, scale: 1.3, duration: 260, yoyo: true, repeat: 2 });

    // cadeau open: er zit een serverrack in
    this.time.delayedCall(1500, () => this.revealPresent());

    // vuurwerk met het Equinix-logo; de titel maakt even plaats
    this.fireworks = new Fireworks(this);
    this.time.delayedCall(4200, () => {
      this.tweens.add({ targets: [title, sub], alpha: 0, duration: 500 });
      this.fireworks.startShow({ avoid: { x1: 60, x2: 560 } });
    });
    this.time.delayedCall(4800, async () => {
      await this.fireworks.logo(310, 175, 0.45, 7000);
      this.tweens.add({ targets: [title, sub], alpha: 1, duration: 600 });
      this.time.delayedCall(3000, () => this.fireworks.stopShow());
    });

    this.time.delayedCall(2800, () => {
      this.scoreButton = makeButton(this, W / 2, H - 70, 'Bekijk je score ▶', () => this.toScore(), { w: 340 });
      this.scoreButton.setDepth(970);
      fixed(this.scoreButton);
      this.scoreButton.setScale(0);
      this.tweens.add({ targets: this.scoreButton, scale: 1, duration: 400, ease: 'Back.out' });
    });
  }

  async revealPresent() {
    const { container, cargo, bow } = this.present;
    const sc = this.rig.scaleX;
    const wx = this.rig.x + 80 * sc;
    const wy = this.rig.y - 84 * sc;

    // inpakpapier vliegt eraf
    audio.pop();
    const paper = this.add.particles(wx, wy, 'px', {
      speed: { min: 150, max: 420 },
      angle: { min: 200, max: 340 },
      gravityY: 600,
      rotate: { start: 0, end: 540 },
      scale: { min: 0.8, max: 1.5 },
      tint: [COLORS.red, COLORS.gold, 0xa00c24],
      lifespan: 1800,
      emitting: false,
    });
    paper.setDepth(this.rig.depth + 1);
    paper.explode(60);
    this.tweens.add({ targets: bow, y: bow.y - 90, rotation: 1.2, alpha: 0, duration: 700, ease: 'Quad.out' });
    const wrapping = cargo.list.filter((o) => o !== bow);
    await tweenP(this, { targets: wrapping, scaleX: 1.25, scaleY: 0, alpha: 0, duration: 350, ease: 'Quad.in' });

    // het serverrack
    const rack = createRack(this, 0, -20);
    container.add(rack.container);
    rack.container.setScale(0);
    audio.success();
    await tweenP(this, { targets: rack.container, scale: 0.85, duration: 600, ease: 'Back.out' });

    const captionY = this.rig.y - (20 + rack.height * 0.85) * sc - 28;
    const caption = txt(this, wx, captionY, 'Een 19-inch serverrack!', { fontSize: '24px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0.5)
      .setStroke('#0b1433', 6)
      .setDepth(990)
      .setScale(0);
    this.tweens.add({ targets: caption, scale: 1, duration: 400, ease: 'Back.out' });
    this.tweens.add({ targets: caption, y: captionY - 6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: 400 });
  }

  toScore() {
    if (this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.time.delayedCall(520, () => this.scene.start('Score', { run: this.run }));
  }
}

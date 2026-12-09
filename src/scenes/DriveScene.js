// Deel 1: met de truck door de besneeuwde straat rijden en
// zo precies mogelijk parkeren bij het huis van Martin.

import { W, H, COLORS, CM_PER_PX, PX_PER_KMH } from '../config.js';
import { audio } from '../audio/AudioManager.js';
import { createTruck, TRUCK } from '../objects/Truck.js';
import { addSky, addHills, addSnow, LightString, lightsOnHouse } from '../gfx/environment.js';
import { addTopBar } from '../ui/TopBar.js';
import { TouchControls } from '../ui/TouchControls.js';
import { Hud, healthColor } from '../ui/Hud.js';
import { makeButton } from '../ui/Button.js';
import { txt, fixed, tweenP, waitP, fmtTime, isTouch } from '../utils/helpers.js';
import { newRun, parkingPoints, parkingRating } from '../utils/scoring.js';

const WORLD = 6400;
const BASE_Y = 600;
const START_X = 420;
const PARK_X = 5700; // gewenste positie van het midden van de truck
const HOUSE_X = PARK_X - 280; // voordeur van Martin
const PARK_RANGE = 180; // binnen deze afstand telt stilstaan als parkeren
const SAFE_BUMP_SPEED = 25 * PX_PER_KMH; // 25 km/u

const HILLS = [
  { c: 1150, w: 800, h: -60 },
  { c: 2350, w: 1000, h: -120 },
  { c: 3400, w: 600, h: 45 },
  { c: 4300, w: 900, h: -90 },
];
const BUMPS = [700, 1800, 2950, 3850, 4850];
const BUMP_W = 70;
const BUMP_H = -16;

function cosBump(x, c, w, h) {
  const d = x - c;
  if (Math.abs(d) >= w / 2) return 0;
  return h * 0.5 * (1 + Math.cos((2 * Math.PI * d) / w));
}

/** Hoogte van het wegdek op positie x. */
export function groundY(x) {
  let y = BASE_Y;
  for (const f of HILLS) y += cosBump(x, f.c, f.w, f.h);
  for (const c of BUMPS) y += cosBump(x, c, BUMP_W, BUMP_H);
  return y;
}

export class DriveScene extends Phaser.Scene {
  constructor() {
    super('Drive');
  }

  create() {
    this.run = newRun();
    this.phase = 'drive';
    this.x = START_X;
    this.vx = 0;
    this.accel = 0;
    this.stillTime = 0;
    this.beepTimer = 0;
    this.hintTimer = 0;

    this.cameras.main.setBounds(0, 0, WORLD, H);
    this.cameras.main.fadeIn(500, 0, 0, 0);

    this.lights = new LightString(this);
    addSky(this);
    addHills(this, { sf: 0.1, baseY: 440, amp: 70, color: 0x5b6f9e, width: W + WORLD * 0.1, seed: 2, depth: -95 });
    addHills(this, { sf: 0.25, baseY: 500, amp: 60, color: 0x8197c6, width: W + WORLD * 0.25, seed: 5, depth: -90 });
    this.buildStreetLayer();
    this.buildMartinHouse();
    this.buildGround();
    this.buildProps();

    // Truck
    this.truck = createTruck(this, this.x, 480, { wheels: false });
    this.truck.container.setDepth(10);
    this.wheelR = this.add.image(0, 0, 'wheel').setDepth(11);
    this.wheelF = this.add.image(0, 0, 'wheel').setDepth(11);
    const ty = this.targetBody().ty;
    this.by = ty;
    this.bvy = 0;
    this.prevTy = ty;
    this.bAngle = 0;
    this.bAngV = 0;

    this.spray = this.add.particles(0, 0, 'flake', {
      speedX: { min: -160, max: -40 },
      speedY: { min: -120, max: -30 },
      gravityY: 300,
      lifespan: 650,
      scale: { start: 0.7, end: 0 },
      frequency: 25,
      emitting: false,
    });
    this.spray.setDepth(12);

    this.snow = addSnow(this);
    this.cameras.main.startFollow(this.truck.container, true, 0.12, 0.12, -220, 0);

    this.setupInput();
    this.buildHud();
    addTopBar(this);

    audio.startMusic();
    audio.startEngine();
    this.events.once('shutdown', () => audio.stopEngine());
  }

  // ------------------------------------------------------------------ wereld

  buildStreetLayer() {
    // Huizenrij op de achtergrond (parallax 0.6)
    const sf = 0.6;
    const layerW = W + WORLD * sf + 200;
    const base = 548;
    const g = this.add.graphics().setScrollFactor(sf).setDepth(-60);
    g.fillStyle(0xdfe8f5).fillRect(0, base - 4, layerW, H - base + 4);

    let x = 160;
    let i = 0;
    while (x < layerW) {
      const key = `house${i % 3}`;
      const s = 0.78 + (i % 2) * 0.08;
      this.add.image(x, base, key).setOrigin(0.5, 1).setScale(s).setScrollFactor(sf).setDepth(-58);
      lightsOnHouse(this.lights, key, x, base, s, { sf, depth: -57 });
      const tx = x + 200;
      this.add.image(tx, base + 4, 'tree').setOrigin(0.5, 1).setScale(0.7).setScrollFactor(sf).setDepth(-59);
      if (i % 2 === 0) {
        this.lights.addPath(
          [[tx - 30, base - 90], [tx + 30, base - 60]],
          { sf, depth: -57, scale: 0.7, sag: 4 },
        );
      }
      x += 400 + (i % 3) * 30;
      i++;
    }
  }

  buildMartinHouse() {
    const s = 0.8;
    const base = 562;
    // stoep en tuinpad
    const g = this.add.graphics().setDepth(-20);
    g.fillStyle(0xc9d2de).fillRect(HOUSE_X - 420, base - 6, 840, 50);
    g.fillStyle(0xb4a68c).fillRect(HOUSE_X - 34, base - 6, 68, 50);
    g.fillStyle(0xffffff).fillRect(HOUSE_X - 420, base - 8, 840, 5);

    this.add.image(HOUSE_X, base, 'martinHouse').setOrigin(0.5, 1).setScale(s).setDepth(-18);
    this.add.image(HOUSE_X - 42 * s, base, 'door').setOrigin(0, 1).setScale(s).setDepth(-17);
    lightsOnHouse(this.lights, 'martinHouse', HOUSE_X, base, s, { depth: -16 });

    // naambordje bij de deur
    const sx = HOUSE_X - 96;
    const sy = base - 110;
    this.add.image(sx, sy, 'sign').setScale(0.8).setDepth(-16);
    txt(this, sx, sy + 2, 'Martin', { fontSize: '24px', fontStyle: 'bold', color: '#fff5d6' })
      .setOrigin(0.5)
      .setShadow(0, 2, '#3b2410', 2, false, true)
      .setDepth(-15);

    // kerstboom en sneeuwpop in de voortuin
    this.add.image(HOUSE_X - 290, base + 6, 'tree').setOrigin(0.5, 1).setScale(0.75).setDepth(-19);
    this.lights.addPath(
      [[HOUSE_X - 330, base - 110], [HOUSE_X - 250, base - 70], [HOUSE_X - 320, base - 40]],
      { depth: -18, scale: 0.8, sag: 5 },
    );
    this.add.image(HOUSE_X + 270, base + 4, 'snowman').setOrigin(0.5, 1).setScale(0.8).setDepth(-19);

    // grote pijl boven het huis
    const arrow = txt(this, HOUSE_X, 150, '▼  Martin  ▼', {
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffe08a',
    })
      .setOrigin(0.5)
      .setShadow(0, 3, '#000000', 4, false, true)
      .setDepth(-15);
    this.tweens.add({ targets: arrow, y: 165, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  buildGround() {
    const g = this.add.graphics().setDepth(5);
    const top = [];
    for (let x = 0; x <= WORLD; x += 8) top.push({ x, y: groundY(x) });

    // sneeuwbank (doorsnede)
    g.fillStyle(0xe9f1fb).fillPoints([...top, { x: WORLD, y: H }, { x: 0, y: H }], true);
    // asfalt
    const road = [...top, ...top.map((p) => ({ x: p.x, y: p.y + 26 })).reverse()];
    g.fillStyle(0x454b57).fillPoints(road, true);
    g.lineStyle(3, 0xffffff, 0.7).strokePoints(top, false);
    // sneeuwhoopjes langs de weg
    g.fillStyle(0xffffff);
    for (let x = 30; x < WORLD; x += 55) g.fillCircle(x, groundY(x) + 30, 8 + (x % 3) * 3);

    // drempels met gele strepen
    for (const c of BUMPS) {
      for (let x = c - BUMP_W / 2, k = 0; x < c + BUMP_W / 2; x += 10, k++) {
        g.fillStyle(k % 2 ? 0x222222 : 0xffd200);
        g.fillPoints(
          [
            { x, y: groundY(x) },
            { x: x + 10, y: groundY(x + 10) },
            { x: x + 10, y: BASE_Y + 6 },
            { x, y: BASE_Y + 6 },
          ],
          true,
        );
      }
    }

    // parkeervak
    g.fillStyle(0xffd200);
    g.fillRect(PARK_X - 195, BASE_Y + 4, 390, 5);
    g.fillRect(PARK_X - 198, BASE_Y, 6, 20).fillRect(PARK_X + 192, BASE_Y, 6, 20);
    g.fillStyle(0xffffff).fillRect(PARK_X - 2, BASE_Y + 2, 4, 14);
  }

  buildProps() {
    // lantaarnpalen
    for (let x = 300; x < WORLD; x += 760) {
      const y = groundY(x) + 2;
      this.add.image(x, y, 'lamp').setOrigin(0.5, 1).setDepth(-5);
      this.add
        .image(x + 17, y - 228, 'glow')
        .setScale(1.6)
        .setTint(0xfff1b0)
        .setAlpha(0.5)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(-4);
    }
    // waarschuwingsborden voor de drempels
    for (const c of BUMPS) {
      const x = c - 260;
      this.add.image(x, groundY(x) + 2, 'bumpsign').setOrigin(0.5, 1).setScale(0.8).setDepth(-5);
    }
    // parkeerbord
    this.add.image(PARK_X + 250, BASE_Y + 2, 'parksign').setOrigin(0.5, 1).setDepth(-5);
  }

  // ------------------------------------------------------------------ input & HUD

  setupInput() {
    const kb = this.input.keyboard;
    this.keys = kb.addKeys('LEFT,RIGHT,A,D,SPACE,E,H,ENTER');
    this.touch = null;
    if (isTouch(this)) {
      this.touch = new TouchControls(this, [
        { key: 'brake', x: 120, y: H - 120, r: 80, label: '◀\nREM', color: 0xff4d4d },
        { key: 'gas', x: W - 120, y: H - 120, r: 80, label: 'GAS\n▶', color: 0x4cd964 },
        { key: 'horn', x: W - 290, y: H - 80, r: 44, label: 'TOET', color: 0xffd200 },
      ]);
    }
  }

  readInput() {
    const k = this.keys;
    const t = this.touch;
    return {
      gas: k.RIGHT.isDown || k.D.isDown || (t && t.isDown('gas')),
      brake: k.LEFT.isDown || k.A.isDown || (t && t.isDown('brake')),
      action:
        Phaser.Input.Keyboard.JustDown(k.SPACE) ||
        Phaser.Input.Keyboard.JustDown(k.E) ||
        Phaser.Input.Keyboard.JustDown(k.ENTER),
      horn: Phaser.Input.Keyboard.JustDown(k.H) || (t && t.justPressed('horn')),
    };
  }

  buildHud() {
    this.hud = new Hud(this, [
      { key: 'time', label: 'Tijd', type: 'text' },
      { key: 'speed', label: 'Snelheid', type: 'text' },
      { key: 'health', label: 'Pakket', type: 'bar', color: healthColor },
    ]);

    // afstand / parkeermeter bovenaan in het midden
    this.distText = txt(this, W / 2, 26, '', { fontSize: '26px', fontStyle: 'bold' })
      .setOrigin(0.5, 0)
      .setShadow(0, 2, '#000', 3, false, true)
      .setScrollFactor(0)
      .setDepth(800);
    this.gauge = this.add.graphics().setScrollFactor(0).setDepth(800);

    const hint = isTouch(this)
      ? 'Houd GAS en REM ingedrukt · stop precies in het gele vak bij Martin'
      : '→ / D: gas   ← / A: remmen en achteruit   H: toeteren · stop precies in het gele vak bij Martin';
    this.hint = txt(this, W / 2, H - 40, hint, { fontSize: '20px', color: '#ffffff', align: 'center', wordWrap: { width: W - 520 } })
      .setOrigin(0.5, 1)
      .setShadow(0, 2, '#000', 3, false, true)
      .setScrollFactor(0)
      .setDepth(800);
    this.time.delayedCall(9000, () => this.tweens.add({ targets: this.hint, alpha: 0, duration: 800 }));
  }

  flash(text, color = '#ffffff') {
    const t = txt(this, W / 2, 210, text, { fontSize: '34px', fontStyle: 'bold', color, align: 'center' })
      .setOrigin(0.5)
      .setStroke('#0b1433', 6)
      .setScrollFactor(0)
      .setDepth(850);
    this.tweens.add({ targets: t, y: 170, alpha: 0, delay: 900, duration: 900, onComplete: () => t.destroy() });
  }

  // ------------------------------------------------------------------ physics

  targetBody() {
    const xr = this.x - TRUCK.wheelBase / 2;
    const xf = this.x + TRUCK.wheelBase / 2;
    const wyR = groundY(xr) - TRUCK.wheelRadius;
    const wyF = groundY(xf) - TRUCK.wheelRadius;
    const angle = Math.atan2(wyF - wyR, TRUCK.wheelBase);
    const mid = (wyR + wyF) / 2;
    return {
      xr, xf, wyR, wyF, angle,
      tx: this.x + TRUCK.wheelOffsetY * Math.sin(angle),
      ty: mid - TRUCK.wheelOffsetY * Math.cos(angle),
    };
  }

  update(time, deltaMs) {
    if (!deltaMs) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    const input = this.readInput();
    const driving = this.phase === 'drive';

    if (input.horn) audio.horn();

    if (this.phase === 'parked') {
      if (input.action) this.openTailgate();
      else if (input.gas || input.brake) this.leaveParked();
    }

    const gas = this.phase === 'drive' && input.gas;
    const brake = this.phase === 'drive' && input.brake;

    // --- lengterichting
    const slope = (groundY(this.x + 2) - groundY(this.x - 2)) / 4;
    let a = 500 * Math.sin(Math.atan(slope));
    if (gas) a += this.vx < -5 ? 900 : 380 * (1 - Math.max(0, this.vx) / 720);
    if (brake) a -= this.vx > 5 ? 950 : 260;
    a -= this.vx * 0.12;
    if (!gas && !brake) a -= 70 * Math.sign(this.vx);
    if (!driving) a = -this.vx * 8;

    const prevVx = this.vx;
    this.vx += a * dt;
    if (brake && prevVx > 0 && this.vx < 0) this.vx = 0;
    if (gas && prevVx < 0 && this.vx > 0) this.vx = 0;
    if (!gas && !brake && Math.sign(prevVx) !== Math.sign(this.vx) && Math.abs(slope) < 0.03) this.vx = 0;
    if (!gas && !brake && Math.abs(this.vx) < 4 && Math.abs(slope) < 0.03) this.vx = 0;
    this.vx = Phaser.Math.Clamp(this.vx, -170, 640);
    this.accel = (this.vx - prevVx) / dt;

    const prevX = this.x;
    this.x += this.vx * dt;
    if (this.x < 250 || this.x > WORLD - 300) {
      this.x = Phaser.Math.Clamp(this.x, 250, WORLD - 300);
      this.vx = 0;
    }

    // --- wielen en vering
    const tb = this.targetBody();
    this.wheelR.setPosition(tb.xr, tb.wyR);
    this.wheelF.setPosition(tb.xf, tb.wyF);
    const spin = (this.vx * dt) / TRUCK.wheelRadius;
    this.wheelR.rotation += spin;
    this.wheelF.rotation += spin;

    const tvy = (tb.ty - this.prevTy) / dt;
    this.prevTy = tb.ty;
    this.bvy += (190 * (tb.ty - this.by) + 12 * (tvy - this.bvy)) * dt;
    this.by += this.bvy * dt;
    if (this.by > tb.ty + 8) {
      this.by = tb.ty + 8;
      this.bvy = Math.min(this.bvy, tvy);
    }
    if (this.by < tb.ty - 24) {
      this.by = tb.ty - 24;
      this.bvy = Math.max(this.bvy, tvy);
    }
    const targetAng = tb.angle - Phaser.Math.Clamp(this.accel, -1000, 1000) * 0.00005;
    this.bAngV += (90 * (targetAng - this.bAngle) - 10 * this.bAngV) * dt;
    this.bAngle += this.bAngV * dt;
    this.truck.container.setPosition(tb.tx, this.by).setRotation(this.bAngle);

    // sneeuw opspatten achter het achterwiel
    this.spray.setPosition(tb.xr - 20, tb.wyR + 28);
    this.spray.emitting = Math.abs(this.vx) > 180;

    // --- drempels
    for (const c of BUMPS) {
      if ((prevX < c && this.x >= c) || (prevX > c && this.x <= c)) this.onBump(Math.abs(this.vx));
    }

    // --- geluid
    audio.setEngine(Math.min(1, Math.abs(this.vx) / 600), gas ? 1 : 0);
    if (this.vx < -5) {
      this.beepTimer -= dt;
      if (this.beepTimer <= 0) {
        audio.beep();
        this.beepTimer = 0.5;
      }
    } else {
      this.beepTimer = 0;
    }

    // --- parkeren
    const dist = this.x - PARK_X;
    if (driving) {
      this.run.driveTime += dt;
      if (Math.abs(this.vx) < 4 && Math.abs(dist) < PARK_RANGE && !gas && !brake) {
        this.stillTime += dt;
        if (this.stillTime > 0.6) this.enterParked();
      } else {
        this.stillTime = 0;
      }
    }

    this.updateHud(dist);
  }

  onBump(speed) {
    if (speed > SAFE_BUMP_SPEED) {
      const dmg = Phaser.Math.Clamp(Math.round((speed - SAFE_BUMP_SPEED) / 25) + 4, 4, 14);
      this.run.damage = Math.min(100, this.run.damage + dmg);
      this.run.bumpHits++;
      this.bvy -= 220;
      this.cameras.main.shake(250, 0.008);
      audio.thud(1);
      this.flash(`Au! Te hard over de drempel\nPakket −${dmg}%`, '#ff7b7b');
    } else {
      audio.thud(0.35);
    }
  }

  updateHud(dist) {
    this.hud.set('time', fmtTime(this.run.driveTime));
    this.hud.set('speed', `${Math.round(Math.abs(this.vx) / PX_PER_KMH)} km/u`);
    this.hud.set('health', 1 - this.run.damage / 100);

    const g = this.gauge;
    g.clear();
    if (this.phase === 'unload') {
      this.distText.setText('');
      return;
    }
    if (Math.abs(dist) > 650) {
      const m = Math.round(Math.abs(dist) / 10);
      this.distText.setText(dist < 0 ? `Martin: nog ${m} m` : `Martin: ${m} m terug!`);
      return;
    }
    this.distText.setText(Math.abs(dist) < PARK_RANGE ? 'Stop in het vak!' : 'Bijna bij Martin…');
    // parkeermeter
    const gx = W / 2;
    const gy = 76;
    const gw = 420;
    g.fillStyle(0x0b1433, 0.7).fillRoundedRect(gx - gw / 2 - 10, gy - 6, gw + 20, 32, 10);
    g.fillStyle(0xff4d4d, 0.8).fillRect(gx - gw / 2, gy + 4, gw, 12);
    const okW = (PARK_RANGE / 650) * gw;
    g.fillStyle(0xffd200).fillRect(gx - okW, gy + 4, okW * 2, 12);
    g.fillStyle(0x4cd964).fillRect(gx - 12, gy + 4, 24, 12);
    const mx = gx + Phaser.Math.Clamp(dist / 650, -1, 1) * (gw / 2);
    g.fillStyle(0xffffff).fillTriangle(mx - 9, gy - 4, mx + 9, gy - 4, mx, gy + 10);
    g.fillRect(mx - 2, gy + 2, 4, 18);
  }

  // ------------------------------------------------------------------ parkeren en uitladen

  enterParked() {
    this.phase = 'parked';
    this.vx = 0;
    this.stillTime = 0;
    const dist = Math.abs(this.x - PARK_X);
    const cm = Math.round(dist * CM_PER_PX);
    audio.success();

    const c = this.add.container(W / 2, 250).setDepth(860);
    const bg = this.add.graphics();
    bg.fillStyle(0x0b1433, 0.88).fillRoundedRect(-300, -120, 600, 250, 22);
    bg.lineStyle(4, COLORS.orange).strokeRoundedRect(-300, -120, 600, 250, 22);
    const title = txt(this, 0, -92, 'Geparkeerd bij Martin!', { fontSize: '34px', fontStyle: 'bold', color: '#ffd36b' }).setOrigin(0.5);
    const info = txt(this, 0, -40, `Afwijking: ${cm} cm – ${parkingRating(dist)}\nParkeerbonus: +${parkingPoints(dist)}`, {
      fontSize: '24px',
      align: 'center',
    }).setOrigin(0.5);
    const btn = makeButton(this, 0, 40, 'Laadklep openen', () => this.openTailgate(), { w: 320 });
    const sub = txt(
      this,
      0,
      100,
      isTouch(this) ? 'Of geef gas / rem om bij te sturen' : 'Spatie / E – of geef gas / rem om bij te sturen',
      { fontSize: '17px', color: '#c9d6ff' },
    ).setOrigin(0.5);
    c.add([bg, title, info, btn, sub]);
    fixed(c);
    c.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 300, ease: 'Back.out' });
    this.parkPanel = c;
  }

  leaveParked() {
    this.phase = 'drive';
    if (this.parkPanel) {
      this.parkPanel.destroy();
      this.parkPanel = null;
    }
  }

  async openTailgate() {
    if (this.phase !== 'parked') return;
    this.phase = 'unload';
    this.run.parkDist = Math.abs(this.x - PARK_X);
    if (this.parkPanel) {
      this.tweens.add({ targets: this.parkPanel, alpha: 0, scale: 0.8, duration: 200 });
    }
    if (this.touch) {
      ['gas', 'brake', 'horn'].forEach((k) => this.touch.setVisible(k, false));
    }
    audio.stopEngine();

    const cam = this.cameras.main;
    cam.stopFollow();
    cam.pan(this.truck.container.x - 160, H / 2, 900, 'Sine.easeInOut');

    const { tailgate, present } = this.truck;
    const groundLocal = TRUCK.groundY - 8;

    await waitP(this, 500);
    audio.hydraulic(1);
    await tweenP(this, { targets: tailgate, rotation: -Math.PI / 2, duration: 1000, ease: 'Sine.inOut' });
    audio.thud(0.3);

    audio.rattle(1.2);
    await tweenP(this, { targets: present.container, x: TRUCK.tailgateX - 75, duration: 1200, ease: 'Sine.inOut' });

    audio.hydraulic(1.3);
    await Promise.all([
      tweenP(this, { targets: tailgate, y: groundLocal, duration: 1300, ease: 'Sine.inOut' }),
      tweenP(this, { targets: present.container, y: groundLocal - 8, duration: 1300, ease: 'Sine.inOut' }),
    ]);
    audio.thud(0.4);
    this.tweens.add({ targets: present.bow, scale: 1.25, duration: 160, yoyo: true });

    const t = txt(this, W / 2, 200, 'Breng het cadeau naar de voordeur!', { fontSize: '36px', fontStyle: 'bold', color: '#ffd36b' })
      .setOrigin(0.5)
      .setStroke('#0b1433', 6)
      .setScrollFactor(0)
      .setDepth(850);
    t.setAlpha(0);
    await tweenP(this, { targets: t, alpha: 1, duration: 400 });
    await waitP(this, 1400);

    cam.fadeOut(600, 0, 0, 0);
    await waitP(this, 650);
    this.scene.start('Delivery', { run: this.run });
  }
}

// 19-inch serverrack met knipperende statuslampjes.
// Oorsprong van de container = onderkant midden van het rack.

const RACK_W = 112;
const X0 = 14; // binnenkant tussen de rails
const UW = 84; // breedte van een 19"-unit

// Inhoud van het rack van boven naar beneden.
const UNITS = [
  { type: 'patch', h: 12 },
  { type: 'switch', h: 12 },
  { type: 'blank', h: 5 },
  { type: 'server2', h: 22 },
  { type: 'server2', h: 22 },
  { type: 'server1', h: 12 },
  { type: 'server1', h: 12 },
  { type: 'storage', h: 30 },
  { type: 'ups', h: 22 },
];

const GREEN = 0x39ff6a;
const AMBER = 0xffb020;
const BLUE = 0x3bb4ff;

/** Tekent het rack en geeft de posities van alle lampjes terug. */
function layout() {
  const leds = [];
  const units = [];
  let y = 14;
  for (const u of UNITS) {
    units.push({ ...u, y });
    const h = u.h;
    if (u.type === 'switch') {
      for (let i = 0; i < 12; i++) leds.push({ x: X0 + 8 + i * 6, y: y + 3, c: GREEN, blink: 0.35 });
    } else if (u.type === 'server2') {
      for (let i = 0; i < 6; i++) leds.push({ x: X0 + 8 + i * 10, y: y + h - 5, c: GREEN, blink: 0.25 });
      leds.push({ x: X0 + UW - 7, y: y + 5, c: BLUE, blink: 0 });
    } else if (u.type === 'server1') {
      for (let i = 0; i < 4; i++) leds.push({ x: X0 + 9 + i * 12, y: y + h - 4, c: GREEN, blink: 0.3 });
      leds.push({ x: X0 + UW - 7, y: y + 6, c: BLUE, blink: 0 });
    } else if (u.type === 'storage') {
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 6; i++) {
          leds.push({ x: X0 + 13 + i * 13, y: y + 5 + j * 13, c: (i + j) % 5 === 0 ? AMBER : GREEN, blink: 0.2 });
        }
      }
    } else if (u.type === 'ups') {
      leds.push({ x: X0 + UW - 9, y: y + 8, c: GREEN, blink: 0 });
      leds.push({ x: X0 + UW - 17, y: y + 8, c: AMBER, blink: 0.05 });
    }
    y += h + 1;
  }
  return { units, leds, height: y + 10 };
}

function drawRackTexture(scene, units, height) {
  if (scene.textures.exists('rack')) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  // kast
  g.fillStyle(0x15171c).fillRoundedRect(0, 0, RACK_W, height - 6, 4);
  g.fillStyle(0x2a2e36).fillRect(0, 0, RACK_W, 10);
  g.fillStyle(0xffffff).fillRoundedRect(2, -1, RACK_W - 4, 5, 2);
  // rails met gaatjes
  g.fillStyle(0x3a3f48).fillRect(6, 11, 7, height - 20).fillRect(RACK_W - 13, 11, 7, height - 20);
  g.fillStyle(0x15171c);
  for (let y = 14; y < height - 12; y += 6) g.fillRect(8, y, 3, 3).fillRect(RACK_W - 11, y, 3, 3);
  // pootjes
  g.fillStyle(0x2a2e36).fillRect(6, height - 6, 16, 6).fillRect(RACK_W - 22, height - 6, 16, 6);

  for (const u of units) {
    const { y, h } = u;
    if (u.type === 'blank') {
      g.fillStyle(0x23262d).fillRect(X0, y, UW, h);
      continue;
    }
    g.fillStyle(0x2c3038).fillRect(X0, y, UW, h);
    g.fillStyle(0x454b57).fillRect(X0, y, UW, 1);
    g.fillStyle(0x3a3f48).fillRect(X0 - 2, y, 3, h).fillRect(X0 + UW - 1, y, 3, h);

    if (u.type === 'patch') {
      g.fillStyle(0xd0d4da);
      for (let i = 0; i < 12; i++) g.fillRect(X0 + 6 + i * 6, y + 5, 4, 4);
    } else if (u.type === 'switch') {
      g.fillStyle(0x0d0f12);
      for (let i = 0; i < 12; i++) g.fillRect(X0 + 6 + i * 6, y + 5, 4, 5);
      g.lineStyle(1, 0x3bb4ff, 0.8).lineBetween(X0 + 8, y - 6, X0 + 8, y + 5);
      g.lineStyle(1, 0xffd23b, 0.8).lineBetween(X0 + 20, y - 6, X0 + 20, y + 5);
    } else if (u.type === 'server2' || u.type === 'server1') {
      const n = u.type === 'server2' ? 6 : 4;
      const bw = u.type === 'server2' ? 10 : 12;
      for (let i = 0; i < n; i++) {
        g.fillStyle(0x1b1e23).fillRect(X0 + 4 + i * bw, y + 3, bw - 1, h - 6);
        g.fillStyle(0x4a505c).fillRect(X0 + 4 + i * bw, y + 3, bw - 1, 1);
      }
      g.lineStyle(1, 0x1b1e23);
      for (let x = X0 + 66; x < X0 + UW - 12; x += 3) g.lineBetween(x, y + 3, x, y + h - 3);
    } else if (u.type === 'storage') {
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 6; i++) {
          g.fillStyle(0x1b1e23).fillRect(X0 + 4 + i * 13, y + 2 + j * 13, 12, 12);
          g.fillStyle(0x5a616d).fillRect(X0 + 5 + i * 13, y + 9 + j * 13, 6, 1);
        }
      }
    } else if (u.type === 'ups') {
      g.fillStyle(0x0f2a12).fillRect(X0 + 8, y + 5, 26, 11);
      g.fillStyle(0x39ff6a, 0.85).fillRect(X0 + 10, y + 7, 16, 2).fillRect(X0 + 10, y + 11, 10, 2);
      g.fillStyle(0x1b1e23).fillRect(X0 + 44, y + 6, 14, 10);
    }
  }
  g.generateTexture('rack', RACK_W, height);
  g.destroy();
}

export function createRack(scene, x, y) {
  const { units, leds, height } = layout();
  drawRackTexture(scene, units, height);

  const container = scene.add.container(x, y);
  const img = scene.add.image(0, 0, 'rack').setOrigin(0.5, 1);
  container.add(img);

  const ox = -RACK_W / 2;
  const oy = -height;
  const bulbs = leds.map((l) => {
    const glow = scene.add
      .image(ox + l.x, oy + l.y, 'glow')
      .setTint(l.c)
      .setScale(0.09)
      .setBlendMode(Phaser.BlendModes.ADD);
    const dot = scene.add.circle(ox + l.x, oy + l.y, 1.6, l.c);
    container.add([glow, dot]);
    return { glow, dot, blink: l.blink };
  });

  const timer = scene.time.addEvent({
    delay: 90,
    loop: true,
    callback: () => {
      for (const b of bulbs) {
        if (b.blink > 0 && Math.random() < b.blink) {
          const on = b.dot.alpha < 0.5;
          b.dot.setAlpha(on ? 1 : 0.15);
          b.glow.setAlpha(on ? 0.9 : 0);
        }
      }
    },
  });
  container.once('destroy', () => timer.remove());

  return { container, height };
}

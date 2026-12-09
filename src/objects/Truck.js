// Oranje bezorgtruck in PostNL-stijl, volledig met code getekend.
// Lokale coördinaten: (0,0) = midden van de carrosserie,
// wielen op (±120, 65), de grond ligt op y = 97.

import { createPresent } from './Present.js';
import { txt } from '../utils/helpers.js';

export const TRUCK = {
  wheelBase: 240,
  wheelOffsetY: 65,
  wheelRadius: 32,
  groundY: 97,
  tailgateX: -198,
  tailgateY: 63,
};

export function createTruck(scene, x, y, { wheels = true, headlight = true } = {}) {
  const container = scene.add.container(x, y);

  const present = createPresent(scene, -110, 55);
  const body = scene.add.image(0, 0, 'truckBody');

  const logo = txt(scene, -78, -44, 'PostNL', {
    fontFamily: '"Arial Black", "Arial Rounded MT Bold", Arial, sans-serif',
    fontSize: '50px',
    color: '#1d3a8a',
    fontStyle: 'bold',
  }).setOrigin(0.5);
  if (logo.width > 200) logo.setScale(200 / logo.width);
  const sub = txt(scene, -78, 4, 'Kerstpakketdienst', {
    fontSize: '17px',
    color: '#ffffff',
    fontStyle: 'bold italic',
  })
    .setOrigin(0.5)
    .setShadow(0, 1, '#a24000', 2, false, true);

  const tailgate = scene.add.image(TRUCK.tailgateX, TRUCK.tailgateY, 'tailgate').setOrigin(0.5, 1);

  const parts = [present.container, body, logo, sub, tailgate];

  if (headlight) {
    const beam = scene.add
      .image(250, 30, 'glow')
      .setScale(2.4, 0.7)
      .setTint(0xfff1b0)
      .setAlpha(0.45)
      .setBlendMode(Phaser.BlendModes.ADD);
    parts.push(beam);
  }

  let wheelR = null;
  let wheelF = null;
  if (wheels) {
    wheelR = scene.add.image(-120, TRUCK.wheelOffsetY, 'wheel');
    wheelF = scene.add.image(120, TRUCK.wheelOffsetY, 'wheel');
    parts.push(wheelR, wheelF);
  }

  container.add(parts);
  return { container, present, tailgate, wheelR, wheelF };
}

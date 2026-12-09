// Pallet met ingepakt kerstcadeau, label en strik.
// Oorsprong van de container = onderkant midden van de pallet.

import { txt } from '../utils/helpers.js';

export function createPresent(scene, x, y) {
  const container = scene.add.container(x, y);
  const pallet = scene.add.image(0, 0, 'pallet').setOrigin(0.5, 1);

  // "cargo" kan los kantelen ten opzichte van de pallet
  const cargo = scene.add.container(0, -20);
  const box = scene.add.image(0, 0, 'giftbox').setOrigin(0.5, 1);
  const bow = scene.add.image(0, -86, 'bow').setOrigin(0.5, 0.75);
  const labelBg = scene.add.image(0, -24, 'label');
  const label = txt(scene, 0, -24, 'Equinix – Kerstcadeau', {
    fontSize: '13px',
    color: '#1a1a1a',
    fontStyle: 'bold',
  }).setOrigin(0.5);
  if (label.width > 112) label.setScale(112 / label.width);

  cargo.add([box, labelBg, label, bow]);
  container.add([pallet, cargo]);
  return { container, cargo, bow };
}

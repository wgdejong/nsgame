// Alle graphics worden met code getekend en als texture opgeslagen.
// Er worden geen externe afbeeldingen of logo's gebruikt.

import { COLORS } from '../config.js';

function gen(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

function canvasTex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  draw(tex.getContext(), w, h);
  tex.refresh();
}

const SKIN = 0xf2c7a5;

export function generateTextures(scene) {
  // ---------- basis ----------
  canvasTex(scene, 'flake', 16, 16, (ctx) => {
    const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 16);
  });

  canvasTex(scene, 'glow', 128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

  canvasTex(scene, 'sky', 4, 720, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#060c26');
    g.addColorStop(0.5, '#14245a');
    g.addColorStop(1, '#3a5290');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 720);
  });

  gen(scene, 'px', 10, 6, (g) => g.fillStyle(0xffffff).fillRect(0, 0, 10, 6));

  gen(scene, 'moon', 100, 100, (g) => {
    g.fillStyle(0xfdf6d8).fillCircle(50, 50, 42);
    g.fillStyle(0xe9dfb8, 0.8).fillCircle(36, 40, 8).fillCircle(60, 62, 11).fillCircle(64, 32, 5);
  });

  // ---------- truck ----------
  gen(scene, 'truckBody', 380, 190, (g) => {
    const O = COLORS.orange;
    const OD = COLORS.orangeDark;
    const B = COLORS.blue;
    // cabine
    g.fillStyle(OD).fillPoints(
      [{ x: 262, y: 38 }, { x: 328, y: 38 }, { x: 350, y: 72 }, { x: 378, y: 92 }, { x: 378, y: 160 }, { x: 262, y: 160 }],
      true,
    );
    g.fillStyle(O).fillPoints(
      [{ x: 265, y: 41 }, { x: 326, y: 41 }, { x: 347, y: 74 }, { x: 375, y: 94 }, { x: 375, y: 157 }, { x: 265, y: 157 }],
      true,
    );
    // raam
    g.fillStyle(0x0f1d40).fillPoints(
      [{ x: 282, y: 50 }, { x: 322, y: 50 }, { x: 345, y: 84 }, { x: 345, y: 100 }, { x: 282, y: 100 }],
      true,
    );
    g.fillStyle(0x9fd3ff, 0.85).fillPoints(
      [{ x: 285, y: 53 }, { x: 320, y: 53 }, { x: 342, y: 85 }, { x: 342, y: 97 }, { x: 285, y: 97 }],
      true,
    );
    g.lineStyle(3, 0xffffff, 0.5).lineBetween(292, 90, 312, 58);
    // deur
    g.lineStyle(2, OD, 1).strokeRoundedRect(276, 46, 74, 108, 6);
    g.fillStyle(0x222222).fillRoundedRect(290, 108, 16, 5, 2);
    // laadbak
    g.fillStyle(OD).fillRoundedRect(0, 8, 262, 152, 10);
    g.fillStyle(O).fillRoundedRect(3, 11, 256, 146, 8);
    g.lineStyle(2, OD, 0.5);
    g.lineBetween(4, 112, 258, 112);
    // strepen
    g.fillStyle(0xffffff).fillRect(3, 124, 372, 4);
    g.fillStyle(B).fillRect(3, 128, 372, 18);
    // bumper en lampen
    g.fillStyle(0x2b2b2b).fillRoundedRect(330, 150, 50, 12, 4);
    g.fillStyle(0xfff2a8).fillRoundedRect(366, 104, 12, 16, 3);
    g.fillStyle(0xff3030).fillRect(0, 96, 6, 20);
    // spiegel
    g.fillStyle(0x222222).fillRect(272, 60, 6, 22);
    // sneeuw op het dak
    g.fillStyle(0xffffff);
    g.fillRoundedRect(0, 1, 262, 12, 6);
    for (let i = 0; i < 11; i++) g.fillCircle(10 + i * 24, 5, 5 + (i % 3) * 2);
    g.fillRoundedRect(264, 31, 62, 9, 4);
    // krans op de laadbak
    g.lineStyle(7, 0x1e7b3a).strokeCircle(236, 44, 15);
    g.fillStyle(0xd62828).fillCircle(224, 36, 3).fillCircle(246, 50, 3).fillCircle(232, 58, 3);
    g.fillStyle(0xd62828).fillTriangle(236, 59, 226, 66, 230, 56).fillTriangle(236, 59, 246, 66, 242, 56);
    // wielkasten
    g.fillStyle(0x161616).fillCircle(70, 160, 37).fillCircle(310, 160, 37);
  });

  gen(scene, 'wheel', 64, 64, (g) => {
    g.fillStyle(0x1b1b1b).fillCircle(32, 32, 31);
    g.lineStyle(2, 0x333333).strokeCircle(32, 32, 26);
    g.fillStyle(0xbfc5cc).fillCircle(32, 32, 16);
    g.fillStyle(0x8a929c).fillCircle(32, 32, 7);
    g.fillStyle(0x3a3f47);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      g.fillCircle(32 + Math.cos(a) * 11, 32 + Math.sin(a) * 11, 2.4);
    }
    g.fillStyle(0xffffff, 0.8).fillCircle(32 + 22, 32, 2);
  });

  gen(scene, 'tailgate', 16, 150, (g) => {
    g.fillStyle(0x6f7882).fillRect(0, 0, 16, 150);
    g.fillStyle(0x9aa3ad).fillRect(2, 2, 12, 146);
    g.fillStyle(0xb9c1ca);
    for (let y = 26; y < 146; y += 10) g.fillRect(5, y, 6, 3);
    for (let i = 0; i < 4; i++) g.fillStyle(i % 2 ? 0xffffff : 0xe02020).fillRect(0, i * 6, 16, 6);
  });

  // ---------- pallet en cadeau ----------
  gen(scene, 'pallet', 140, 20, (g) => {
    g.fillStyle(0x9c6a3a).fillRect(0, 0, 140, 6);
    g.fillStyle(0x7d5129).fillRect(2, 6, 18, 10).fillRect(61, 6, 18, 10).fillRect(120, 6, 18, 10);
    g.fillStyle(0x9c6a3a).fillRect(0, 16, 140, 4);
    g.lineStyle(1, 0x5e3b1c, 0.8).strokeRect(0, 0, 140, 6);
    g.lineBetween(46, 0, 46, 6).lineBetween(94, 0, 94, 6);
  });

  gen(scene, 'giftbox', 128, 88, (g) => {
    g.fillStyle(0xa00c24).fillRect(0, 0, 128, 88);
    g.fillStyle(COLORS.red).fillRect(0, 0, 118, 88);
    g.fillStyle(0xffffff, 0.35);
    for (let y = 8; y < 88; y += 16) {
      for (let x = 8 + ((y / 16) % 2) * 8; x < 118; x += 16) g.fillCircle(x, y, 2);
    }
    g.fillStyle(COLORS.gold).fillRect(54, 0, 16, 88);
    g.fillStyle(COLORS.gold).fillRect(0, 22, 128, 12);
    g.fillStyle(0xffffff, 0.35).fillRect(56, 0, 4, 88);
    g.lineStyle(2, 0x70081a, 1).strokeRect(1, 1, 126, 86);
  });

  gen(scene, 'bow', 80, 44, (g) => {
    g.fillStyle(0xd4a017).fillTriangle(38, 26, 26, 44, 34, 42).fillTriangle(42, 26, 54, 44, 46, 42);
    g.fillStyle(COLORS.gold).fillEllipse(22, 20, 40, 26).fillEllipse(58, 20, 40, 26);
    g.fillStyle(0xd4a017).fillEllipse(24, 20, 20, 12).fillEllipse(56, 20, 20, 12);
    g.fillStyle(0xffe08a).fillCircle(40, 22, 9);
  });

  gen(scene, 'label', 120, 24, (g) => {
    g.fillStyle(0xffffff).fillRoundedRect(0, 0, 120, 24, 5);
    g.lineStyle(2, COLORS.red).strokeRoundedRect(2, 2, 116, 20, 4);
  });

  // ---------- pompwagen en bezorger ----------
  gen(scene, 'jack', 200, 60, (g) => {
    // handvat (links)
    g.lineStyle(5, 0x333333).lineBetween(34, 24, 8, 4);
    g.fillStyle(0x111111).fillRoundedRect(0, 0, 18, 9, 4);
    // pomp
    g.fillStyle(0xa51d1d).fillRoundedRect(22, 22, 22, 26, 4);
    g.fillStyle(0x9aa3ad).fillRect(29, 12, 8, 12);
    // vorken
    g.fillStyle(0xd62828).fillRect(36, 40, 162, 8);
    g.fillStyle(0xff4d4d).fillRect(36, 40, 162, 2);
    // wielen
    g.fillStyle(0x222222).fillCircle(34, 50, 10).fillCircle(70, 53, 6).fillCircle(186, 53, 6);
    g.fillStyle(0x9aa3ad).fillCircle(34, 50, 4);
  });

  gen(scene, 'courier', 56, 112, (g) => {
    // benen
    g.fillStyle(COLORS.blue).fillRect(16, 74, 10, 32).fillRect(30, 74, 10, 32);
    g.fillStyle(0x111111).fillRoundedRect(13, 103, 15, 9, 3).fillRoundedRect(28, 103, 17, 9, 3);
    // jas
    g.fillStyle(COLORS.orange).fillRoundedRect(12, 34, 32, 46, 9);
    g.fillStyle(0xdfe6ee).fillRect(12, 64, 32, 4);
    g.fillStyle(COLORS.blue).fillRect(26, 36, 4, 40);
    // arm naar het handvat
    g.lineStyle(9, COLORS.orangeDark).lineBetween(34, 42, 51, 55);
    g.fillStyle(SKIN).fillCircle(52, 56, 5);
    // hoofd met pet
    g.fillStyle(SKIN).fillCircle(28, 22, 12);
    g.fillStyle(COLORS.blue).fillRoundedRect(16, 6, 25, 11, { tl: 9, tr: 9, bl: 0, br: 0 });
    g.fillStyle(COLORS.blue).fillRect(34, 14, 12, 4);
    g.fillStyle(0x222222).fillCircle(33, 23, 2);
    g.lineStyle(2, 0x7a3b2a).lineBetween(30, 29, 36, 29);
  });

  // ---------- obstakels ----------
  gen(scene, 'bike', 116, 72, (g) => {
    g.lineStyle(4, 0x222222).strokeCircle(24, 48, 21).strokeCircle(90, 48, 21);
    g.lineStyle(1, 0x777777);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      g.lineBetween(24 - Math.cos(a) * 19, 48 - Math.sin(a) * 19, 24 + Math.cos(a) * 19, 48 + Math.sin(a) * 19);
      g.lineBetween(90 - Math.cos(a) * 19, 48 - Math.sin(a) * 19, 90 + Math.cos(a) * 19, 48 + Math.sin(a) * 19);
    }
    g.lineStyle(5, 0x2d6cdf);
    g.lineBetween(24, 48, 52, 48).lineBetween(52, 48, 44, 22).lineBetween(44, 22, 80, 22);
    g.lineBetween(80, 22, 90, 48).lineBetween(52, 48, 80, 22).lineBetween(24, 48, 44, 22);
    g.lineStyle(4, 0x333333).lineBetween(80, 22, 82, 8).lineBetween(76, 8, 92, 8);
    g.fillStyle(0x222222).fillRoundedRect(34, 12, 20, 7, 3);
    g.fillStyle(0xffffff).fillRoundedRect(33, 8, 22, 6, 3).fillRoundedRect(74, 4, 20, 5, 2);
    g.fillStyle(0x8b5a2b).fillRect(6, 22, 34, 5);
  });

  gen(scene, 'sled', 100, 44, (g) => {
    g.lineStyle(4, 0x9aa3ad).lineBetween(6, 38, 86, 38);
    g.beginPath();
    g.arc(88, 30, 8, Math.PI / 2, -Math.PI / 2, true);
    g.strokePath();
    g.fillStyle(0x7d5129).fillRect(18, 22, 6, 16).fillRect(66, 22, 6, 16);
    g.fillStyle(0xb5462b).fillRoundedRect(8, 14, 82, 10, 3);
    g.fillStyle(0xffffff).fillRoundedRect(10, 8, 60, 8, 4);
  });

  gen(scene, 'snowman', 80, 120, (g) => {
    g.fillStyle(0xdde7f3).fillCircle(42, 92, 28);
    g.fillStyle(0xffffff).fillCircle(40, 90, 27).fillCircle(40, 52, 20).fillCircle(40, 24, 14);
    g.fillStyle(0x222222).fillRect(26, 10, 28, 4).fillRect(30, 0, 20, 12);
    g.fillStyle(0x222222).fillCircle(35, 22, 2).fillCircle(46, 22, 2);
    g.fillStyle(0x222222).fillCircle(40, 48, 2.5).fillCircle(40, 58, 2.5).fillCircle(40, 84, 3);
    g.fillStyle(0xff8c1a).fillTriangle(40, 26, 40, 30, 56, 29);
    g.fillStyle(COLORS.red).fillRoundedRect(26, 34, 30, 7, 3).fillRect(44, 36, 7, 18);
    g.lineStyle(3, 0x6b4423).lineBetween(22, 50, 4, 36).lineBetween(58, 50, 76, 38);
  });

  gen(scene, 'bin', 58, 80, (g) => {
    g.fillStyle(0x2e7d32).fillRoundedRect(6, 12, 46, 62, 4);
    g.fillStyle(0x1b5e20).fillRoundedRect(2, 6, 54, 10, 3);
    g.fillStyle(0xffffff).fillRoundedRect(0, 0, 58, 9, 4);
    g.lineStyle(2, 0x1b5e20).lineBetween(16, 22, 16, 66).lineBetween(42, 22, 42, 66);
    g.fillStyle(0x222222).fillCircle(14, 74, 6).fillCircle(44, 74, 6);
  });

  gen(scene, 'dog', 84, 60, (g) => {
    g.lineStyle(5, 0x7a4a22).lineBetween(16, 28, 4, 12);
    g.fillStyle(0x8b5a2b).fillEllipse(40, 32, 52, 24);
    g.fillStyle(0x7a4a22).fillRect(20, 38, 7, 20).fillRect(30, 38, 7, 20).fillRect(48, 38, 7, 20).fillRect(57, 38, 7, 20);
    g.fillStyle(0x8b5a2b).fillCircle(66, 20, 13);
    g.fillStyle(0xa7744a).fillEllipse(78, 25, 16, 11);
    g.fillStyle(0x222222).fillCircle(84, 23, 3).fillCircle(68, 16, 2.2);
    g.fillStyle(0x5e3b1c).fillEllipse(58, 18, 10, 20);
    g.fillStyle(COLORS.red).fillRect(56, 28, 6, 12);
    g.fillStyle(COLORS.gold).fillCircle(60, 41, 3);
  });

  // ---------- huizen ----------
  const variants = [
    { wall: 0x6d8bb3, roof: 0x34384f, door: 0x8e3b2f },
    { wall: 0xd9c7a3, roof: 0x5a3d2b, door: 0x1e5a8a },
    { wall: 0x9b4a3a, roof: 0x2f3b4f, door: 0x2e6b3a },
  ];
  variants.forEach((v, i) => gen(scene, `house${i}`, 300, 300, (g) => drawHouse(g, v)));

  gen(scene, 'martinHouse', 520, 380, drawMartinHouse);

  gen(scene, 'door', 84, 150, (g) => {
    g.fillStyle(0x17502b).fillRect(0, 0, 84, 150);
    g.fillStyle(0x1f6b3a).fillRect(3, 3, 78, 144);
    g.lineStyle(3, 0x17502b).strokeRect(12, 76, 60, 60);
    g.fillStyle(COLORS.gold).fillCircle(70, 84, 4.5).fillRect(30, 106, 24, 5);
    g.lineStyle(11, 0x2e7d32).strokeCircle(42, 40, 18);
    g.lineStyle(3, 0x4caf50).strokeCircle(42, 40, 22);
    g.fillStyle(0xd62828).fillCircle(30, 30, 3).fillCircle(55, 36, 3).fillCircle(36, 54, 3).fillCircle(50, 24, 3);
    g.fillStyle(0xd62828).fillTriangle(42, 58, 30, 68, 34, 56).fillTriangle(42, 58, 54, 68, 50, 56).fillCircle(42, 58, 5);
  });

  gen(scene, 'sign', 130, 46, (g) => {
    g.fillStyle(0x5e3b1c).fillRoundedRect(0, 0, 130, 46, 8);
    g.fillStyle(0x8b5a2b).fillRoundedRect(3, 3, 124, 40, 6);
    g.lineStyle(1, 0x6b4423, 0.6).lineBetween(8, 16, 122, 16).lineBetween(8, 30, 122, 30);
    g.fillStyle(0x1e7b3a).fillEllipse(10, 8, 14, 8).fillEllipse(20, 6, 14, 8);
    g.fillStyle(0xd62828).fillCircle(14, 11, 3);
    g.fillStyle(0xffffff).fillRoundedRect(4, 0, 122, 5, 3);
  });

  gen(scene, 'tree', 130, 200, (g) => {
    g.fillStyle(0x5e3b1c).fillRect(58, 170, 14, 30);
    const layers = [
      [65, 10, 20, 90, 110, 90],
      [65, 50, 10, 140, 120, 140],
      [65, 90, 0, 180, 130, 180],
    ];
    for (const [x0, y0, x1, y1, x2, y2] of layers) {
      g.fillStyle(0x1b5e3a).fillTriangle(x0, y0, x1, y1, x2, y2);
      g.fillStyle(0xffffff).fillTriangle(x0, y0, x0 - 14, y0 + 22, x0 + 14, y0 + 22);
      g.fillStyle(0xffffff, 0.9).fillRect(x1 + 6, y1 - 5, x2 - x1 - 12, 5);
    }
  });

  gen(scene, 'lamp', 60, 270, (g) => {
    g.fillStyle(0x2b2f3a).fillRect(14, 30, 8, 236).fillRoundedRect(6, 252, 24, 18, 4);
    g.fillStyle(0x2b2f3a).fillRect(14, 26, 34, 6);
    g.fillStyle(0x2b2f3a).fillRoundedRect(36, 28, 22, 10, 3);
    g.fillStyle(0xfff1b0).fillRoundedRect(38, 36, 18, 7, 3);
    g.fillStyle(0xffffff).fillRoundedRect(10, 22, 48, 6, 3);
  });

  gen(scene, 'parksign', 50, 150, (g) => {
    g.fillStyle(0x8a929c).fillRect(22, 40, 6, 110);
    g.fillStyle(0xffffff).fillRoundedRect(2, 0, 46, 46, 6);
    g.fillStyle(0x1e5ac8).fillRoundedRect(5, 3, 40, 40, 5);
    g.fillStyle(0xffffff).fillRect(16, 10, 6, 26).fillCircle(26, 17, 8);
    g.fillStyle(0x1e5ac8).fillCircle(26, 17, 3.5);
  });

  gen(scene, 'bumpsign', 60, 130, (g) => {
    g.fillStyle(0x8a929c).fillRect(27, 46, 6, 84);
    g.fillStyle(0xd62828).fillTriangle(30, 0, 0, 52, 60, 52);
    g.fillStyle(0xffffff).fillTriangle(30, 10, 9, 46, 51, 46);
    g.fillStyle(0x222222).fillEllipse(30, 40, 30, 12);
    g.fillStyle(0xffffff).fillRect(12, 40, 36, 6);
  });

  // ---------- Martin ----------
  gen(scene, 'm_leg', 18, 48, (g) => {
    g.fillStyle(0x2a3d66).fillRect(2, 0, 14, 40);
    g.fillStyle(0x222222).fillRoundedRect(0, 38, 18, 10, 4);
  });

  gen(scene, 'm_body', 60, 66, (g) => {
    g.fillStyle(0xb3122e).fillRoundedRect(0, 0, 60, 66, 14);
    g.lineStyle(4, 0xffffff);
    g.beginPath();
    g.moveTo(4, 24);
    for (let x = 4; x <= 56; x += 8) g.lineTo(x + 4, x % 16 === 4 ? 30 : 24);
    g.strokePath();
    g.fillStyle(0x1e7b3a).fillTriangle(30, 36, 20, 58, 40, 58);
    g.fillStyle(COLORS.gold).fillCircle(30, 36, 3.5);
    g.fillStyle(0xffffff).fillCircle(26, 48, 2).fillCircle(34, 53, 2);
    g.fillStyle(0xffffff).fillRect(0, 60, 60, 6);
  });

  gen(scene, 'm_arm', 16, 54, (g) => {
    g.fillStyle(0xb3122e).fillRoundedRect(1, 0, 14, 42, 7);
    g.fillStyle(0xffffff).fillRect(1, 37, 14, 5);
    g.fillStyle(SKIN).fillCircle(8, 47, 6.5);
  });

  const drawHeadBase = (g) => {
    g.fillStyle(SKIN).fillCircle(7, 36, 5).fillCircle(53, 36, 5);
    g.fillStyle(SKIN).fillCircle(30, 36, 24);
    g.fillStyle(0x5b3a1e).fillEllipse(30, 16, 50, 22);
    g.fillStyle(0x5b3a1e).fillTriangle(8, 18, 8, 34, 16, 18).fillTriangle(52, 18, 52, 34, 44, 18);
    g.fillStyle(0xe0a989).fillCircle(30, 41, 3.5);
  };

  gen(scene, 'm_head', 60, 62, (g) => {
    drawHeadBase(g);
    g.fillStyle(0x222222).fillCircle(21, 34, 3).fillCircle(39, 34, 3);
    g.lineStyle(2, 0x7a3b2a).lineBetween(24, 50, 36, 50);
  });

  gen(scene, 'm_head_happy', 60, 62, (g) => {
    drawHeadBase(g);
    g.lineStyle(3, 0x222222);
    g.beginPath();
    g.arc(21, 37, 5, Math.PI, Math.PI * 2);
    g.strokePath();
    g.beginPath();
    g.arc(39, 37, 5, Math.PI, Math.PI * 2);
    g.strokePath();
    g.fillStyle(0x7a1f1f);
    g.beginPath();
    g.arc(30, 46, 11, 0, Math.PI);
    g.closePath();
    g.fillPath();
    g.fillStyle(0xffffff).fillRect(22, 46, 16, 3);
    g.fillStyle(0xff8a8a, 0.55).fillCircle(14, 44, 5).fillCircle(46, 44, 5);
  });

  gen(scene, 'm_hat', 66, 50, (g) => {
    g.fillStyle(COLORS.red).fillTriangle(6, 40, 40, 4, 60, 40);
    g.fillStyle(0xffffff).fillRoundedRect(0, 36, 66, 13, 6);
    g.fillStyle(0xffffff).fillCircle(48, 8, 7);
  });
}

function drawSnowRoof(g, left, peakX, peakY, right, eaveY) {
  g.fillStyle(0xffffff).fillPoints(
    [
      { x: left - 4, y: eaveY },
      { x: peakX, y: peakY - 6 },
      { x: right + 4, y: eaveY },
      { x: right - 10, y: eaveY + 4 },
      { x: peakX, y: peakY + 14 },
      { x: left + 10, y: eaveY + 4 },
    ],
    true,
  );
  // ijspegels
  g.fillStyle(0xdff3ff);
  for (let x = left + 14; x < right - 10; x += 18) {
    const len = 6 + ((x * 7) % 11);
    g.fillTriangle(x - 3, eaveY + 2, x + 3, eaveY + 2, x, eaveY + 2 + len);
  }
}

function drawWindow(g, x, y, w, h, withTree = false) {
  g.fillStyle(0xffffff).fillRect(x - 4, y - 4, w + 8, h + 8);
  g.fillStyle(0xffd36b).fillRect(x, y, w, h);
  g.fillStyle(0xffe9a8).fillRect(x + 4, y + 4, w / 2 - 6, h / 2 - 6);
  if (withTree) {
    const cx = x + w * 0.3;
    g.fillStyle(0x1e7b3a).fillTriangle(cx, y + 10, cx - 16, y + h, cx + 16, y + h);
    g.fillStyle(COLORS.gold).fillCircle(cx, y + 10, 3);
    g.fillStyle(0xd62828).fillCircle(cx - 5, y + h - 14, 2).fillCircle(cx + 6, y + h - 24, 2);
  }
  g.fillStyle(0xffffff).fillRect(x + w / 2 - 2, y, 4, h).fillRect(x, y + h / 2 - 2, w, 4);
  g.fillStyle(0xffffff).fillRect(x - 6, y + h + 2, w + 12, 6);
}

function drawHouse(g, v) {
  // schoorsteen
  g.fillStyle(0x6b3a2a).fillRect(198, 46, 26, 60);
  g.fillStyle(0xffffff).fillRoundedRect(194, 40, 34, 9, 4);
  // muur
  g.fillStyle(v.wall).fillRect(30, 120, 240, 180);
  g.fillStyle(0x000000, 0.12).fillRect(30, 120, 240, 10);
  // dak
  g.fillStyle(v.roof).fillTriangle(10, 132, 150, 30, 290, 132);
  drawSnowRoof(g, 10, 150, 30, 290, 130);
  // ramen en deur
  drawWindow(g, 58, 160, 60, 50);
  drawWindow(g, 182, 160, 60, 50);
  g.fillStyle(0xffffff).fillRect(126, 216, 48, 84);
  g.fillStyle(v.door).fillRect(130, 220, 40, 80);
  g.fillStyle(COLORS.gold).fillCircle(162, 262, 3);
  g.fillStyle(0xffffff).fillRect(120, 294, 60, 6);
  // zolderraam
  g.fillStyle(0xffffff).fillCircle(150, 92, 16);
  g.fillStyle(0xffd36b).fillCircle(150, 92, 12);
}

function drawMartinHouse(g) {
  // schoorsteen
  g.fillStyle(0x7a3626).fillRect(372, 40, 40, 90);
  g.fillStyle(0xffffff).fillRoundedRect(366, 34, 52, 12, 5);
  // muur met bakstenen
  g.fillStyle(0xa94a35).fillRect(40, 150, 440, 230);
  g.lineStyle(1, 0x8a3a28, 0.7);
  for (let y = 158, row = 0; y < 380; y += 12, row++) {
    g.lineBetween(40, y, 480, y);
    for (let x = 40 + (row % 2) * 15; x < 480; x += 30) g.lineBetween(x, y, x, y + 12);
  }
  // dak
  g.fillStyle(0x3a2e2e).fillTriangle(10, 162, 260, 20, 510, 162);
  g.lineStyle(2, 0x2a2020, 0.8);
  for (let i = 1; i < 6; i++) {
    const y = 20 + i * 24;
    const half = ((y - 20) / 142) * 250;
    g.lineBetween(260 - half, y, 260 + half, y);
  }
  drawSnowRoof(g, 10, 260, 20, 510, 160);
  // deuropening (de deur zelf is een los plaatje)
  g.fillStyle(0xf3efe6).fillRect(210, 222, 100, 158);
  g.fillStyle(0x5a3418).fillRect(218, 230, 84, 150);
  g.fillStyle(0xffc46b, 0.55).fillRect(226, 238, 68, 142);
  g.fillStyle(0xffe0a0, 0.6).fillRect(240, 250, 40, 130);
  // ramen
  drawWindow(g, 82, 250, 100, 76, true);
  drawWindow(g, 338, 250, 100, 76);
  drawWindow(g, 102, 178, 80, 44);
  drawWindow(g, 338, 178, 80, 44);
  // zolderraam
  g.fillStyle(0xffffff).fillCircle(260, 104, 24);
  g.fillStyle(0xffd36b).fillCircle(260, 104, 19);
  g.fillStyle(0xffffff).fillRect(258, 85, 4, 38).fillRect(241, 102, 38, 4);
  // stoep voor de deur
  g.fillStyle(0x9aa3ad).fillRect(196, 372, 128, 8);
  g.fillStyle(0xffffff).fillRect(196, 370, 128, 3);
}

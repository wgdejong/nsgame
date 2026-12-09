// Martin: opgebouwd uit losse delen zodat hij kan dansen.
// Oorsprong van de container = tussen zijn voeten.

export function createMartin(scene, x, y) {
  const container = scene.add.container(x, y);
  const rig = scene.add.container(0, 0);

  const legL = scene.add.image(-10, -46, 'm_leg').setOrigin(0.5, 0);
  const legR = scene.add.image(10, -46, 'm_leg').setOrigin(0.5, 0);
  const body = scene.add.image(0, -40, 'm_body').setOrigin(0.5, 1);
  const armL = scene.add.image(-30, -98, 'm_arm').setOrigin(0.5, 0.08).setRotation(0.2);
  const armR = scene.add.image(30, -98, 'm_arm').setOrigin(0.5, 0.08).setRotation(-0.2);
  const headC = scene.add.container(0, -100);
  const head = scene.add.image(0, 0, 'm_head').setOrigin(0.5, 1);
  const hat = scene.add.image(5, -50, 'm_hat').setOrigin(0.5, 1).setRotation(0.12);
  headC.add([head, hat]);

  rig.add([legL, legR, body, armL, armR, headC]);
  container.add(rig);

  const tweens = [];

  return {
    container,
    setHappy() {
      head.setTexture('m_head_happy');
    },
    wave() {
      tweens.push(
        scene.tweens.add({ targets: armR, rotation: -2.7, duration: 250, yoyo: true, repeat: 3, ease: 'Sine.inOut' }),
      );
    },
    dance() {
      tweens.forEach((t) => t.stop());
      const add = (cfg) => tweens.push(scene.tweens.add({ repeat: -1, yoyo: true, ease: 'Sine.inOut', ...cfg }));
      add({ targets: rig, y: -16, duration: 230 });
      add({ targets: rig, rotation: { from: -0.09, to: 0.09 }, duration: 460 });
      add({ targets: armL, rotation: { from: 0.4, to: 2.7 }, duration: 300 });
      add({ targets: armR, rotation: { from: -2.7, to: -0.4 }, duration: 300 });
      add({ targets: headC, rotation: { from: -0.15, to: 0.15 }, duration: 460, delay: 120 });
      add({ targets: legL, rotation: { from: 0.25, to: -0.1 }, duration: 230 });
      add({ targets: legR, rotation: { from: 0.1, to: -0.25 }, duration: 230 });
    },
  };
}

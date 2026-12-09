import { FONT } from '../config.js';

/** Tekst met de standaard font en scherpe weergave op hi-dpi schermen. */
export function txt(scene, x, y, str, style = {}) {
  return scene.add.text(x, y, str, {
    fontFamily: FONT,
    fontSize: '24px',
    color: '#ffffff',
    resolution: Math.min(2, window.devicePixelRatio || 1) * 1.5,
    ...style,
  });
}

/** Zet een object (en bij een container: alle kinderen) vast op het scherm. */
export function fixed(obj) {
  obj.setScrollFactor(0);
  if (obj.list) obj.list.forEach(fixed);
  return obj;
}

/** Tween als Promise, handig voor animatiereeksen met async/await. */
export function tweenP(scene, config) {
  return new Promise((resolve) => {
    scene.tweens.add({ ...config, onComplete: () => resolve() });
  });
}

export function waitP(scene, ms) {
  return new Promise((resolve) => scene.time.delayedCall(ms, resolve));
}

export function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

export const storage = {
  get(key, fallback = null) {
    try {
      const v = window.localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      /* privémodus: negeren */
    }
  },
};

export function isTouch(scene) {
  return !!scene.sys.game.device.input.touch;
}

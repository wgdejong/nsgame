// Gedeelde constanten voor het hele spel.

/** Versie van het spel: verhoog dit bij elke wijziging. */
export const VERSION = '1.2.2';

/**
 * Build-id: lokaal 'dev'. De GitHub Pages-workflow vervangt dit
 * automatisch door de korte commit-hash, zodat je online kunt zien
 * welke push er draait.
 */
export const BUILD = 'dev';

export const W = 1280;
export const H = 720;

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export const COLORS = {
  orange: 0xff6a13,
  orangeDark: 0xd9530a,
  blue: 0x1d3a8a,
  blueLight: 0x3b6fd8,
  night: 0x0b1433,
  snow: 0xf4f8ff,
  red: 0xc8102e,
  gold: 0xf2c14e,
  green: 0x1e7b3a,
};

export const STORAGE = {
  muted: 'kerstbezorging.muted',
  highscore: 'kerstbezorging.highscore',
};

/** 1 pixel in de wereld = 2 cm (voor parkeer-afwijking). */
export const CM_PER_PX = 2;

/** 12 px/s = 1 km/u (voor de snelheidsmeter). */
export const PX_PER_KMH = 12;

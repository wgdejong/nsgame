// Puntentelling op basis van de gegevens van één rit.

import { CM_PER_PX } from '../config.js';
import { fmtTime } from './helpers.js';

export const DRIVE_PAR = 22; // seconden
export const DELIVERY_PAR = 15; // seconden

export function parkingPoints(distPx) {
  if (distPx <= 6) return 1000;
  return Math.max(0, Math.round(1000 - (distPx - 6) * 6));
}

export function parkingRating(distPx) {
  if (distPx <= 6) return 'Perfect!';
  if (distPx <= 25) return 'Heel netjes!';
  if (distPx <= 60) return 'Prima';
  if (distPx <= 110) return 'Mwah…';
  return 'Nogal scheef';
}

export function newRun() {
  return { driveTime: 0, deliverTime: 0, parkDist: 0, damage: 0, bumpHits: 0, hits: 0, drops: 0 };
}

export function computeScore(run) {
  const park = parkingPoints(run.parkDist);
  const speed = Math.max(0, Math.round(1500 - Math.max(0, run.driveTime - DRIVE_PAR) * 35));
  const time = Math.max(0, Math.round(1500 - Math.max(0, run.deliverTime - DELIVERY_PAR) * 45));
  const intact = Math.max(0, 100 - Math.round(run.damage));
  const care = Math.round(1500 * (intact / 100));

  const rows = [
    { label: 'Parkeren', detail: `${Math.round(run.parkDist * CM_PER_PX)} cm naast het vak`, points: park },
    { label: 'Snelheid (rit)', detail: `${fmtTime(run.driveTime)} onderweg`, points: speed },
    { label: 'Bezorgtijd', detail: `${fmtTime(run.deliverTime)} naar de deur`, points: time },
    {
      label: 'Pakket heel',
      detail: `${intact}% heel · ${run.drops}× gevallen`,
      points: care,
    },
  ];
  const total = rows.reduce((s, r) => s + r.points, 0);
  const stars = total >= 4800 ? 3 : total >= 3300 ? 2 : 1;
  return { rows, total, stars };
}

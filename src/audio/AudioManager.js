// Alle geluiden worden live gemaakt met de Web Audio API:
// geen audiobestanden nodig. De muziek is "Jingle Bells"
// (James Lord Pierpont, 1857 – publiek domein).

import { STORAGE } from '../config.js';
import { storage } from '../utils/helpers.js';

const NOTE = { C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72 };
const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);
const rand = (a, b) => a + Math.random() * (b - a);

// Melodie van het refrein, [noot, duur in tellen]. 16 maten van 4 tellen.
const LINE_A = [
  ['E4', 1], ['E4', 1], ['E4', 2],
  ['E4', 1], ['E4', 1], ['E4', 2],
  ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5],
  ['E4', 4],
];
const LINE_B = [
  ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
  ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
  ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1],
  ['D4', 2], ['G4', 2],
];
const LINE_D = [
  ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
  ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
  ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1],
  ['C4', 4],
];
const MELODY = [...LINE_A, ...LINE_B, ...LINE_A, ...LINE_D];

// Akkoord per maat: [grondtoon, kwint] (MIDI-nummers voor de bas)
const C = [48, 43], F = [41, 48], G = [43, 50], D = [50, 45];
const BARS = [C, C, C, C, F, C, D, G, C, C, C, C, F, C, G, C];

function buildSong() {
  const events = [];
  let t = 0;
  for (const [n, d] of MELODY) {
    events.push({ t, type: 'bell', midi: NOTE[n] + 12, dur: d });
    t += d;
  }
  BARS.forEach(([root, fifth], i) => {
    events.push({ t: i * 4, type: 'bass', midi: root, dur: 1.8 });
    events.push({ t: i * 4 + 2, type: 'bass', midi: fifth, dur: 1.8 });
  });
  for (let b = 0; b < 64; b += 0.5) {
    events.push({ t: b, type: 'jingle', acc: b % 1 === 0 });
  }
  events.sort((a, b) => a.t - b.t);
  return events;
}

class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = storage.get(STORAGE.muted) === '1';
    this.bpm = 150;
    this.loopBeats = 64;
    this.events = buildSong();
    this.musicTimer = null;
    this.engine = null;
  }

  init(game) {
    if (this.ctx) return;
    let ctx = game.sound && game.sound.context;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(ctx.destination);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.14;
    this.musicBus.connect(this.master);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.5;
    this.sfxBus.connect(this.master);

    // Witte ruis voor sneeuw-belletjes, bonken en gejuich
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const unlock = () => this.resume();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('touchend', unlock);
    window.addEventListener('keydown', unlock);
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    storage.set(STORAGE.muted, m ? '1' : '0');
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.03);
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // ---------- bouwstenen ----------

  tone(freq, dur, { type = 'sine', vol = 0.3, when = 0, slide = null, attack = 0.005, dest = null } = {}) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  noise(dur, { vol = 0.3, when = 0, filter = 'lowpass', freq = 1000, q = 1, attack = 0.005, dest = null } = {}) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || this.sfxBus);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
  }

  // ---------- geluidseffecten ----------

  click() { this.tone(880, 0.06, { type: 'square', vol: 0.08 }); }
  pop() { this.tone(500, 0.08, { type: 'sine', vol: 0.2, slide: 1100 }); }
  beep() { this.tone(1050, 0.14, { type: 'square', vol: 0.07 }); }

  thud(strength = 1) {
    this.tone(110, 0.22, { type: 'sine', vol: 0.5 * strength, slide: 45 });
    this.noise(0.15, { vol: 0.35 * strength, freq: 500 });
  }

  crash() {
    this.noise(0.5, { vol: 0.5, freq: 1400 });
    this.tone(140, 0.4, { type: 'triangle', vol: 0.4, slide: 50 });
    this.noise(0.25, { vol: 0.2, when: 0.12, filter: 'highpass', freq: 3000 });
  }

  whistle() {
    this.tone(rand(1300, 1700), 0.9, { type: 'sine', vol: 0.025, slide: rand(500, 700), attack: 0.05 });
    this.noise(0.8, { vol: 0.03, filter: 'bandpass', freq: 3000, q: 4, attack: 0.05 });
  }

  boom() {
    this.noise(0.9, { vol: 0.35, freq: 260 });
    this.tone(75, 0.5, { type: 'sine', vol: 0.3, slide: 35 });
    // knisperen na de knal
    for (let i = 0; i < 8; i++) {
      this.noise(0.03, { vol: 0.08, filter: 'highpass', freq: 4000, when: 0.25 + Math.random() * 0.9 });
    }
  }

  horn() {
    this.tone(330, 0.45, { type: 'square', vol: 0.07, attack: 0.02 });
    this.tone(415, 0.45, { type: 'square', vol: 0.07, attack: 0.02 });
  }

  hydraulic(dur = 1) {
    this.tone(95, dur, { type: 'sawtooth', vol: 0.06, slide: 120, attack: 0.1 });
    this.noise(dur, { vol: 0.05, filter: 'highpass', freq: 2500, attack: 0.1 });
  }

  rattle(dur = 1) {
    for (let t = 0; t < dur; t += 0.09) this.noise(0.05, { vol: 0.08, filter: 'bandpass', freq: 1800, q: 3, when: t });
  }

  dingDong() {
    this.tone(659, 1.2, { type: 'sine', vol: 0.35 });
    this.tone(1318, 0.6, { type: 'sine', vol: 0.06 });
    this.tone(523, 1.6, { type: 'sine', vol: 0.35, when: 0.5 });
    this.tone(1046, 0.8, { type: 'sine', vol: 0.06, when: 0.5 });
  }

  creak() {
    this.tone(170, 0.7, { type: 'sawtooth', vol: 0.04, slide: 260, attack: 0.1 });
  }

  cheer() {
    this.noise(1.6, { vol: 0.22, filter: 'bandpass', freq: 1400, q: 0.6, attack: 0.15 });
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.5, { type: 'triangle', vol: 0.18, when: i * 0.09 }));
  }

  success() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.35, { type: 'triangle', vol: 0.15, when: i * 0.08 }));
  }

  fail() {
    [392, 330, 262].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', vol: 0.15, when: i * 0.12 }));
  }

  // ---------- motorgeluid ----------

  startEngine() {
    if (!this.ctx || this.engine) return;
    const ctx = this.ctx;
    const o1 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o1.frequency.value = 40;
    const o2 = ctx.createOscillator();
    o2.type = 'square';
    o2.frequency.value = 20;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 320;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    o1.connect(f);
    o2.connect(f);
    f.connect(g);
    g.connect(this.sfxBus);
    o1.start();
    o2.start();
    this.engine = { o1, o2, f, g };
  }

  setEngine(speed01, throttle) {
    if (!this.engine) return;
    const now = this.ctx.currentTime;
    const freq = 36 + speed01 * 65 + throttle * 14;
    this.engine.o1.frequency.setTargetAtTime(freq, now, 0.12);
    this.engine.o2.frequency.setTargetAtTime(freq / 2, now, 0.12);
    this.engine.g.gain.setTargetAtTime(0.09 + throttle * 0.07 + speed01 * 0.03, now, 0.12);
  }

  stopEngine() {
    if (!this.engine) return;
    const { o1, o2, g } = this.engine;
    const now = this.ctx.currentTime;
    g.gain.setTargetAtTime(0.0001, now, 0.08);
    o1.stop(now + 0.4);
    o2.stop(now + 0.4);
    this.engine = null;
  }

  // ---------- muziek ----------

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    this.loopStart = this.ctx.currentTime + 0.15;
    this.evIdx = 0;
    this.musicTimer = setInterval(() => this.scheduleMusic(), 60);
  }

  stopMusic() {
    clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  scheduleMusic() {
    const ctx = this.ctx;
    const spb = 60 / this.bpm;
    const ahead = ctx.currentTime + 0.25;
    // Bij een tab die lang op de achtergrond stond: niet alles inhalen.
    if (this.loopStart + this.loopBeats * spb < ctx.currentTime) {
      this.loopStart = ctx.currentTime + 0.1;
      this.evIdx = 0;
    }
    for (;;) {
      const ev = this.events[this.evIdx];
      const t = this.loopStart + ev.t * spb;
      if (t > ahead) break;
      if (t >= ctx.currentTime - 0.02) this.playEvent(ev, t - ctx.currentTime, spb);
      this.evIdx++;
      if (this.evIdx >= this.events.length) {
        this.evIdx = 0;
        this.loopStart += this.loopBeats * spb;
      }
    }
  }

  playEvent(ev, when, spb) {
    const w = Math.max(0, when);
    const bus = this.musicBus;
    if (ev.type === 'bell') {
      const f = midiToFreq(ev.midi);
      const d = ev.dur * spb + 0.35;
      this.tone(f, d, { type: 'sine', vol: 0.55, when: w, dest: bus });
      this.tone(f * 2.01, d * 0.6, { type: 'triangle', vol: 0.12, when: w, dest: bus });
      this.tone(f * 3.98, 0.25, { type: 'sine', vol: 0.05, when: w, dest: bus });
    } else if (ev.type === 'bass') {
      this.tone(midiToFreq(ev.midi), ev.dur * spb, { type: 'triangle', vol: 0.5, when: w, dest: bus, attack: 0.01 });
    } else if (ev.type === 'jingle') {
      this.noise(0.07, { vol: ev.acc ? 0.22 : 0.1, filter: 'highpass', freq: 7000, when: w, dest: bus });
    }
  }
}

export const audio = new AudioManager();

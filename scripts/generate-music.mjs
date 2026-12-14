/**
 * generate-music.mjs – synthesises the 4 bundled background tracks in /public/music.
 *
 * Every melody, chord progression and sound in this file is an ORIGINAL composition
 * written for Blooming Wishes and rendered from pure math (no samples, no third-party
 * recordings), so the output is released under CC0 1.0 (see public/music/CREDITS.md).
 *
 * Notes are rendered into a circular buffer, so tails wrap around and each file loops
 * back to its start naturally. Output: 32 kHz mono AAC (.m4a) via macOS `afconvert`.
 *
 * Usage (macOS):  npm run music
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SR = 32000;
const OUT_DIR = new URL('../public/music/', import.meta.url).pathname;

const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);
const N = (name) => {
  // 'C4', 'F#5', 'Bb4' → MIDI number
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`Bad note ${name}`);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return 12 * (Number(m[3]) + 1) + base + acc;
};

/** Deterministic PRNG so renders are reproducible. */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Timbres: f(t, freq) → sample, plus a natural length in seconds ───────
const TIMBRES = {
  musicBox: {
    len: 2.4,
    fn: (t, f) =>
      Math.min(1, t / 0.003) *
      (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 2.6) +
        0.35 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 6) +
        0.18 * Math.sin(2 * Math.PI * f * 4.16 * t) * Math.exp(-t * 9)),
  },
  piano: {
    len: 3.2,
    fn: (t, f) => {
      let v = 0;
      for (let h = 1; h <= 6; h++) {
        v += (Math.sin(2 * Math.PI * f * h * t * (1 + 0.0004 * h * h)) / (h * 1.3)) * Math.exp(-t * (1.1 + h * 0.55));
      }
      return Math.min(1, t / 0.006) * v;
    },
  },
  bell: {
    len: 2.2,
    fn: (t, f) =>
      Math.min(1, t / 0.002) *
      (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 3) +
        0.5 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 5) +
        0.25 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 8)),
  },
  harp: {
    len: 3.4,
    fn: (t, f) =>
      Math.min(1, t / 0.008) *
      (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 1.45) +
        0.42 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 2.6) +
        0.16 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 4.2) +
        0.06 * Math.sin(2 * Math.PI * f * 4 * t) * Math.exp(-t * 6.5)),
  },
  guitar: {
    len: 2.8,
    fn: (t, f) =>
      Math.min(1, t / 0.01) *
      (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 1.8) +
        0.55 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 2.8) +
        0.22 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 4.5)),
  },
};

class Track {
  constructor(seconds) {
    this.len = Math.round(seconds * SR);
    this.buf = new Float32Array(this.len);
  }

  /** Adds a note; samples past the end wrap to the beginning for seamless looping. */
  note(startSec, durSec, midi, timbre, vel = 1) {
    const { fn, len } = TIMBRES[timbre];
    const total = Math.round((len || durSec + 1.2) * SR);
    const f = midiToHz(midi);
    const start = Math.round(startSec * SR);
    for (let i = 0; i < total; i++) {
      const t = i / SR;
      this.buf[(start + i) % this.len] += vel * fn(t, f, durSec);
    }
  }

  /** Soft sleigh-bell jingle (filtered noise burst). */
  jingle(startSec, vel = 1, rand) {
    const total = Math.round(0.18 * SR);
    const start = Math.round(startSec * SR);
    let prev = 0;
    for (let i = 0; i < total; i++) {
      const t = i / SR;
      const n = rand() * 2 - 1;
      const hp = n - prev; // crude high-pass for a bright shimmer
      prev = n;
      const shimmer = 0.5 + 0.5 * Math.sin(2 * Math.PI * 38 * t);
      this.buf[(start + i) % this.len] += vel * hp * shimmer * Math.exp(-t * 26) * 0.5;
    }
  }

  /** Gentle circular multi-tap echo for warmth. */
  echo(taps) {
    const dry = Float32Array.from(this.buf);
    for (const [delaySec, gain] of taps) {
      const d = Math.round(delaySec * SR);
      for (let i = 0; i < this.len; i++) this.buf[i] += gain * dry[(i - d + this.len) % this.len];
    }
  }

  /** Normalise, then add a very short fade at the loop seam to mask encoder padding. */
  finish(peak = 0.82, seamSec = 0.35) {
    let max = 0;
    for (const v of this.buf) max = Math.max(max, Math.abs(v));
    const k = max > 0 ? peak / max : 1;
    const seam = Math.round(seamSec * SR);
    for (let i = 0; i < this.len; i++) {
      let g = k;
      if (i < seam) g *= 0.35 + 0.65 * (i / seam);
      if (i > this.len - seam) g *= 0.35 + 0.65 * ((this.len - i) / seam);
      this.buf[i] *= g;
    }
    return this.buf;
  }
}

const chord = (root, quality) => {
  const r = N(root);
  const third = quality === 'm' ? 3 : 4;
  return [r, r + third, r + 7];
};

// ── 1. Music Box Lullaby (3/4, 84 BPM, C major) ──────────────────────────
function musicBox() {
  const beat = 60 / 84;
  const bar = beat * 3;
  const prog = [
    ['C3', ''], ['A2', 'm'], ['F2', ''], ['G2', ''], ['C3', ''], ['E3', 'm'], ['F2', ''], ['G2', ''],
    ['C3', ''], ['A2', 'm'], ['D3', 'm'], ['G2', ''], ['F2', ''], ['G2', ''], ['C3', ''], ['C3', ''],
  ];
  const melody = [
    ['E5', 'G5', 'E5'], ['C5', 'E5', 'A5'], ['A5', 'G5', 'F5'], ['G5', 'F5', 'D5'],
    ['E5', 'G5', 'C6'], ['B5', 'G5', 'E5'], ['F5', 'A5', 'C6'], ['B5', 'A5', 'G5'],
    ['G5', 'E5', 'C5'], ['E5', 'A5', 'C6'], ['A5', 'F5', 'D5'], ['B4', 'D5', 'G5'],
    ['A5', 'C6', 'A5'], ['G5', 'B5', 'D6'], ['C6', 'G5', 'E5'], ['C5', null, null],
  ];
  const tr = new Track(bar * prog.length);
  prog.forEach(([root, q], b) => {
    const [r, t3, f5] = chord(root, q);
    const t0 = b * bar;
    tr.note(t0, beat, r, 'musicBox', 0.55);
    tr.note(t0 + beat, beat, t3 + 12, 'musicBox', 0.32);
    tr.note(t0 + beat, beat, f5 + 12, 'musicBox', 0.28);
    tr.note(t0 + beat * 2, beat, t3 + 12, 'musicBox', 0.3);
    tr.note(t0 + beat * 2, beat, f5 + 12, 'musicBox', 0.26);
    melody[b].forEach((n, i) => n && tr.note(t0 + i * beat, beat, N(n), 'musicBox', 0.8));
  });
  tr.echo([[0.19, 0.22], [0.37, 0.12], [0.56, 0.06]]);
  return tr.finish();
}

// ── 2. Warm Piano (4/4, 72 BPM, F major) ─────────────────────────────────
function warmPiano() {
  const beat = 60 / 72;
  const bar = beat * 4;
  const prog = [['F2', ''], ['C3', ''], ['D3', 'm'], ['Bb2', ''], ['F2', ''], ['C3', ''], ['Bb2', ''], ['C3', '']];
  // [note, beats]
  const melody = [
    [['A4', 2], ['C5', 2]],
    [['G4', 2], ['E5', 2]],
    [['F5', 2], ['D5', 2]],
    [['D5', 1], ['C5', 1], ['Bb4', 2]],
    [['A4', 2], ['F5', 2]],
    [['E5', 2], ['G5', 2]],
    [['F5', 1], ['D5', 1], ['Bb4', 2]],
    [['G4', 2], ['C5', 2]],
  ];
  const tr = new Track(bar * prog.length);
  prog.forEach(([root, q], b) => {
    const [r, t3, f5] = chord(root, q);
    const arp = [r, f5, r + 12, t3 + 12, f5 + 12, t3 + 12, r + 12, f5];
    const t0 = b * bar;
    arp.forEach((m, i) => tr.note(t0 + i * (beat / 2), beat / 2, m, 'piano', i === 0 ? 0.5 : 0.3));
    let pos = 0;
    melody[b].forEach(([n, beats]) => {
      tr.note(t0 + pos * beat, beats * beat, N(n), 'piano', 0.75);
      pos += beats;
    });
  });
  tr.echo([[0.23, 0.2], [0.47, 0.1]]);
  return tr.finish();
}

// ── 3. Jingle Bells (4/4, 128 BPM, G major — 1857 Public Domain melody) ──
function jingleBells() {
  const beat = 60 / 128; // 0.46875s → 16 bars = 30.0s seamless loop
  const bar = beat * 4;
  const prog = [
    ['G2', ''], ['G2', ''], ['G2', ''], ['G2', ''],
    ['C3', ''], ['G2', ''], ['A2', ''], ['D3', ''],
    ['G2', ''], ['G2', ''], ['G2', ''], ['G2', ''],
    ['C3', ''], ['G2', ''], ['D3', ''], ['G2', ''],
  ];
  // [note, durationInBeats]
  const bar1to4 = [
    [['B5', 1], ['B5', 1], ['B5', 2]],
    [['B5', 1], ['B5', 1], ['B5', 2]],
    [['B5', 1], ['D6', 1], ['G5', 1.5], ['A5', 0.5]],
    [['B5', 4]],
  ];
  const bar5to8 = [
    [['C6', 1], ['C6', 1], ['C6', 1.5], ['C6', 0.5]],
    [['C6', 1], ['B5', 1], ['B5', 1], ['B5', 0.5], ['B5', 0.5]],
    [['B5', 1], ['A5', 1], ['A5', 1], ['B5', 1]],
    [['A5', 2], ['D6', 2]],
  ];
  const bar13to16 = [
    [['C6', 1], ['C6', 1], ['C6', 1.5], ['C6', 0.5]],
    [['C6', 1], ['B5', 1], ['B5', 1], ['B5', 0.5], ['B5', 0.5]],
    [['D6', 1], ['D6', 1], ['C6', 1], ['A5', 1]],
    [['G5', 4]],
  ];
  const melody = [...bar1to4, ...bar5to8, ...bar1to4, ...bar13to16];
  const rand = rng(2512);
  const tr = new Track(bar * prog.length);
  prog.forEach(([root, q], b) => {
    const [r, t3, f5] = chord(root, q);
    const t0 = b * bar;
    // Warm piano oom-pah bass & chord accompaniment
    tr.note(t0, beat, r, 'piano', 0.5);
    tr.note(t0 + beat * 2, beat, f5, 'piano', 0.42);
    [1, 3].forEach((k) => {
      tr.note(t0 + beat * k, beat, t3 + 12, 'piano', 0.25);
      tr.note(t0 + beat * k, beat, f5 + 12, 'piano', 0.22);
    });
    // Crisp sleigh-bell shimmer on every eighth-note
    for (let e = 0; e < 8; e++) tr.jingle(t0 + e * (beat / 2), e % 2 === 0 ? 0.48 : 0.26, rand);
    // Crisp bell + celesta Jingle Bells melody
    let pos = 0;
    melody[b].forEach(([n, beats]) => {
      const m = N(n);
      const t = t0 + pos * beat;
      tr.note(t, beats * beat, m, 'bell', 0.68);
      tr.note(t, beats * beat, m - 12, 'musicBox', 0.35);
      pos += beats;
    });
  });
  tr.echo([[0.15, 0.16], [0.3, 0.07]]);
  return tr.finish();
}

// ── 4. Golden Harp (6/8, 100 eighth-notes/min, G major serenade) ─────────
function goldenHarp() {
  const step = 60 / 100; // one eighth-note beat (~0.6s? 60/180 = 0.333s → 16 bars = ~32s)
  const eighth = 60 / 180;
  const bar = eighth * 6;
  const prog = [
    ['G2', ''], ['E2', 'm'], ['C3', ''], ['D3', ''],
    ['B2', 'm'], ['E2', 'm'], ['A2', 'm'], ['D3', ''],
    ['G2', ''], ['E2', 'm'], ['C3', ''], ['D3', ''],
    ['C3', ''], ['D3', ''], ['G2', ''], ['G2', ''],
  ];
  // [note, eighth-note offset in bar]
  const melody = [
    [['B4', 0], ['D5', 2], ['G5', 3]],
    [['E5', 0], ['B4', 3]],
    [['C5', 0], ['E5', 2], ['G5', 3]],
    [['F#5', 0], ['D5', 3], ['A4', 5]],
    [['D5', 0], ['F#5', 2], ['B5', 3]],
    [['G5', 0], ['E5', 3]],
    [['E5', 0], ['C5', 2], ['A4', 3]],
    [['D5', 0], ['F#5', 3]],
    [['G5', 0], ['F#5', 2], ['D5', 3]],
    [['E5', 0], ['B4', 3]],
    [['C5', 0], ['E5', 2], ['A5', 3]],
    [['F#5', 0], ['D5', 3]],
    [['E5', 0], ['G5', 2], ['C6', 3]],
    [['B5', 0], ['A5', 3], ['F#5', 5]],
    [['G5', 0], ['D5', 3]],
    [['B4', 0], ['D5', 3]],
  ];
  void step;
  const tr = new Track(bar * prog.length);
  prog.forEach(([root, q], b) => {
    const [r, t3, f5] = chord(root, q);
    const t0 = b * bar;
    const arp = [r, f5, r + 12, t3 + 12, f5 + 12, t3 + 12];
    tr.note(t0, bar * 0.9, r, 'guitar', 0.45);
    tr.note(t0 + eighth * 3, bar * 0.5, f5, 'guitar', 0.3);
    arp.forEach((m, i) => tr.note(t0 + i * eighth, eighth * 2, m + 12, 'harp', i === 0 ? 0.36 : 0.25));
    melody[b].forEach(([n, off]) => {
      tr.note(t0 + off * eighth, eighth * 3.5, N(n), 'harp', 0.72);
    });
  });
  tr.echo([[0.22, 0.22], [0.44, 0.12], [0.66, 0.05]]);
  return tr.finish();
}

function toWav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const TRACKS = {
  'music-box': musicBox,
  'warm-piano': warmPiano,
  'jingle-bells': jingleBells,
  'golden-harp': goldenHarp,
};

mkdirSync(OUT_DIR, { recursive: true });
const tmp = join(tmpdir(), `bw-music-${Date.now()}`);
mkdirSync(tmp, { recursive: true });

for (const [id, render] of Object.entries(TRACKS)) {
  const samples = render();
  const wavPath = join(tmp, `${id}.wav`);
  writeFileSync(wavPath, toWav(samples));
  const outPath = join(OUT_DIR, `${id}.m4a`);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '80000', wavPath, outPath]);
  console.log(`✓ ${id}.m4a  (${(samples.length / SR).toFixed(1)}s)`);
}
rmSync(tmp, { recursive: true, force: true });

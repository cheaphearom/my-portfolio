// Original background music, composed and played by code, so there is no
// recording or song by anyone else in it.
import type { MusicName } from "../src/story.ts";

export const RATE = 48000;

type Tune = {
  bpm: number;
  chords: number[][]; // one per bar, MIDI notes
  melody: (number | null)[][]; // eight steps per bar, MIDI notes
  strum: number[]; // steps where the chord is played
  ring: number; // how long plucked notes last, in seconds
  shaker: number;
  bounce: number; // delay of off-beats, 0 is straight
};

const C = [60, 64, 67, 72], F = [60, 65, 69, 72], G = [59, 62, 67, 71], Am = [57, 60, 64, 69];
const Dm = [57, 62, 65, 69], Em = [59, 64, 67, 71];
const _ = null;

const TUNES: Record<MusicName, Tune> = {
  happy: {
    bpm: 116, strum: [0, 3, 4, 6], ring: 0.5, shaker: 0.05, bounce: 0.12,
    chords: [C, G, Am, F, C, G, F, C],
    melody: [
      [76, _, 79, _, 84, _, 79, _], [74, _, 79, _, 83, _, _, _],
      [72, _, 76, _, 81, _, 76, _], [77, _, 81, 79, 77, _, _, _],
      [76, _, 79, _, 84, _, 79, 76], [74, _, 79, _, 74, _, 71, _],
      [69, _, 72, _, 77, _, 74, _], [72, _, _, _, _, _, _, _],
    ],
  },
  calm: {
    bpm: 76, strum: [0, 2, 4, 6], ring: 1.5, shaker: 0, bounce: 0,
    chords: [F, C, Dm, Am, F, C, G, C],
    melody: [
      [81, _, _, _, 77, _, _, _], [79, _, _, _, 76, _, _, _],
      [77, _, _, _, 74, _, 77, _], [76, _, _, _, _, _, _, _],
      [81, _, _, _, 84, _, _, _], [79, _, _, _, 76, _, _, _],
      [74, _, _, _, 79, _, 74, _], [72, _, _, _, _, _, _, _],
    ],
  },
  silly: {
    bpm: 132, strum: [2, 6], ring: 0.16, shaker: 0.04, bounce: 0.25,
    chords: [C, C, G, G, Em, Am, Dm, G],
    melody: [
      [72, 76, 79, 76, 72, _, 67, _], [72, 76, 79, 76, 72, _, _, _],
      [71, 74, 79, 74, 71, _, 67, _], [79, 78, 77, 76, 74, _, _, _],
      [76, _, 79, _, 83, _, 79, _], [81, _, 76, _, 72, _, _, _],
      [74, 77, 81, 77, 74, _, 77, _], [79, _, 74, _, 67, _, _, _],
    ],
  },
};

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** One loop. Notes that ring past the end wrap to the start, so it repeats without a gap. */
export function composeMusic(name: MusicName): Float32Array {
  const tune = TUNES[name];
  const step = Math.round((60 / tune.bpm / 2) * RATE);
  const out = new Float32Array(step * 8 * tune.chords.length);
  let seed = 7;
  const noise = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff) - 1;

  const add = (at: number, seconds: number, play: (t: number, i: number) => number) => {
    const length = Math.floor(seconds * RATE);
    for (let i = 0; i < length; i++) {
      const edge = Math.min(1, i / 96, (length - i) / 480); // no clicks
      out[(Math.round(at) + i) % out.length] += play(i / RATE, i) * edge;
    }
  };
  const pluck = (at: number, note: number, gain: number) => {
    // Karplus-Strong: a burst of noise in a short delay line sounds like a string.
    const line = Float32Array.from({ length: Math.round(RATE / hz(note)) }, noise);
    for (let pass = 0; pass < 3; pass++)
      for (let i = 0; i < line.length; i++) line[i] = (line[i] + line[(i + 1) % line.length]) / 2;
    add(at, tune.ring * 2.5, (t, i) => {
      const p = i % line.length;
      const value = line[p];
      line[p] = 0.498 * (value + line[(p + 1) % line.length]);
      return value * gain * Math.exp(-t / tune.ring);
    });
  };
  const bell = (at: number, note: number, gain: number) => {
    const w = 2 * Math.PI * hz(note);
    add(at, 1.6, (t) => gain * (Math.sin(w * t) * Math.exp(-t * 3.2) + 0.25 * Math.sin(w * 4 * t) * Math.exp(-t * 14)));
  };
  const bass = (at: number, note: number, gain: number) => {
    const w = 2 * Math.PI * hz(note);
    add(at, 0.7, (t) => gain * (Math.sin(w * t) + 0.3 * Math.sin(2 * w * t)) * Math.exp(-t * 4.5));
  };

  tune.chords.forEach((chord, bar) => {
    for (let s = 0; s < 8; s++) {
      const at = (bar * 8 + s + (s % 2 ? tune.bounce : 0)) * step;
      if (tune.strum.includes(s))
        chord.forEach((note, i) => pluck(at + i * RATE * (tune.ring > 1 ? 0.05 : 0.012), note, s === 0 ? 0.3 : 0.22));
      const note = tune.melody[bar][s];
      if (note !== null) bell(at, note, 0.15);
      if (s === 0) bass(at, chord[0] - 24 + (chord[0] < 60 ? 12 : 0), 0.3);
      if (s === 4) bass(at, chord[2] - 24, 0.22);
      if (tune.shaker) {
        let last = 0;
        add(at, 0.06, (t) => {
          const n = noise();
          const high = n - last;
          last = n;
          return high * tune.shaker * (s % 2 ? 1 : 0.6) * Math.exp(-t * 60);
        });
      }
    }
  });

  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  return out.map((v) => (v / peak) * 0.8);
}

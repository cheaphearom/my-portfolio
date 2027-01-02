import assert from "node:assert/strict";
import { test } from "node:test";
import { MUSIC, parseStory } from "../src/story.ts";
import { isKhmer, khmerPitch } from "./khmer.ts";
import { composeMusic } from "./music.ts";
import { mouthShape, tidy } from "./sound.ts";

test("music is loud enough, never clips, and loops without a jump", () => {
  for (const name of MUSIC) {
    const m = composeMusic(name);
    let peak = 0, step = 0;
    for (let i = 0; i < m.length; i++) {
      peak = Math.max(peak, Math.abs(m[i]));
      if (i) step = Math.max(step, Math.abs(m[i] - m[i - 1]));
    }
    assert.ok(peak > 0.79 && peak <= 0.81, `${name} peak ${peak}`);
    assert.ok(Math.abs(m[0] - m[m.length - 1]) <= step, `${name} seam`);
  }
});

test("silence is trimmed and the mouth follows the sound", () => {
  const s = Float32Array.from({ length: 48000 * 3 }, (_, i) =>
    i > 48000 && i < 96000 ? 0.2 * Math.sin(i / 20) * (i < 72000 ? 1 : 0.2) : 0);
  const cut = tidy(s);
  assert.ok(Math.abs(cut.length / 48000 - 1.1) < 0.02);
  const mouth = mouthShape(cut);
  assert.ok(mouth[8] > 0.9 && mouth[25] < 0.4);
});

test("Khmer lines are recognised, and men get a deeper voice", () => {
  assert.ok(isKhmer("សួស្តី Mina") && !isKhmer("Hello"));
  const look = parseStory("# T\ncharacter A: voice=bella\n== hill ==").characters.A;
  assert.ok(khmerPitch({ ...look, voice: "michael" }) < khmerPitch(look));
});

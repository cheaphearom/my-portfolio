// Makes the voices and music for one story, and a list that the video reads.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { FPS, MUSIC, type MusicName, type Sound, type Story, type Voice, voiceId } from "../src/story.ts";
import { KHMER_CREDIT, isKhmer, loadKhmerVoice } from "./khmer.ts";
import { RATE, composeMusic } from "./music.ts";
import { VOICE_RATE, loadVoice } from "./voice.ts";
import { writeWav } from "./wav.ts";

export const remotionCli = join(
  dirname(createRequire(import.meta.url).resolve("@remotion/cli/package.json")), "remotion-cli.js",
);

/** Cut silence from both ends and bring every line to the same loudness. */
export function tidy(samples: Float32Array): Float32Array {
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  if (peak < 0.001) return new Float32Array(0);
  const loud = (v: number) => Math.abs(v) > peak * 0.03;
  const pad = VOICE_RATE * 0.05;
  const cut = samples.slice(Math.max(0, samples.findIndex(loud) - pad), samples.findLastIndex(loud) + pad);
  const rms = Math.sqrt(cut.reduce((n, v) => n + v * v, 0) / cut.length);
  const gain = 0.21 / rms;
  return cut.map((v) => Math.tanh(v * gain)); // soft limit instead of harsh clipping
}

/** How far the mouth is open on each video frame, 0 to 1. */
export function mouthShape(samples: Float32Array): number[] {
  const size = VOICE_RATE / FPS;
  const levels = Array.from({ length: Math.ceil(samples.length / size) }, (_, i) => {
    const part = samples.subarray(i * size, (i + 1) * size);
    return Math.sqrt(part.reduce((n, v) => n + v * v, 0) / part.length);
  });
  const max = Math.max(...levels, 0.001);
  return levels.map((v) => Math.round(Math.min(1, (v / max) * 1.2) * 100) / 100);
}

function readRecording(root: string, file: string): Float32Array {
  const result = spawnSync(
    process.execPath,
    [remotionCli, "ffmpeg", "-v", "error", "-i", file, "-ac", "1", "-ar", String(VOICE_RATE), "-c:a", "pcm_s16le", "-f", "wav", "-"],
    { cwd: root, maxBuffer: 1 << 29 },
  );
  if (result.status !== 0) throw new Error(`Could not read ${file}. ${result.stderr}`);
  const start = result.stdout.indexOf("data") + 8; // skip the WAV header
  const n = Math.floor((result.stdout.length - start) / 2);
  return Float32Array.from({ length: n }, (_, i) => result.stdout.readInt16LE(start + i * 2) / 32768);
}

export async function makeSound(root: string, name: string, story: Story, useVoices: boolean) {
  const audio = join(root, "public", "audio");
  mkdirSync(join(audio, name), { recursive: true });
  const sound: Sound = { voices: {} };

  const isBuiltIn = (MUSIC as readonly string[]).includes(story.music);
  if (isBuiltIn) {
    sound.music = `audio/music-${story.music}.wav`;
    writeWav(join(root, "public", sound.music), composeMusic(story.music as MusicName), RATE);
  } else if (story.music !== "none") {
    sound.music = `music/${story.music}`;
    if (!existsSync(join(root, "public", sound.music))) throw new Error(`Put your music file here: public/${sound.music}`);
  }

  const lines = story.scenes.flatMap((s) => s.events).filter((e) => e.kind === "say");
  let speak: Awaited<ReturnType<typeof loadVoice>> | undefined;
  let speakKhmer: ReturnType<typeof loadKhmerVoice> | undefined;
  for (const [i, line] of lines.entries()) {
    const look = story.characters[line.who];
    const label = `Voice ${i + 1}/${lines.length} ${line.who}: ${line.text}`;
    const recording = ["wav", "mp3", "m4a"]
      .map((ext) => join(root, "public", "recordings", name, `${i + 1}.${ext}`)).find(existsSync);

    const khmer = !recording && isKhmer(line.text);
    const source = recording ? readFileSync(recording) : `${khmer ? "km|" : ""}${line.text}|${voiceId(look)}`;
    const id = createHash("sha256").update("v2").update(source).digest("hex").slice(0, 16);
    const file = `audio/${name}/${id}.wav`;
    const saved = join(root, "public", `audio/${name}/${id}.json`);

    const by = recording ? undefined : voiceId(look);
    if (khmer && (useVoices || existsSync(saved))) sound.credit = KHMER_CREDIT;
    if (existsSync(saved)) { // unchanged since last time
      sound.voices[line.key] = { ...(JSON.parse(readFileSync(saved, "utf8")) as Voice), by };
      continue;
    }
    let samples: Float32Array;
    if (recording) {
      console.log(`${label} (your recording)`);
      samples = readRecording(root, recording);
    } else {
      if (!useVoices) continue;
      if (!khmer && /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(line.text)) {
        console.warn(`${label}\n  No voice: the built-in voices speak English and Khmer. You can add your own recording.`);
        continue;
      }
      if (!/[\p{L}\p{N}]/u.test(line.text)) continue;
      console.log(label);
      if (khmer) samples = (speakKhmer ??= loadKhmerVoice(root))(line.text, look);
      else samples = (speak ??= await loadVoice(root))(line.text, look);
    }
    samples = tidy(samples);
    if (!samples.length) { console.warn("  This line has no sound."); continue; }
    const voice: Voice = { file, seconds: samples.length / VOICE_RATE, mouth: mouthShape(samples) };
    writeWav(join(root, "public", file), samples, VOICE_RATE);
    writeFileSync(saved, JSON.stringify(voice));
    sound.voices[line.key] = { ...voice, by };
  }
  writeFileSync(join(audio, `${name}.json`), JSON.stringify(sound));
  return sound;
}

// Speech that runs on this computer. The voices are downloaded once.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { VOICES, type Look } from "../src/story.ts";

const MODEL = "kokoro-int8-en-v0_19"; // Kokoro-82M, Apache 2.0
const URL = `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${MODEL}.tar.bz2`;
const SHA256 = "c9f0dd393615805b0bab050c340834d5e684e732aec91c0e860cd30e982c08bd";

export const VOICE_RATE = 48000;

async function getModel(root: string): Promise<string> {
  const home = join(root, ".voice-model");
  const model = join(home, MODEL);
  if (existsSync(model)) return model;

  console.log("Downloading the voices (about 100 MB, only the first time)...");
  const response = await fetch(URL);
  if (!response.ok) throw new Error(`The download failed (${response.status}).`);
  const data = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(data).digest("hex") !== SHA256)
    throw new Error("The downloaded voices are damaged or have changed.");

  const temp = join(home, "unpacking");
  rmSync(temp, { recursive: true, force: true });
  mkdirSync(temp, { recursive: true });
  writeFileSync(join(temp, "voices.tar.bz2"), data);
  const tar = spawnSync("tar", ["-xjf", "voices.tar.bz2"], { cwd: temp, encoding: "utf8" });
  if (tar.status !== 0) throw new Error(`Could not unpack the voices. ${tar.stderr ?? tar.error?.message ?? ""}`);
  renameSync(join(temp, MODEL), model);
  rmSync(temp, { recursive: true, force: true });
  return model;
}

type Engine = {
  generate(o: { text: string; sid: number; speed: number }): { samples: Float32Array; sampleRate: number };
};

export async function loadVoice(root: string) {
  const dir = await getModel(root);
  const { OfflineTts } = createRequire(import.meta.url)("sherpa-onnx-node") as {
    OfflineTts: new (config: object) => Engine;
  };
  const engine = new OfflineTts({
    model: {
      kokoro: {
        model: join(dir, "model.int8.onnx"), voices: join(dir, "voices.bin"),
        tokens: join(dir, "tokens.txt"), dataDir: join(dir, "espeak-ng-data"),
      },
      numThreads: 4, provider: "cpu",
    },
    maxNumSentences: 1,
  });
  return (text: string, look: Look): Float32Array => {
    // Speak slower, then play faster: a higher, younger voice at normal speed.
    const { samples, sampleRate } = engine.generate({
      text, sid: VOICES.indexOf(look.voice) + 1, speed: 1 / look.pitch,
    });
    return resample(samples, (sampleRate * look.pitch) / VOICE_RATE);
  };
}

export function resample(input: Float32Array, step: number): Float32Array {
  const at = (i: number) => input[Math.max(0, Math.min(input.length - 1, i))];
  return Float32Array.from({ length: Math.floor(input.length / step) }, (_, n) => {
    const x = n * step;
    const i = Math.floor(x);
    const t = x - i;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  });
}

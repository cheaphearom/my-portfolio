// Khmer speech with kh-tts (MIT) and its voice Bopha (CC BY-SA 4.0). Needs Python.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Look, VoiceName } from "../src/story.ts";
import { VOICE_RATE, resample } from "./voice.ts";

const PACKAGES = ["kh-tts==0.1.2", "kh-phonemizer==0.2.3"];
const MEN: VoiceName[] = ["adam", "michael", "george", "lewis"];

export const KHMER_CREDIT = "Khmer voice: Bopha by Sethar TyKun (kh-tts), trained on Google's High quality TTS data for Khmer (OpenSLR 42), CC BY-SA 4.0";
export const isKhmer = (text: string) => /\p{Script=Khmer}/u.test(text);

/** There is one Khmer voice, a woman. Characters with a man's voice get a deeper version of it. */
export const khmerPitch = (look: Look) => look.pitch * (MEN.includes(look.voice) ? 0.84 : 1);

function getPython(root: string): string {
  const home = join(root, ".voice-model", "khmer");
  const python = process.platform === "win32" ? join(home, "Scripts", "python.exe") : join(home, "bin", "python");
  const ready = () => existsSync(python) && spawnSync(python, ["-c", "import kh_tts"]).status === 0;
  if (ready()) return python;

  console.log("Downloading the Khmer voice (about 150 MB, only the first time)...");
  const found = ["python3", "python", "py"].find((name) =>
    spawnSync(name, ["-c", "import sys; sys.exit(sys.version_info < (3, 9))"]).status === 0);
  if (!found) throw new Error("The Khmer voice needs Python 3.9 or newer. Install it from python.org, then try again.");
  const run = (command: string, args: string[]) => {
    const result = spawnSync(command, args, { encoding: "utf8" });
    if (result.status !== 0) throw new Error(`The Khmer voice could not be installed. ${(result.stderr || result.stdout).trim().split("\n").pop()}`);
  };
  run(found, ["-m", "venv", home]);
  run(python, ["-m", "pip", "install", "--disable-pip-version-check", ...PACKAGES]);
  return python;
}

export function loadKhmerVoice(root: string) {
  const python = getPython(root);
  const file = join(root, ".voice-model", "khmer-line.wav");
  return (text: string, look: Look): Float32Array => {
    const pitch = khmerPitch(look);
    // In kh-tts a bigger speed is slower. Speak slower, then play faster, as with the English voices.
    const result = spawnSync(
      python, [join(dirname(fileURLToPath(import.meta.url)), "khmer.py"), file, String(1.05 * pitch)],
      { input: text, encoding: "utf8", env: { ...process.env, KH_TTS_HOME: join(root, ".voice-model", "khmer-voice") } },
    );
    if (result.status !== 0) throw new Error(`The Khmer voice did not work. ${(result.stderr ?? "").trim().split("\n").pop()}`);
    const wav = readFileSync(file);
    rmSync(file);
    const samples = Float32Array.from({ length: (wav.length - 44) / 2 }, (_, i) => wav.readInt16LE(44 + i * 2) / 32768);
    return resample(samples, (wav.readUInt32LE(24) * pitch) / VOICE_RATE);
  };
}

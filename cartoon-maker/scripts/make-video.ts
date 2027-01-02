// npm run video -- lost-kite            -> both shapes
// npm run video -- lost-kite vertical   -> only one shape
// npm run video -- lost-kite sound      -> only voices and music, for the preview
// Add --no-voice for music and captions without voices.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FPS, StoryError, parseStory, storyFrames, type Story } from "../src/story.ts";

import { makeSound, remotionCli } from "./sound.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const folder = join(root, "public", "stories");
const useVoices = !process.argv.includes("--no-voice");
const [name, shape] = process.argv.slice(2).filter((a) => a !== "--no-voice");
const shapes = ["landscape", "vertical"];

const stop = (message: string): never => {
  console.error(`\n${message}\n`);
  process.exit(1);
};

const file = join(folder, `${name}.txt`);
if (!name || !existsSync(file)) {
  const list = readdirSync(folder).filter((f) => f.endsWith(".txt")).map((f) => `  ${f.slice(0, -4)}`);
  stop(`${name ? `There is no story called "${name}".` : "Which story?"} Stories you have:\n${list.join("\n")}\n\nExample: npm run video -- lost-kite`);
}
if (shape && ![...shapes, "sound"].includes(shape)) stop(`The last word must be ${shapes.join(", ")} or sound.`);

const source = readFileSync(file, "utf8");
let story: Story | undefined;
try {
  story = parseStory(source);
} catch (error) {
  if (error instanceof StoryError) stop(`There is a mistake in ${name}.txt\n${error.message}`);
  throw error;
}

try {
  const sound = await makeSound(root, name, story!, useVoices);
  const seconds = Math.round(storyFrames(parseStory(source, sound)) / FPS);
  console.log(`The sound is ready. "${name}" is ${seconds} seconds long.`);
  if (sound.credit) console.log(`Put this in the video description: ${sound.credit}`);
} catch (error) {
  stop(`The sound could not be made. ${(error as Error).message}\nTo make the video without voices, add --no-voice.`);
}
if (shape === "sound") process.exit(0);

for (const s of shape ? [shape] : shapes) {
  const out = join("out", `${name}-${s}.mp4`);
  const result = spawnSync(
    process.execPath,
    [remotionCli, "render", "src/index.tsx", s, out, `--props=${JSON.stringify({ storyName: name })}`],
    { cwd: root, stdio: "inherit" },
  );
  if (result.status !== 0) stop(`The ${s} video could not be made. The reason is shown above.`);
  console.log(`Done: cartoon-maker/${out}`);
}

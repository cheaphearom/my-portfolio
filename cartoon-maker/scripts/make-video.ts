// npm run video -- lost-kite            -> both shapes
// npm run video -- lost-kite vertical   -> only one shape
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FPS, StoryError, parseStory, storyFrames } from "../src/story.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const folder = join(root, "public", "stories");
const [name, shape] = process.argv.slice(2);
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
if (shape && !shapes.includes(shape)) stop(`The shape must be ${shapes.join(" or ")}.`);

try {
  const seconds = Math.round(storyFrames(parseStory(readFileSync(file, "utf8"))) / FPS);
  console.log(`"${name}" is ${seconds} seconds long.`);
} catch (error) {
  if (error instanceof StoryError) stop(`There is a mistake in ${name}.txt\n${error.message}`);
  throw error;
}

const cli = join(dirname(createRequire(import.meta.url).resolve("@remotion/cli/package.json")), "remotion-cli.js");
for (const s of shape ? [shape] : shapes) {
  const out = join("out", `${name}-${s}.mp4`);
  const result = spawnSync(
    process.execPath,
    [cli, "render", "src/index.tsx", s, out, `--props=${JSON.stringify({ storyName: name })}`],
    { cwd: root, stdio: "inherit" },
  );
  if (result.status !== 0) stop(`The ${s} video could not be made. The reason is shown above.`);
  console.log(`Done: cartoon-maker/${out}`);
}

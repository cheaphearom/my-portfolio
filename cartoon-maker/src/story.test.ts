import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { actorAt, parseStory, propAt, storyFrames } from "./story.ts";

const head = "# T\ncharacter Mina:\ncharacter Ben:\n== park day ==\n";

test("every story in public/stories is valid", () => {
  const dir = join(import.meta.dirname, "../public/stories");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".txt"))) {
    assert.ok(storyFrames(parseStory(readFileSync(join(dir, file), "utf8"))) > 0, file);
  }
});

test("lines run one after another, and + runs together", () => {
  const { events } = parseStory(`${head}Mina is at 20\nMina jumps\n+ Mina: Hi\nMina jumps`).scenes[0];
  const [, jump, say, later] = events;
  assert.equal(say.start, jump.start);
  assert.equal(later.start, Math.max(jump.end, say.end));
});

test("walking moves the character and turns them", () => {
  const scene = parseStory(`${head}Mina is at 80\nMina walks to 20`).scenes[0];
  const move = scene.events[1];
  const mid = actorAt(scene, "Mina", (move.start + move.end) / 2)!;
  assert.ok(mid.walking && mid.x < 80 && mid.x > 20);
  assert.equal(mid.dir, -1);
  assert.equal(actorAt(scene, "Mina", move.end)!.x, 20);
});

test("talking people face each other", () => {
  const scene = parseStory(`${head}Mina is at 20\nBen is at 70\nBen: Hi`).scenes[0];
  assert.equal(actorAt(scene, "Ben", 30)!.dir, -1);
  assert.equal(actorAt(scene, "Mina", 30)!.dir, 1);
});

test("an object falls and can then change hands", () => {
  const scene = parseStory(
    `${head}Mina is at 20\nBen is at 70\nkite at 70 high\nkite falls\nBen takes kite\nMina takes kite`,
  ).scenes[0];
  const last = scene.frames;
  assert.equal(propAt(scene, "kite", 0)!.height, 1);
  assert.equal(propAt(scene, "kite", last), undefined);
  assert.equal(actorAt(scene, "Ben", last)!.holding, undefined);
  assert.equal(actorAt(scene, "Mina", last)!.holding, "kite");
});

test("mistakes name the line and the problem", () => {
  const bad = (body: string, pattern: RegExp) => assert.throws(() => parseStory(head + body), pattern);
  bad("Zoe: Hi", /Line 5: I don't know "Zoe"/);
  bad("Mina: Hi", /Line 5: Mina is not on stage/);
  bad("Mina is at 20\nMina dances", /Line 6: I don't understand/);
  bad("Mina is at 200", /0 \(left\) to 100/);
  bad("== moon day ==", /"moon" is not a known place/);
});

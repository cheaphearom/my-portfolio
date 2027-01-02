import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { actorAt, parseStory, propAt, storyFrames } from "./story.ts";

const head = "# T\ncharacter Mina:\ncharacter Ben:\n== park day ==\n";

test("the sample stories are valid", () => {
  for (const name of ["lost-kite", "lost-kite-khmer"]) {
    const file = join(import.meta.dirname, `../public/stories/${name}.txt`);
    assert.ok(storyFrames(parseStory(readFileSync(file, "utf8"))) > 0);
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

test("a voice sets how long a line lasts and how the mouth moves", () => {
  const body = `${head}Mina is at 20\nMina: Hi\nMina: Hi`;
  const voice = { file: "a.wav", seconds: 3, mouth: Array.from({ length: 90 }, () => 0.5) };
  const scene = parseStory(body, { voices: { "Mina: Hi #2": voice } }).scenes[0];
  const [, first, second] = scene.events;
  assert.equal(first.end - first.start, 48); // no voice: timed by reading speed
  assert.equal(second.end - second.start, 4 + 90 + 14);
  assert.equal(actorAt(scene, "Mina", second.start + 10)!.mouth, 0.5);
  assert.equal(actorAt(scene, "Mina", second.end - 1)!.talking, false);
});

test("a voice made with other settings is not used", () => {
  const voice = { file: "a.wav", seconds: 3, mouth: [1], by: "lewis|1" };
  const say = (who: string) =>
    parseStory(`# T\ncharacter Mina: voice=${who}\n== hill ==\nMina is at 20\nMina: Hi`, { voices: { "Mina: Hi": voice } })
      .scenes[0].events[1] as { voice?: unknown };
  assert.ok(say("lewis").voice);
  assert.equal(say("emma").voice, undefined);
});

test("voice, pitch and music settings", () => {
  const story = parseStory("# T\nmusic calm\ncharacter A: voice=george pitch=1.2\ncharacter B:\n== hill ==");
  assert.equal(story.music, "calm");
  assert.equal(story.characters.A.voice, "george");
  assert.notEqual(story.characters.B.voice, "george");
  assert.throws(() => parseStory("# T\nmusic ../x.mp3"), /not known music/);
  assert.throws(() => parseStory("# T\ncharacter A: pitch=9"), /pitch must be/);
});

test("mistakes name the line and the problem", () => {
  const bad = (body: string, pattern: RegExp) => assert.throws(() => parseStory(head + body), pattern);
  bad("Zoe: Hi", /Line 5: I don't know "Zoe"/);
  bad("Mina: Hi", /Line 5: Mina is not on stage/);
  bad("Mina is at 20\nMina dances", /Line 6: I don't understand/);
  bad("Mina is at 200", /0 \(left\) to 100/);
  bad("== moon day ==", /"moon" is not a known place/);
});

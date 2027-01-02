import assert from "node:assert/strict";
import { test } from "node:test";
import { setCharacter, setMusic, slug, starter } from "./edit.ts";
import { parseStory } from "./story.ts";

test("the starter story works, and its characters and music can be changed", () => {
  const text = starter("New");
  const look = parseStory(text).characters.Mina;
  let next = setCharacter(text, "Mina", { ...look, shirt: "#123456", pitch: 0.9 });
  next = setCharacter(next, "Zoe", { ...look, hair: "bun" });
  next = setMusic(next, "calm");
  const story = parseStory(next);
  assert.deepEqual(Object.keys(story.characters), ["Mina", "Ben", "Zoe"]);
  assert.equal(story.characters.Mina.shirt, "#123456");
  assert.equal(story.characters.Mina.pitch, 0.9);
  assert.equal(story.characters.Zoe.hair, "bun");
  assert.equal(story.music, "calm");
});

test("file names are safe", () => {
  assert.equal(slug("Élan & the ../Kite!"), "elan-the-kite");
  assert.equal(slug("រឿង"), "");
});

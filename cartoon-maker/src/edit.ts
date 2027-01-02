// Small changes to the story text, used by the web page.
import type { Look } from "./story.ts";

const isCharacter = (line: string, name?: string) => {
  const m = line.match(/^\s*character\s+([^\s:]+)/i);
  return Boolean(m && (!name || m[1].toLowerCase() === name.toLowerCase()));
};

export const characterLine = (name: string, l: Look) =>
  `character ${name}: hair=${l.hair} haircolor=${l.haircolor} skin=${l.skin} shirt=${l.shirt} ` +
  `bottom=${l.bottom} bottomcolor=${l.bottomcolor} voice=${l.voice} pitch=${l.pitch}`;

/** Updates the character, or adds them after the last one. */
export function setCharacter(text: string, name: string, look: Look): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => isCharacter(l, name));
  if (at >= 0) lines[at] = characterLine(name, look);
  else {
    const last = lines.findLastIndex((l) => isCharacter(l));
    const title = lines.findIndex((l) => l.startsWith("#"));
    lines.splice(Math.max(last, title) + 1, 0, characterLine(name, look));
  }
  return lines.join("\n");
}

export function setMusic(text: string, music: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => /^\s*music\s+\S+\s*$/i.test(l));
  if (at >= 0) lines[at] = `music ${music}`;
  else lines.splice(lines.findIndex((l) => l.startsWith("#")) + 1, 0, `music ${music}`);
  return lines.join("\n");
}

export const slug = (title: string) =>
  title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export const starter = (title: string) => `# ${title}
music happy

character Mina: hair=ponytail haircolor=#5a2d1a skin=#f2b98d shirt=#ff5d73 bottom=skirt bottomcolor=#5b4bc4 voice=bella pitch=1.18
character Ben: hair=curly haircolor=#1f1a24 skin=#a86b43 shirt=#ffc233 bottom=trousers bottomcolor=#2f6fb5 voice=michael pitch=1.25

== park day ==
Ben is at 65
Mina enters from left to 30
Mina (wave): Hi Ben!
Ben (happy): Hello Mina! What shall we do today?
`;

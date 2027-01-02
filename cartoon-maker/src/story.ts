// Turns a plain-text story into scenes with exact timings.
// No React in here, so it can be tested and reused on its own.

export const FPS = 30;
export const TITLE_FRAMES = 75;
export const END_FRAMES = 75;

const WALK_PER_SECOND = 24; // percent of the stage width
const CHARS_PER_SECOND = 14;
const OFFSTAGE = 18;
const SCENE_IN = 18;
const SCENE_OUT = 24;

export const PLACES = ["park", "hill", "room"] as const;
export const TIMES = ["day", "sunset", "night"] as const;
export const MOODS = ["normal", "happy", "sad", "surprised"] as const;
export const POSES = ["wave", "point", "cheer"] as const;
export const HAIRS = ["short", "ponytail", "curly", "bun"] as const;
export const BOTTOMS = ["trousers", "skirt"] as const;
export const PROPS = ["kite", "ball"] as const;

// In the order the voice model stores them.
export const VOICES = [
  "bella", "nicole", "sarah", "sky", "adam", "michael", "emma", "isabella", "george", "lewis",
] as const;
export const MUSIC = ["happy", "calm", "silly"] as const;
/** Used in turn for characters that don't choose a voice. */
const DEFAULT_VOICES: VoiceName[] = ["bella", "michael", "emma", "george", "sarah", "adam", "isabella", "lewis", "sky"];
export const VOICE_LEAD = 4; // frames between the caption and the voice
const VOICE_TAIL = 14;

export type VoiceName = (typeof VOICES)[number];
export type MusicName = (typeof MUSIC)[number];
/** One spoken line: its sound file and how open the mouth is on each frame. */
export type Voice = { file: string; seconds: number; mouth: number[]; by?: string };
export type Sound = { music?: string; credit?: string; voices: Record<string, Voice> };

export type Place = (typeof PLACES)[number];
export type Time = (typeof TIMES)[number];
export type Mood = (typeof MOODS)[number];
export type Pose = (typeof POSES)[number];
export type PropName = (typeof PROPS)[number];
export type Dir = 1 | -1;

export type Look = {
  hair: (typeof HAIRS)[number];
  haircolor: string;
  skin: string;
  shirt: string;
  bottom: (typeof BOTTOMS)[number];
  bottomcolor: string;
  voice: VoiceName;
  pitch: number;
};

type Timed = { start: number; end: number };
export type StoryEvent = Timed &
  (
    | { kind: "move"; who: string; from: number; to: number }
    | { kind: "say"; who: string; text: string; key: string; pose?: Pose; mood?: Mood; voice?: Voice }
    | { kind: "jump"; who: string }
    | { kind: "mood"; who: string; mood: Mood }
    | { kind: "face"; who: string; dir: Dir }
    | { kind: "place"; prop: PropName; x: number; high: boolean }
    | { kind: "fall"; prop: PropName }
    | { kind: "take"; prop: PropName; who: string }
    | { kind: "fly"; prop: PropName; who: string }
    | { kind: "shake" }
  );

export type Scene = {
  place: Place;
  time: Time;
  frames: number;
  events: StoryEvent[];
  starts: Record<number, number>; // line number in the text -> frame in this scene
};

export type Story = {
  title: string;
  music: string; // a name from MUSIC, "none", or a file in public/music
  characters: Record<string, Look>;
  scenes: Scene[];
};

export class StoryError extends Error {
  readonly line: number;
  readonly problem: string;
  constructor(line: number, message: string) {
    super(`Line ${line}: ${message}`);
    this.line = line;
    this.problem = message;
    this.name = "StoryError";
  }
}

const DEFAULT_LOOK: Look = {
  hair: "short",
  haircolor: "#3b2417",
  skin: "#f2b98d",
  shirt: "#3fb68b",
  bottom: "trousers",
  bottomcolor: "#2f4a7a",
  voice: "bella",
  pitch: 1,
};

const has = <T extends string>(list: readonly T[], v: string): v is T =>
  (list as readonly string[]).includes(v);

/** Tells which voice settings a sound file was made with. */
export const voiceId = (look: Look) => `${look.voice}|${look.pitch}`;

export const speechFrames = (text: string) =>
  Math.round(Math.max(1.6, [...text].length / CHARS_PER_SECOND + 0.7) * FPS);

export const storyFrames = (story: Story) =>
  TITLE_FRAMES + story.scenes.reduce((n, s) => n + s.frames, 0) + END_FRAMES;

/** Give it the finished sound to make every line last as long as its voice. */
export function parseStory(source: string, sound?: Sound): Story {
  const said = new Map<string, number>();
  const story: Story = { title: "", music: "happy", characters: {}, scenes: [] };
  const names = new Map<string, string>(); // lower case -> as written

  let scene: Scene | undefined;
  let clock = 0; // when the next event starts
  let previousStart = 0; // where a "+" line starts
  let positions = new Map<string, number>();
  let props = new Map<PropName, "placed" | "held">();

  const closeScene = () => {
    if (scene) scene.frames = clock + SCENE_OUT;
  };

  source.split(/\r?\n/).forEach((raw, index) => {
    const lineNo = index + 1;
    const fail = (message: string): never => {
      throw new StoryError(lineNo, message);
    };
    const oneOf = <T extends string>(list: readonly T[], v: string, what: string): T =>
      has(list, v) ? v : fail(`"${v}" is not a known ${what}. Use: ${list.join(", ")}.`);

    let line = raw.trim();
    if (!line || line.startsWith("//")) return;

    let m: RegExpMatchArray | null;

    if ((m = line.match(/^#\s*(.+)$/))) {
      story.title = m[1];
      return;
    }

    if ((m = line.match(/^music\s+(\S+)$/i))) {
      const music = has(MUSIC, m[1].toLowerCase()) || /^none$/i.test(m[1]) ? m[1].toLowerCase() : m[1];
      if (music === m[1] && !has(MUSIC, music) && music !== "none" && !/^[\w-]+\.(mp3|wav|m4a)$/i.test(music))
        fail(`"${music}" is not known music. Use: ${MUSIC.join(", ")}, none, or a file name like song.mp3.`);
      story.music = music;
      return;
    }

    if ((m = line.match(/^character\s+([^:]+?)\s*(?::\s*(.*))?$/i))) {
      const name = m[1];
      if (/\s/.test(name)) fail(`Character names must be one word, but got "${name}".`);
      if (has(PROPS, name.toLowerCase()) || ["tree", "music"].includes(name.toLowerCase()))
        fail(`"${name}" already means something else in stories. Choose another name.`);
      if (names.has(name.toLowerCase())) fail(`There are two characters called "${name}".`);
      const look: Look = { ...DEFAULT_LOOK, voice: DEFAULT_VOICES[names.size % DEFAULT_VOICES.length] };
      for (const part of (m[2] ?? "").split(/\s+/).filter(Boolean)) {
        const [key, value = ""] = part.toLowerCase().split("=");
        if (key === "hair") look.hair = oneOf(HAIRS, value, "hair style");
        else if (key === "bottom") look.bottom = oneOf(BOTTOMS, value, "bottom");
        else if (key === "voice") look.voice = oneOf(VOICES, value, "voice");
        else if (key === "pitch") {
          look.pitch = Number(value);
          if (!(look.pitch >= 0.7 && look.pitch <= 1.6)) fail("pitch must be a number from 0.7 (deep) to 1.6 (high).");
        } else if (key === "haircolor" || key === "skin" || key === "shirt" || key === "bottomcolor") {
          if (!/^#[0-9a-f]{6}$/.test(value)) fail(`${key} must be a colour like #ff5d73.`);
          look[key] = value;
        } else fail(`I don't know the setting "${key}".`);
      }
      names.set(name.toLowerCase(), name);
      story.characters[name] = look;
      return;
    }

    if ((m = line.match(/^==\s*(\S+)(?:\s+(\S+))?\s*==$/))) {
      closeScene();
      scene = {
        place: oneOf(PLACES, m[1].toLowerCase(), "place"),
        time: oneOf(TIMES, (m[2] ?? "day").toLowerCase(), "time of day"),
        frames: 0,
        events: [],
        starts: { [lineNo]: 0 },
      };
      story.scenes.push(scene);
      clock = previousStart = SCENE_IN;
      positions = new Map();
      props = new Map();
      return;
    }

    if (!scene) return fail(`Start a scene first, for example "== park day ==".`);
    const events = scene.events;

    const together = line.startsWith("+");
    if (together) line = line.slice(1).trim();
    const start = together ? previousStart : clock;
    scene.starts[lineNo] = start;

    const spend = (frames: number): Timed => {
      previousStart = start;
      clock = Math.max(clock, start + frames);
      return { start, end: start + frames };
    };
    // Set-up lines at the top of a scene apply before the curtain opens.
    const instant = (): Timed => {
      const at = start === SCENE_IN ? 0 : start;
      return { start: at, end: at };
    };
    const person = (word: string): string =>
      names.get(word.toLowerCase()) ??
      fail(`I don't know "${word}". Add a line like "character ${word}:" at the top.`);
    const onStage = (name: string): number =>
      positions.get(name) ??
      fail(`${name} is not on stage yet. Add "${name} enters from left to 30" first.`);
    const spot = (value: string): number => {
      const n = Number(value);
      return n >= 0 && n <= 100 ? n : fail("Positions go from 0 (left) to 100 (right).");
    };
    const known = (word: string): PropName => {
      const prop = oneOf(PROPS, word.toLowerCase(), "object");
      return props.has(prop) ? prop : fail(`There is no ${prop} yet. Add "${prop} at 50" first.`);
    };
    const walk = (who: string, from: number, to: number) => {
      const frames = Math.max(12, Math.round((Math.abs(to - from) / WALK_PER_SECOND) * FPS));
      events.push({ kind: "move", who, from, to, ...spend(frames) });
    };

    // Speech: "Mina: Hello" or "Mina (wave, happy): Hello"
    if ((m = line.match(/^(\S+?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/))) {
      const who = person(m[1]);
      const x = onStage(who);
      let pose: Pose | undefined;
      let mood: Mood | undefined;
      for (const word of (m[2] ?? "").toLowerCase().split(/[\s,]+/).filter(Boolean)) {
        if (has(POSES, word)) pose = word;
        else mood = oneOf(MOODS, word, `pose (${POSES.join(", ")}) or mood`);
      }
      const count = (said.get(`${who}: ${m[3]}`) ?? 0) + 1;
      said.set(`${who}: ${m[3]}`, count);
      const key = `${who}: ${m[3]}${count > 1 ? ` #${count}` : ""}`;
      const made = sound?.voices[key];
      // A voice that was chosen differently since then is out of date.
      const voice = made?.by && made.by !== voiceId(story.characters[who]) ? undefined : made;
      const time = spend(voice ? Math.max(36, VOICE_LEAD + voice.mouth.length + VOICE_TAIL) : speechFrames(m[3]));
      // People look at each other while talking. Pointing keeps its direction.
      let nearest: number | undefined;
      for (const [other, ox] of positions) {
        if (other === who || ox === x) continue;
        events.push({ kind: "face", who: other, dir: x > ox ? 1 : -1, start, end: start });
        if (nearest === undefined || Math.abs(ox - x) < Math.abs(nearest - x)) nearest = ox;
      }
      if (nearest !== undefined && pose !== "point")
        events.push({ kind: "face", who, dir: nearest > x ? 1 : -1, start, end: start });
      events.push({ kind: "say", who, text: m[3], key, pose, mood, voice, ...time });
      return;
    }

    if ((m = line.match(/^wait\s+(\d+(?:\.\d+)?)$/i))) {
      spend(Math.round(Number(m[1]) * FPS));
      return;
    }
    if (/^tree shakes$/i.test(line)) {
      if (scene.place !== "park") fail("Only the park has a tree that can shake.");
      events.push({ kind: "shake", ...spend(36) });
      return;
    }
    if ((m = line.match(/^(kite|ball)\s+at\s+(\d+)(?:\s+(high))?$/i))) {
      const prop = oneOf(PROPS, m[1].toLowerCase(), "object");
      props.set(prop, "placed");
      events.push({ kind: "place", prop, x: spot(m[2]), high: Boolean(m[3]), ...instant() });
      return;
    }
    if ((m = line.match(/^(kite|ball)\s+falls$/i))) {
      const prop = known(m[1]);
      if (props.get(prop) === "held") fail(`Someone is holding the ${prop}, so it can't fall.`);
      events.push({ kind: "fall", prop, ...spend(36) });
      return;
    }

    const [first, ...others] = line.split(/\s+/);
    const who = person(first);
    const rest = others.join(" ").toLowerCase();

    if ((m = rest.match(/^enters(?: from)? (left|right)(?: to (\d+))?$/))) {
      const left = m[1] === "left";
      const to = m[2] ? spot(m[2]) : left ? 30 : 70;
      walk(who, left ? -OFFSTAGE : 100 + OFFSTAGE, to);
      positions.set(who, to);
    } else if ((m = rest.match(/^(?:exits|leaves) (left|right)$/))) {
      walk(who, onStage(who), m[1] === "left" ? -OFFSTAGE : 100 + OFFSTAGE);
      positions.delete(who);
    } else if ((m = rest.match(/^walks to (\d+)$/))) {
      const to = spot(m[1]);
      walk(who, onStage(who), to);
      positions.set(who, to);
    } else if ((m = rest.match(/^is at (\d+)$/))) {
      const x = spot(m[1]);
      events.push({ kind: "move", who, from: x, to: x, ...instant() });
      positions.set(who, x);
    } else if (rest === "jumps") {
      onStage(who);
      events.push({ kind: "jump", who, ...spend(24) });
    } else if ((m = rest.match(/^looks (left|right)$/))) {
      events.push({ kind: "face", who, dir: m[1] === "left" ? -1 : 1, ...instant() });
    } else if ((m = rest.match(/^is (\S+)$/))) {
      events.push({ kind: "mood", who, mood: oneOf(MOODS, m[1], "mood"), ...instant() });
    } else if ((m = rest.match(/^takes (\S+)$/))) {
      const prop = known(m[1]);
      onStage(who);
      props.set(prop, "held");
      events.push({ kind: "take", prop, who, ...spend(15) });
    } else if (rest === "flies kite") {
      onStage(who);
      props.set("kite", "held");
      events.push({ kind: "fly", prop: "kite", who, ...instant() });
    } else {
      fail(`I don't understand "${line}". Use the buttons on the page, or a command from README.md.`);
    }
  });

  closeScene();
  if (!story.title) throw new StoryError(1, `Give the story a title, for example "# The Lost Kite".`);
  if (!story.scenes.length) throw new StoryError(1, `Add a scene, for example "== park day ==".`);
  return story;
}

export type ActorState = {
  x: number;
  dir: Dir;
  mood: Mood;
  walking: boolean;
  jump: number; // 0 on the ground, 1 at the top
  pose?: Pose;
  talking: boolean;
  mouth?: number; // 0 closed, 1 open; only when there is a voice
  holding?: PropName;
  flying: boolean;
};

/** Where a character is and what they are doing at one frame of a scene. */
export function actorAt(scene: Scene, who: string, frame: number): ActorState | undefined {
  let x: number | undefined;
  const s: Omit<ActorState, "x"> = {
    dir: 1, mood: "normal", walking: false, jump: 0, talking: false, flying: false,
  };
  let lineMood: Mood | undefined;
  for (const e of scene.events) {
    if (e.start > frame) continue;
    if (e.kind === "take" || e.kind === "fly") {
      if (e.who === who) {
        s.holding = e.prop;
        s.flying = e.kind === "fly";
      } else if (s.holding === e.prop) {
        s.holding = undefined;
        s.flying = false;
      }
      continue;
    }
    if (!("who" in e) || e.who !== who) continue;
    const active = frame < e.end;
    if (e.kind === "move") {
      const p = e.end === e.start ? 1 : Math.min(1, (frame - e.start) / (e.end - e.start));
      x = e.from + (e.to - e.from) * p;
      s.walking = active;
      if (e.to !== e.from) s.dir = e.to > e.from ? 1 : -1;
    } else if (e.kind === "face") s.dir = e.dir;
    else if (e.kind === "mood") s.mood = e.mood;
    else if (e.kind === "jump" && active)
      s.jump = Math.sin((Math.PI * (frame - e.start)) / (e.end - e.start));
    else if (e.kind === "say" && active) {
      s.pose = e.pose;
      lineMood = e.mood;
      s.mouth = e.voice?.mouth[frame - e.start - VOICE_LEAD];
      // Without a voice, close the mouth shortly before the caption goes.
      s.talking = e.voice ? s.mouth !== undefined : frame < e.end - 14;
    }
  }
  return x === undefined ? undefined : { ...s, x, mood: lineMood ?? s.mood };
}

/** An object that is standing free, not in someone's hand. */
export function propAt(scene: Scene, prop: PropName, frame: number) {
  let state: { x: number; height: number; fallen: number } | undefined;
  for (const e of scene.events) {
    if (!("prop" in e) || e.prop !== prop || e.start > frame) continue;
    if (e.kind === "place") state = { x: e.x, height: e.high ? 1 : 0, fallen: 0 };
    else if (e.kind === "fall" && state) {
      const p = Math.min(1, (frame - e.start) / (e.end - e.start));
      // Drop, then one small bounce.
      const height = p < 0.7 ? 1 - (p / 0.7) ** 2 : 0.1 * Math.sin(((p - 0.7) / 0.3) * Math.PI);
      state = { ...state, height: Math.max(0, height), fallen: p };
    } else if (e.kind === "take" || e.kind === "fly") state = undefined;
  }
  return state;
}

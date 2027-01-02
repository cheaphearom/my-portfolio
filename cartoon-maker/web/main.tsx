import "@fontsource/baloo-2/500.css";
import "@fontsource/kantumruy-pro/khmer-500.css";
import "@fontsource/baloo-2/600.css";
import "@fontsource/baloo-2/800.css";
import "./style.css";
import { Player, type PlayerRef } from "@remotion/player";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Cartoon } from "../src/Cartoon.tsx";
import { setCharacter, setMusic, slug, starter } from "../src/edit.ts";
import {
  FPS, MOODS, MUSIC, PLACES, PROPS, StoryError, TIMES, TITLE_FRAMES, parseStory, storyFrames,
  type Look, type Sound, type Story,
} from "../src/story.ts";
import { Cast } from "./Cast.tsx";
import { Script, type ScriptHandle } from "./Script.tsx";
import { api, type Job, type Video } from "./api.ts";

const SHAPES = { landscape: { w: 1920, h: 1080, label: "Wide" }, vertical: { w: 1080, h: 1920, label: "Tall" } };
type Shape = keyof typeof SHAPES;
const title = (s: string) => s[0].toUpperCase() + s.slice(1);

const App: React.FC = () => {
  const [stories, setStories] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [videos, setVideos] = useState<Video[]>([]);
  const [sound, setSound] = useState<Sound>();
  const [save, setSave] = useState<"saved" | "saving" | "failed">("saved");
  const [notice, setNotice] = useState("");
  const [job, setJob] = useState<Job | null>(null);
  const [shape, setShape] = useState<Shape>("landscape");
  const [line, setLine] = useState(1);
  const [openActor, setOpenActor] = useState<string>();
  const [asking, setAsking] = useState<"story" | "character">();
  const script = useRef<ScriptHandle>(null);
  const player = useRef<PlayerRef>(null);
  const unsaved = useRef<{ name: string; text: string }>(undefined);
  const timer = useRef(0);

  const report = (e: unknown) => setNotice((e as Error).message);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const change = unsaved.current;
    if (!change) return;
    try {
      await api.save(change.name, change.text);
      if (unsaved.current === change) {
        unsaved.current = undefined;
        setSave("saved");
      }
    } catch (e) {
      setSave("failed");
      throw e;
    }
  }, []);

  const change = (next: string) => {
    setText(next);
    setNotice("");
    setSave("saving");
    setVideos((v) => v.map((x) => ({ ...x, old: true })));
    unsaved.current = { name, text: next };
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => flush().catch(report), 600);
  };

  const load = useCallback(async (next: string) => {
    await flush();
    const data = await api.open(next);
    setName(next); setText(data.text); setVideos(data.videos); setSound(data.sound);
    setLine(1); setOpenActor(undefined); setNotice(""); setSave("saved");
    localStorage.setItem("story", next);
  }, [flush]);

  useEffect(() => {
    (async () => {
      const list = await api.list();
      setStories(list);
      setJob(await api.job());
      const last = localStorage.getItem("story");
      if (list.length) await load(last && list.includes(last) ? last : list[0]);
      else setAsking("story");
    })().catch(report);
    const leave = () => void flush().catch(() => {});
    addEventListener("pagehide", leave);
    return () => removeEventListener("pagehide", leave);
  }, [load, flush]);

  // Follow the work until it is finished.
  const working = job?.state === "working";
  useEffect(() => {
    if (!working) return;
    const poll = setInterval(async () => {
      try {
        const now = await api.job();
        setJob(now);
        if (now?.state !== "working" && now?.story === name) {
          const data = await api.open(name);
          setSound(data.sound);
          setVideos(data.videos.map((v) => ({ ...v, old: v.old || unsaved.current !== undefined })));
        }
      } catch (e) { report(e); }
    }, 700);
    return () => clearInterval(poll);
  }, [working, name]);

  const result = useMemo((): { story?: Story; error?: StoryError } => {
    if (!text) return {};
    try { return { story: parseStory(text, sound) }; }
    catch (e) {
      if (e instanceof StoryError) return { error: e };
      throw e;
    }
  }, [text, sound]);
  // While a line is half typed, keep showing the last version that worked.
  const good = useRef<{ name: string; story: Story }>(undefined);
  if (result.story) good.current = { name, story: result.story };
  const story = result.story ?? (good.current?.name === name ? good.current.story : undefined);

  const lines = story?.scenes.flatMap((s) => s.events).filter((e) => e.kind === "say") ?? [];
  const silent = lines.filter((e) => !e.voice).length;

  const playHere = () => {
    if (!story) return;
    let from = TITLE_FRAMES;
    let target = 0;
    for (const scene of story.scenes) {
      for (const [at, frame] of Object.entries(scene.starts)) if (Number(at) <= line) target = from + frame;
      from += scene.frames;
    }
    player.current?.seekTo(target);
    player.current?.play();
  };

  const make = async (what: string) => {
    try {
      setNotice("");
      await flush();
      player.current?.pause();
      setJob(await api.make(name, what));
    } catch (e) { report(e); }
  };

  const musicFile = story && ((MUSIC as readonly string[]).includes(story.music) ? sound?.music === `audio/music-${story.music}.wav` && sound.music
    : story.music !== "none" && `music/${story.music}`);
  const needsSound = Boolean(story && (silent || (story.music !== "none" && !musicFile)));
  const seconds = story ? Math.round(storyFrames(story) / FPS) : 0;

  const create = async (value: string) => {
    if (asking === "character") {
      if (/[\s:(+]/.test(value)) throw new Error("Use one word for the name, without spaces.");
      if (!story) throw new Error("Fix the problem in the story first.");
      if (Object.keys(story.characters).some((n) => n.toLowerCase() === value.toLowerCase())) throw new Error(`There is already a ${value}.`);
      const probe = parseStory(`# T\ncharacter ${value}:\n== hill ==`); // explains names that can't be used
      const count = Object.keys(story.characters).length;
      const look: Look = {
        ...probe.characters[value], hair: (["bun", "short", "ponytail", "curly"] as const)[count % 4],
        shirt: ["#3fb68b", "#4aa3ff", "#ff8a3c", "#b07cff"][count % 4], voice: (["emma", "george", "sarah", "adam"] as const)[count % 4],
      };
      change(setCharacter(text, value, look));
      setOpenActor(value);
    } else {
      const list = await api.list();
      const base = slug(value) || "story";
      let id = base;
      for (let n = 2; list.includes(id); n++) id = `${base}-${n}`;
      await api.create(id, starter(value));
      setStories([...list, id].sort());
      await load(id);
    }
    setAsking(undefined);
  };

  return (
    <>
      <header>
        <div className="bar">
          <h1>Cartoon Maker</h1>
          <label className="pick"><span>Story</span>
            <select value={name} onChange={(e) => load(e.target.value).catch(report)}>
              {stories.map((s) => <option key={s}>{s}</option>)}
            </select></label>
          <button className="plain" onClick={() => setAsking("story")}>New story</button>
          <span className="saved" role="status">{save === "saved" ? "Saved" : save === "saving" ? "Saving" : "Not saved"}</span>
        </div>
        <Cast story={story} open={openActor} onOpen={setOpenActor} onAdd={() => setAsking("character")}
          onLook={(who, look) => change(setCharacter(text, who, look))} />
      </header>

      <main>
        <section className="write" aria-label="Write the story">
          <Tools story={story} onInsert={(l) => script.current?.insert(l)} onMusic={(m) => change(setMusic(text, m))} />
          <div id="story-problem" role="alert">
            {result.error ? (
              <button className="problem" onClick={() => script.current?.goTo(result.error!.line)}>
                <b>Line {result.error.line}</b> {result.error.problem}
              </button>
            ) : null}
          </div>
          <Script ref={script} text={text} story={story} errorLine={result.error?.line} onChange={change} onLine={setLine} />
        </section>

        <section className="stage" aria-label="Watch the cartoon">
          <div className="stage-in">
            <div className={`screen ${shape}`}>
              {story ? (
                <Player ref={player} key={name} component={Cartoon} inputProps={{ storyName: name, story, music: musicFile || undefined, credit: sound?.credit }}
                  durationInFrames={storyFrames(story)} fps={FPS} compositionWidth={SHAPES[shape].w} compositionHeight={SHAPES[shape].h}
                  initialFrame={45} controls acknowledgeRemotionLicense style={{ width: "100%" }} />
              ) : <p>Your cartoon appears here when the story has a title and a scene.</p>}
            </div>
            <div className="stage-row">
              <div className="seg" role="group" aria-label="Shape">
                {(Object.keys(SHAPES) as Shape[]).map((s) => (
                  <button key={s} aria-pressed={shape === s} onClick={() => setShape(s)}>{SHAPES[s].label}</button>
                ))}
              </div>
              <button className="quiet" onClick={playHere} disabled={!story}>Play from line {line}</button>
              <span className="length">{seconds} seconds</span>
            </div>

            <div className="make">
              {working ? (
                <div role="status">
                  <p>{job.message}{job.story !== name ? ` for ${job.story}` : ""}</p>
                  <progress value={job.progress} max={1} aria-label="Progress" />
                </div>
              ) : (
                <>
                  <button className="go" disabled={!result.story} onClick={() => make("both")}>Make video</button>
                  {needsSound ? <button className="quiet" disabled={!result.story} onClick={() => make("sound")}>Add sound to preview</button> : null}
                  <p>
                    {result.error ? "Fix the problem in the story first."
                      : needsSound ? (silent ? `${silent} of ${lines.length} spoken lines have no voice yet. Make video adds them too.` : "The music is not ready yet. Make video adds it too.")
                      : "Makes a wide video for YouTube and a tall one for Shorts and Reels. This takes a few minutes."}
                  </p>
                </>
              )}
              {job?.state === "failed" ? <p className="bad" role="alert">{job.message}</p> : null}
              {notice ? <p className="bad" role="alert">{notice}</p> : null}
            </div>

            {videos.length && !working ? (
              <ul className="videos">
                {videos.map((v) => (
                  <li key={v.shape}>
                    <a href={v.url} download={`${name}-${v.shape}.mp4`}>Download {SHAPES[v.shape as Shape].label.toLowerCase()} video</a>
                    {v.old ? <span>Made before your last change</span> : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {sound?.credit ? <p className="credit">Put this in the video description, because the Khmer voice asks for credit: <span>{sound.credit}</span></p> : null}
          </div>
        </section>
      </main>
      {asking ? <Ask what={asking} onCancel={() => setAsking(undefined)} onDone={create} /> : null}
    </>
  );
};

/** Buttons that write a line, so nobody has to remember the commands. */
const Tools: React.FC<{ story?: Story; onInsert: (line: string) => void; onMusic: (m: string) => void }> = ({ story, onInsert, onMusic }) => {
  const names = Object.keys(story?.characters ?? {});
  const [picked, setWho] = useState("");
  const who = names.includes(picked) ? picked : names[0];
  const add = (label: string, line: string) => <button key={label} onClick={() => onInsert(line)}>{label}</button>;
  const menu = (label: string, options: [string, string][]) => (
    <select aria-label={label} value="" onChange={(e) => onInsert(e.target.value)}>
      <option value="" disabled>{label}</option>
      {options.map(([text, line]) => <option key={text} value={line}>{text}</option>)}
    </select>
  );
  return (
    <div className="tools">
      {who ? (
        <div className="tool-row">
          <select className="who" aria-label="Who" value={who} onChange={(e) => setWho(e.target.value)} style={{ borderColor: story!.characters[who].shirt }}>
            {names.map((n) => <option key={n}>{n}</option>)}
          </select>
          {add("Says", `${who}: Say something here`)}
          {menu("Says with a pose", [["Waving", `${who} (wave): Say something here`], ["Pointing", `${who} (point): Say something here`], ["Cheering", `${who} (cheer): Say something here`]])}
          {menu("Moves", [
            ["Walks in from the left", `${who} enters from left to 30`], ["Walks in from the right", `${who} enters from right to 70`],
            ["Is already there", `${who} is at 50`], ["Walks to the middle", `${who} walks to 50`],
            ["Walks out to the left", `${who} exits left`], ["Walks out to the right", `${who} exits right`],
            ["Looks left", `${who} looks left`], ["Looks right", `${who} looks right`],
          ])}
          {add("Jumps", `${who} jumps`)}
          {menu("Feels", MOODS.map((m) => [title(m), `${who} is ${m}`]))}
          {menu("Takes", PROPS.map((p) => [title(p), `${who} takes ${p}`]))}
        </div>
      ) : null}
      <div className="tool-row">
        {menu("New scene", PLACES.flatMap((p) => TIMES.map((t): [string, string] => [`${title(p)}, ${t}`, `\n== ${p} ${t} ==`])))}
        {menu("Object", [["Kite in the tree", "kite at 78 high"], ["Kite on the ground", "kite at 50"], ["Kite falls", "kite falls"], ["Ball on the ground", "ball at 50"], ["Shake the tree", "tree shakes"]])}
        {add("Pause", "wait 1")}
        {story ? (
          <label className="music"><span>Music</span>
            <select value={story.music} onChange={(e) => onMusic(e.target.value)}>
              {[...new Set([...MUSIC, "none", story.music])].map((m) => <option key={m} value={m}>{title(m)}</option>)}
            </select></label>
        ) : null}
      </div>
    </div>
  );
};

const Ask: React.FC<{ what: "story" | "character"; onCancel: () => void; onDone: (value: string) => Promise<void> }> = ({ what, onCancel, onDone }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal(); }, []);
  return (
    <dialog ref={dialog} onClose={onCancel} aria-labelledby="ask-title">
      <form onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onDone(value.trim()).catch((x: Error) => setError(x instanceof StoryError ? x.problem : x.message));
      }}>
        <label id="ask-title" htmlFor="ask">{what === "story" ? "What is the story called?" : "What is the character's name?"}</label>
        <input id="ask" autoFocus autoComplete="off" maxLength={what === "story" ? 60 : 16} value={value} onChange={(e) => { setValue(e.target.value); setError(""); }} />
        {error ? <p className="bad" role="alert">{error}</p> : null}
        <div className="ask-row">
          <button type="button" className="plain" onClick={onCancel}>Cancel</button>
          <button className="go" disabled={!value.trim()}>{what === "story" ? "Create story" : "Add character"}</button>
        </div>
      </form>
    </dialog>
  );
};

createRoot(document.getElementById("root")!).render(<App />);

import "@fontsource/baloo-2/600.css";
import "@fontsource/baloo-2/800.css";
import "@fontsource/kantumruy-pro/khmer-600.css";
import "@fontsource/kantumruy-pro/khmer-700.css";
import React, { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill, Easing, Html5Audio, Sequence, continueRender, delayRender, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { Background } from "./Background.tsx";
import { Character, KITE_HAND } from "./Character.tsx";
import { Prop } from "./Prop.tsx";
import {
  END_FRAMES, PROPS, TITLE_FRAMES, VOICE_LEAD, actorAt, propAt, storyFrames,
  type Look, type Scene, type Story,
} from "./story.ts";

const FONT = '"Baloo 2", "Kantumruy Pro", "Noto Sans", "Segoe UI", system-ui, sans-serif';
const DARK = "#1d1533";
/** Khmer stacks letters above and below the line, so it needs more room. */
const isKhmer = (text: string) => /\p{Script=Khmer}/u.test(text);

export const Cartoon: React.FC<{ storyName: string; story?: Story; music?: string; credit?: string }> = ({ story, music, credit }) => {
  const [handle] = useState(() => delayRender("Loading font"));
  useEffect(() => {
    Promise.all([document.fonts.load(`600 40px "Baloo 2"`), document.fonts.load(`800 40px "Baloo 2"`),
      document.fonts.load(`600 40px "Kantumruy Pro"`, "\u1780"), document.fonts.load(`700 40px "Kantumruy Pro"`, "\u1780")])
      .finally(() => continueRender(handle));
  }, [handle]);

  if (!story) return null;
  let from = TITLE_FRAMES;
  return (
    <AbsoluteFill style={{ backgroundColor: DARK, fontFamily: FONT }}>
      {music ? <Music file={music} story={story} /> : null}
      <Sequence durationInFrames={TITLE_FRAMES}><Card text={story.title} story={story} /></Sequence>
      {story.scenes.map((scene, i) => {
        const at = from;
        from += scene.frames;
        return (
          <Sequence key={i} from={at} durationInFrames={scene.frames}>
            <SceneView scene={scene} characters={story.characters} />
          </Sequence>
        );
      })}
      <Sequence from={from} durationInFrames={END_FRAMES}><Card text={isKhmer(story.title) ? "ចប់" : "The End"} story={story} credit={credit} /></Sequence>
    </AbsoluteFill>
  );
};

const MUSIC_ALONE = 0.62;
const MUSIC_UNDER_VOICE = 0.15;

/** Plays through the whole video, and gets quieter while someone talks. */
const Music: React.FC<{ file: string; story: Story }> = ({ file, story }) => {
  const total = storyFrames(story);
  const talking = useMemo(() => {
    let from = TITLE_FRAMES;
    return story.scenes.flatMap((scene) => {
      const at = from;
      from += scene.frames;
      return scene.events.flatMap((e) => (e.kind === "say" && e.voice ? [[at + e.start, at + e.end]] : []));
    });
  }, [story]);
  return (
    <Html5Audio
      src={staticFile(file)} loop loopVolumeCurveBehavior="extend"
      volume={(f) => {
        const distance = Math.min(99, ...talking.map(([a, b]) => Math.max(a - f, f - b, 0)));
        const level = interpolate(distance, [0, 12], [MUSIC_UNDER_VOICE, MUSIC_ALONE], { extrapolateRight: "clamp" });
        const edges = interpolate(f, [0, 10, total - 50, total - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return level * edges;
      }}
    />
  );
};

const SceneView: React.FC<{ scene: Scene; characters: Record<string, Look> }> = ({ scene, characters }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const tall = height > width;
  const unit = tall ? 1.25 : 1.1;
  // Leave room for captions, and for the app buttons at the bottom of Shorts and Reels.
  const ground = height * (tall ? 0.68 : 0.79);
  const w = width / unit;
  const top = -ground / unit;
  const bottom = (height - ground) / unit;

  const iris = interpolate(frame, [0, 16, scene.frames - 14, scene.frames - 2], [0, 75, 75, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad),
  });
  const zoom = interpolate(frame, [0, scene.frames], [1, 1.035]);

  const shake = scene.events.find((e) => e.kind === "shake" && frame >= e.start && frame < e.end);
  const treeTilt = shake ? Math.sin((frame - shake.start) * 1.3) * 2.6 : 0;
  const speech = scene.events.find((e) => e.kind === "say" && frame >= e.start && frame < e.end);
  const actors = Object.keys(characters).flatMap((name) => {
    const state = actorAt(scene, name, frame);
    return state ? [{ name, state }] : [];
  });

  return (
    <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 50%)` }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <g transform={`translate(${width / 2} ${ground}) scale(${unit * zoom}) translate(${-w / 2} 0)`}>
          <Background place={scene.place} time={scene.time} frame={frame} w={w} top={top} bottom={bottom} treeTilt={treeTilt} />
          {PROPS.map((name) => {
            const p = propAt(scene, name, frame);
            if (!p) return null;
            const low = name === "ball" ? -34 : -58;
            const sway = shake ? treeTilt * 4 : 0;
            return (
              <g key={name} transform={`translate(${(p.x / 100) * w + sway} ${low + p.height * (-470 - low)}) rotate(${20 + p.fallen * 340})`}>
                <Prop name={name} />
              </g>
            );
          })}
          {actors.map(({ name, state }) => (
            <g key={name} transform={`translate(${(state.x / 100) * w} 12)`}>
              {state.flying ? <FlyingKite frame={frame} dir={state.dir} /> : null}
              <Character look={characters[name]} state={state} frame={frame} seed={name} />
            </g>
          ))}
        </g>
        {scene.place !== "room" && scene.time !== "day" ? (
          <rect width={width} height={height} fill={scene.time === "night" ? "#1a1f5c" : "#ff7a3c"} opacity={scene.time === "night" ? 0.3 : 0.12} />
        ) : null}
      </svg>
      {scene.events.map((e, i) =>
        e.kind === "say" && e.voice ? (
          <Sequence key={i} from={e.start + VOICE_LEAD} durationInFrames={e.voice.mouth.length} layout="none">
            <Html5Audio src={staticFile(e.voice.file)} />
          </Sequence>
        ) : null,
      )}
      {speech?.kind === "say" ? (
        <Caption name={speech.who} color={characters[speech.who].shirt} text={speech.text}
          age={frame - speech.start} tall={tall} top={ground + (tall ? 50 : 34)} />
      ) : null}
    </AbsoluteFill>
  );
};

const FlyingKite: React.FC<{ frame: number; dir: number }> = ({ frame, dir }) => {
  const x = dir * 175 + Math.sin(frame * 0.05) * 26;
  const y = -600 + Math.sin(frame * 0.08) * 16;
  const hx = dir * KITE_HAND.x;
  return (
    <g>
      <path d={`M${hx} ${KITE_HAND.y} Q${hx + dir * 10} ${y + 190} ${x} ${y}`} fill="none" stroke="#fff" strokeWidth={3} />
      <g transform={`translate(${x} ${y}) rotate(${dir * 18 + Math.sin(frame * 0.07) * 8})`}>
        <Prop name="kite" sway={Math.sin(frame * 0.2) * 14} />
      </g>
    </g>
  );
};

const Caption: React.FC<{ name: string; color: string; text: string; age: number; tall: boolean; top: number }> = ({
  name, color, text, age, tall, top,
}) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: age, fps, config: { damping: 15, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.85 + pop * 0.15})`, opacity: Math.min(1, age / 4) }}>
      <div style={{ position: "relative", maxWidth: tall ? "86%" : "76%", background: "#fff", border: `6px solid ${DARK}`, borderRadius: 30, padding: "26px 42px 16px", textAlign: "center", fontWeight: 600, fontSize: tall ? 54 : 50, lineHeight: isKhmer(text) ? 1.5 : 1.15, color: DARK, textWrap: "balance" }}>
        <span style={{ position: "absolute", top: -32, left: 32, background: color, border: `5px solid ${DARK}`, borderRadius: 18, padding: "2px 20px 0", fontSize: 32, fontWeight: 800 }}>{name}</span>
        {text}
      </div>
    </div>
  );
};

const Card: React.FC<{ text: string; story: Story; credit?: string }> = ({ text, story, credit }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 11 } });
  const fade = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [1, 0], { extrapolateLeft: "clamp" });
  const cast = Object.entries(story.characters).slice(0, 4);
  const size = height > width ? 1.25 : 1.05;
  return (
    <AbsoluteFill style={{ background: "#ffc233", opacity: fade }}>
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <g transform={`translate(${width / 2} ${height / 2}) rotate(${frame * 0.25})`}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 0 L-290 -2200 L290 -2200 Z" transform={`rotate(${i * 30})`} fill="#ffd45e" />
          ))}
        </g>
        {cast.map(([name, look], i) => (
          <g key={name} transform={`translate(${width / 2 + (i - (cast.length - 1) / 2) * 260 * size} ${height * 0.9}) scale(${size})`}>
            <Character look={look} frame={frame} seed={name}
              state={{ x: 0, dir: i < cast.length / 2 ? 1 : -1, mood: "happy", walking: false, jump: 0, pose: "wave", talking: false, flying: false }} />
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", top: height * (height > width ? 0.22 : 0.1), left: "6%", right: "6%", textAlign: "center", fontWeight: 800, fontSize: isKhmer(text) ? 120 : 150, lineHeight: isKhmer(text) ? 1.5 : 1, color: "#fff", WebkitTextStroke: `26px ${DARK}`, paintOrder: "stroke fill", transform: `scale(${pop})`, textWrap: "balance" }}>
        {text}
      </div>
      {credit ? (
        <div style={{ position: "absolute", bottom: height * 0.02, left: "8%", right: "8%", textAlign: "center", fontWeight: 600, fontSize: 26, lineHeight: 1.2, color: DARK, textWrap: "balance" }}>{credit}</div>
      ) : null}
    </AbsoluteFill>
  );
};

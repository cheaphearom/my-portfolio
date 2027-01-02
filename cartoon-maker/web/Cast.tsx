import React, { useEffect, useRef, useState } from "react";
import { Character } from "../src/Character.tsx";
import { BOTTOMS, HAIRS, VOICES, type ActorState, type Look, type Story } from "../src/story.ts";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const still: ActorState = { x: 0, dir: 1, mood: "happy", walking: false, jump: 0, talking: false, flying: false };

const VOICE_LABELS: Record<(typeof VOICES)[number], string> = {
  bella: "Bella, American woman", nicole: "Nicole, American woman, soft", sarah: "Sarah, American woman", sky: "Sky, American woman",
  adam: "Adam, American man", michael: "Michael, American man", emma: "Emma, British woman", isabella: "Isabella, British woman",
  george: "George, British man", lewis: "Lewis, British man",
};
const SKINS = ["#f8d3b4", "#f2b98d", "#d99a6c", "#a86b43", "#7a4a2e", "#54321f"];

/** The characters, standing at the top of the page. Click one to change them. */
export const Cast: React.FC<{
  story?: Story; open?: string; onOpen: (name?: string) => void;
  onLook: (name: string, look: Look) => void; onAdd: () => void;
}> = ({ story, open, onOpen, onLook, onAdd }) => {
  const [frame, setFrame] = useState(0);
  const [hover, setHover] = useState<string>();
  useEffect(() => {
    if (calm()) return;
    const timer = setInterval(() => setFrame((f) => f + 2), 66);
    return () => clearInterval(timer);
  }, []);
  const cast = Object.entries(story?.characters ?? {});
  const look = open ? story?.characters[open] : undefined;

  return (
    <section className="cast" aria-label="Characters">
      <div className="cast-row">
        {cast.map(([name, l]) => (
          <button key={name} className="actor" aria-expanded={open === name} aria-label={`Change ${name}`}
            onClick={() => onOpen(open === name ? undefined : name)}
            onPointerEnter={() => setHover(name)} onPointerLeave={() => setHover(undefined)}>
            <svg viewBox="-125 -412 250 425" aria-hidden="true">
              <Character look={l} frame={frame} seed={name} state={{ ...still, pose: hover === name || open === name ? "wave" : undefined }} />
            </svg>
            <span>{name}</span>
          </button>
        ))}
        <button className="actor-add" onClick={onAdd}>Add a character</button>
      </div>
      {open && look ? <LookEditor key={open} name={open} look={look} onChange={(l) => onLook(open, l)} onClose={() => onOpen(undefined)} /> : null}
    </section>
  );
};

const LookEditor: React.FC<{ name: string; look: Look; onChange: (l: Look) => void; onClose: () => void }> = ({ name, look, onChange, onClose }) => {
  const first = useRef<HTMLSelectElement>(null);
  useEffect(() => first.current?.focus(), []);
  const set = (part: Partial<Look>) => onChange({ ...look, ...part });
  const color = (label: string, key: "haircolor" | "shirt" | "bottomcolor" | "skin") => (
    <label className="field"><span>{label}</span><input type="color" value={look[key]} onChange={(e) => set({ [key]: e.target.value })} /></label>
  );
  return (
    <div className="look" role="group" aria-label={`How ${name} looks and sounds`} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <label className="field"><span>Hair</span>
        <select ref={first} value={look.hair} onChange={(e) => set({ hair: e.target.value as Look["hair"] })}>
          {HAIRS.map((h) => <option key={h} value={h}>{h[0].toUpperCase() + h.slice(1)}</option>)}
        </select></label>
      {color("Hair colour", "haircolor")}
      <div className="field"><span>Skin</span>
        <div className="swatches">
          {SKINS.map((s) => <button key={s} style={{ background: s }} aria-label={`Skin ${s}`} aria-pressed={look.skin === s} onClick={() => set({ skin: s })} />)}
        </div></div>
      {color("Shirt", "shirt")}
      <label className="field"><span>Bottom</span>
        <select value={look.bottom} onChange={(e) => set({ bottom: e.target.value as Look["bottom"] })}>
          {BOTTOMS.map((b) => <option key={b} value={b}>{b[0].toUpperCase() + b.slice(1)}</option>)}
        </select></label>
      {color("Bottom colour", "bottomcolor")}
      <label className="field"><span>Voice</span>
        <select value={look.voice} onChange={(e) => set({ voice: e.target.value as Look["voice"] })}>
          {VOICES.map((v) => <option key={v} value={v}>{VOICE_LABELS[v]}</option>)}
        </select></label>
      <label className="field"><span>Deep to high</span>
        <input type="range" min="0.7" max="1.6" step="0.05" value={look.pitch} onChange={(e) => set({ pitch: Number(e.target.value) })} /></label>
      <button className="plain" onClick={onClose}>Close</button>
    </div>
  );
};

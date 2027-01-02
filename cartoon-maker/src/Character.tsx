import React from "react";
import { random } from "remotion";
import type { ActorState, Look, Mood } from "./story.ts";
import { Prop } from "./Prop.tsx";

const INK = "#2a1f33";
const line = { stroke: INK, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Drawn with the feet at 0,0, facing right, about 385 units tall. */
export const Character: React.FC<{ look: Look; state: ActorState; frame: number; seed: string }> = ({
  look, state, frame, seed,
}) => {
  const { walking, jump, mood, pose, talking, mouth, holding, flying } = state;
  const step = Math.sin(frame * 0.42);
  const breathe = Math.sin(frame * 0.09 + random(seed) * 6);
  const bob = walking ? -Math.abs(step) * 7 : breathe * 1.6;

  let back = 14 + breathe * 2;
  let front = -14 - breathe * 2;
  if (walking) { back = step * 32; front = -step * 32; }
  if (jump > 0) { back = 20 + jump * 95; front = -20 - jump * 110; }
  if (pose === "wave") front = -128 + Math.sin(frame * 0.45) * 15;
  if (pose === "point") front = -112;
  if (pose === "cheer") { back = 128 + Math.sin(frame * 0.5) * 9; front = -128 - Math.sin(frame * 0.5) * 9; }
  if (holding) front = flying ? -125 + breathe * 5 : -75;

  const legs = jump > 0 ? [16 * jump, -16 * jump] : walking ? [-step * 30, step * 30] : [0, 0];
  const tilt = walking ? 3 : talking ? Math.sin(frame * 0.2) * 2.5 : breathe * 0.7;

  return (
    <g>
      <ellipse cx={0} cy={4} rx={66 - jump * 22} ry={11 - jump * 4} fill="#1b1230" opacity={0.22} />
      <g transform={`translate(0 ${-jump * 95}) scale(${state.dir} 1)`}>
        <Leg x={-21} angle={legs[0]} color={look.bottom === "skirt" ? look.skin : look.bottomcolor} />
        <Leg x={21} angle={legs[1]} color={look.bottom === "skirt" ? look.skin : look.bottomcolor} />
        <g transform={`translate(0 ${bob})`}>
          <Arm x={-42} angle={back} look={look} />
          {look.bottom === "skirt" ? (
            <path d="M-38 -122 L38 -122 L60 -62 Q0 -46 -60 -62 Z" fill={look.bottomcolor} {...line} />
          ) : (
            <path d="M-42 -122 L42 -122 L41 -74 L4 -74 L0 -88 L-4 -74 L-41 -74 Z" fill={look.bottomcolor} {...line} />
          )}
          <path d="M-28 -218 Q0 -226 28 -218 Q50 -212 48 -180 L44 -112 Q0 -102 -44 -112 L-48 -180 Q-50 -212 -28 -218 Z" fill={look.shirt} {...line} />
          <g transform={`rotate(${tilt} 0 -215)`}>
            <HairBack look={look} sway={walking ? step * 9 : breathe * 3} />
            <circle cx={-76} cy={-286} r={14} fill={look.skin} {...line} />
            <ellipse cx={0} cy={-292} rx={80} ry={76} fill={look.skin} {...line} />
            <HairFront look={look} />
            <Face mood={mood} talking={talking} level={mouth} frame={frame} seed={seed} />
          </g>
          <Arm x={42} angle={front} look={look}>
            {holding && !flying ? (
              <g transform={`rotate(${-front}) translate(6 -46) scale(${state.dir} 1)`}>
                <Prop name={holding} />
              </g>
            ) : null}
          </Arm>
        </g>
      </g>
    </g>
  );
};

/** Hand position while flying a kite, in the same units as the drawing. */
export const KITE_HAND = { x: 42 + 86, y: -198 - 60 };

const Leg: React.FC<{ x: number; angle: number; color: string }> = ({ x, angle, color }) => (
  <g transform={`translate(${x} -84) rotate(${angle})`}>
    <path d="M0 0 L0 68" stroke={INK} strokeWidth={36} strokeLinecap="butt" />
    <path d="M0 -4 L0 70" stroke={color} strokeWidth={26} strokeLinecap="butt" />
    <path d="M-17 84 L-17 68 Q-4 58 14 66 Q34 70 32 84 Z" fill="#fff" {...line} />
  </g>
);

const Arm: React.FC<{ x: number; angle: number; look: Look; children?: React.ReactNode }> = ({
  x, angle, look, children,
}) => (
  // Raised arms stretch a little so the hand clears the big cartoon head.
  <g transform={`translate(${x} -198) rotate(${angle}) scale(1 ${1 + 0.3 * Math.min(1, Math.max(0, (Math.abs(angle) - 80) / 45))})`}>
    <circle cx={0} cy={82} r={15} fill={look.skin} {...line} />
    <path d="M0 2 L0 66" stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <path d="M0 2 L0 66" stroke={look.skin} strokeWidth={24} strokeLinecap="round" />
    <path d="M0 2 L0 36" stroke={INK} strokeWidth={36} strokeLinecap="round" />
    <path d="M0 2 L0 34" stroke={look.shirt} strokeWidth={28} strokeLinecap="round" />
    {children ? <g transform="translate(0 86)">{children}</g> : null}
  </g>
);

const HairBack: React.FC<{ look: Look; sway: number }> = ({ look, sway }) => {
  const fill = look.haircolor;
  switch (look.hair) {
    case "ponytail":
      return (
        <g transform={`rotate(${sway} -62 -330)`}>
          <path d="M-58 -338 Q-150 -350 -140 -262 Q-136 -216 -108 -200 Q-112 -250 -66 -296 Z" fill={fill} {...line} />
          <circle cx={-72} cy={-326} r={13} fill={look.shirt} {...line} />
        </g>
      );
    case "bun":
      return <circle cx={-26} cy={-382} r={31} fill={fill} {...line} />;
    case "curly":
      return (
        <g fill={fill} {...line}>
          {[[-78, -312], [-66, -350], [-32, -376], [10, -382], [48, -364], [72, -334]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={28} />
          ))}
        </g>
      );
    default:
      return null;
  }
};

const HairFront: React.FC<{ look: Look }> = ({ look }) => {
  const fill = look.haircolor;
  if (look.hair === "curly")
    return (
      <g fill={fill}>
        <path d="M-82 -298 Q-84 -374 0 -376 Q78 -374 76 -322 Q50 -338 30 -334 Q-10 -350 -44 -330 Q-62 -322 -64 -298 Z" />
        {[[-66, -318, 20], [-40, -338, 20], [-10, -344, 19], [20, -344, 19], [50, -338, 18]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
    );
  if (look.hair === "short")
    return (
      <path d="M-84 -276 Q-98 -378 -4 -384 Q30 -398 44 -380 Q86 -366 80 -308 Q60 -316 48 -338 Q10 -318 -46 -326 Q-58 -306 -62 -276 Z" fill={fill} {...line} />
    );
  return (
    <path d="M-83 -280 Q-94 -374 0 -376 Q84 -374 80 -296 Q62 -310 48 -344 Q10 -306 -52 -312 Q-64 -300 -66 -280 Z" fill={fill} {...line} />
  );
};

const BROWS: Record<Mood, [string, string]> = {
  normal: ["M-22 -322 Q-8 -329 4 -323", "M38 -323 Q50 -329 62 -322"],
  happy: ["M-22 -325 Q-8 -336 4 -327", "M38 -327 Q50 -336 62 -325"],
  sad: ["M-24 -317 Q-10 -322 2 -331", "M40 -331 Q52 -322 64 -317"],
  surprised: ["M-22 -334 Q-8 -345 4 -336", "M38 -336 Q50 -345 62 -334"],
};

const Face: React.FC<{ mood: Mood; talking: boolean; level?: number; frame: number; seed: string }> = ({
  mood, talking, level, frame, seed,
}) => {
  const cycle = (frame + Math.floor(random(`${seed}-blink`) * 90)) % 96;
  const open = cycle < 5 ? [0.5, 0.08, 0.08, 0.4, 0.8][cycle] : 1;
  const big = mood === "surprised" ? 1.15 : 1;
  const mouth = talking ? 2.5 + (level ?? random(`${seed}-${Math.floor(frame / 3)}`)) * 15 : 0;
  return (
    <g>
      <ellipse cx={-22} cy={-262} rx={13} ry={8} fill="#ff6b6b" opacity={0.35} />
      <ellipse cx={63} cy={-262} rx={10} ry={8} fill="#ff6b6b" opacity={0.35} />
      {[-8, 48].map((x) => (
        <g key={x} transform={`translate(${x} -292) scale(${big} ${open * big})`}>
          <ellipse rx={15} ry={20} fill="#fff" stroke={INK} strokeWidth={3.5} />
          <ellipse cx={4} cy={1} rx={8.5} ry={12} fill={INK} />
          <circle cx={7} cy={-5} r={3.5} fill="#fff" />
        </g>
      ))}
      {BROWS[mood].map((d) => <path key={d} d={d} fill="none" {...line} />)}
      <path d="M21 -276 Q31 -270 23 -265" fill="none" {...line} strokeWidth={4} />
      {talking ? (
        <ellipse cx={20} cy={-245} rx={17 - mouth * 0.25} ry={mouth} fill="#8c2f45" {...line} strokeWidth={4} />
      ) : mood === "happy" ? (
        <path d="M-4 -254 Q20 -247 44 -254 Q40 -228 20 -228 Q0 -228 -4 -254 Z" fill="#8c2f45" {...line} strokeWidth={4} />
      ) : mood === "sad" ? (
        <path d="M4 -238 Q20 -252 36 -238" fill="none" {...line} />
      ) : mood === "surprised" ? (
        <ellipse cx={20} cy={-242} rx={9} ry={12} fill="#8c2f45" {...line} strokeWidth={4} />
      ) : (
        <path d="M2 -248 Q20 -237 38 -248" fill="none" {...line} />
      )}
    </g>
  );
};

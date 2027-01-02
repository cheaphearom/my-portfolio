import React from "react";
import { random } from "remotion";
import type { Place, Time } from "./story.ts";

const ink = { stroke: "#2a1f33", strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const SKY: Record<Time, [string, string]> = {
  day: ["#58bdf0", "#d8f4ff"],
  sunset: ["#6a4c9c", "#ffb37a"],
  night: ["#141a45", "#3f4f96"],
};

/** Everything behind the characters. 0,0 is the left end of the ground line. */
export const Background: React.FC<{
  place: Place; time: Time; frame: number; w: number; top: number; bottom: number; treeTilt: number;
}> = ({ place, time, frame, w, top, bottom, treeTilt }) => {
  const sky = (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY[time][0]} />
          <stop offset="1" stopColor={SKY[time][1]} />
        </linearGradient>
      </defs>
      <rect x={-50} y={top - 50} width={w + 100} height={-top + 60} fill="url(#sky)" />
      {time === "night"
        ? Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={random(`sx${i}`) * w} cy={top + random(`sy${i}`) * -top * 0.75}
              r={1.5 + random(`sr${i}`) * 3} fill="#fff"
              opacity={0.5 + 0.4 * Math.sin(frame * 0.08 + i)} />
          ))
        : null}
      <Sun time={time} x={w * 0.2} y={time === "sunset" ? -170 : top + 130} />
      {[0, 1, 2].map((i) => {
        const span = w + 400;
        const x = ((random(`c${i}`) * 0.3 + i / 3) * span + frame * (0.35 + i * 0.12)) % span;
        return <Cloud key={i} x={x - 200} y={top + 110 + i * 85} s={0.75 + random(`cs${i}`) * 0.5} dim={time !== "day"} />;
      })}
    </>
  );

  if (place === "room") return <Room w={w} top={top} bottom={bottom} time={time} sky={sky} />;

  if (place === "hill")
    return (
      <g>
        {sky}
        <path d={`M-50 0 L-50 -120 Q${w * 0.2} -250 ${w * 0.45} -110 Q${w * 0.75} -260 ${w + 50} -130 L${w + 50} 0 Z`} fill="#4f9c86" />
        <path d={`M-50 ${bottom + 50} L-50 10 Q${w / 2} -62 ${w + 50} 10 L${w + 50} ${bottom + 50} Z`} fill="#6cc04a" {...ink} />
        <Flowers w={w} bottom={bottom} />
      </g>
    );

  return (
    <g>
      {sky}
      <path d={`M-50 0 L-50 -90 Q${w * 0.25} -190 ${w * 0.5} -95 Q${w * 0.8} -210 ${w + 50} -100 L${w + 50} 0 Z`} fill="#7ccf7e" />
      {Array.from({ length: Math.ceil(w / 110) + 1 }, (_, i) => (
        <circle key={i} cx={i * 110} cy={-52} r={58 + random(`b${i}`) * 20} fill="#4fae62" />
      ))}
      <rect x={-50} y={-45} width={w + 100} height={bottom + 100} fill="#83cf5a" />
      <path d={`M-50 -14 Q${w / 2} -26 ${w + 50} -14 L${w + 50} 26 Q${w / 2} 16 -50 26 Z`} fill="#f0d9a0" />
      <Tree x={w * 0.78} tilt={treeTilt} />
      <Flowers w={w} bottom={bottom} />
    </g>
  );
};

const Sun: React.FC<{ time: Time; x: number; y: number }> = ({ time, x, y }) =>
  time === "night" ? (
    <g>
      <circle cx={x} cy={y} r={52} fill="#fdf6d0" />
      <circle cx={x - 14} cy={y - 10} r={9} fill="#e8dfae" />
      <circle cx={x + 18} cy={y + 14} r={12} fill="#e8dfae" />
    </g>
  ) : (
    <g fill={time === "day" ? "#ffd93b" : "#ffe29a"}>
      <circle cx={x} cy={y} r={105} opacity={0.25} />
      <circle cx={x} cy={y} r={66} />
    </g>
  );

const Cloud: React.FC<{ x: number; y: number; s: number; dim: boolean }> = ({ x, y, s, dim }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={dim ? 0.3 : 0.92}>
    <circle cx={-52} cy={6} r={32} /><circle cx={-12} cy={-14} r={44} /><circle cx={40} cy={0} r={36} />
    <rect x={-84} y={4} width={160} height={34} rx={17} />
  </g>
);

const Tree: React.FC<{ x: number; tilt: number }> = ({ x, tilt }) => (
  <g transform={`translate(${x} -18) rotate(${tilt})`}>
    <path d="M-34 0 Q-20 -150 -28 -330 L28 -330 Q18 -150 38 0 Q0 12 -34 0 Z" fill="#9a6238" {...ink} />
    <g fill="#3a9a53" {...ink}>
      <circle cx={-100} cy={-400} r={82} /><circle cx={100} cy={-400} r={82} />
      <circle cx={-58} cy={-500} r={86} /><circle cx={62} cy={-500} r={86} />
    </g>
    <circle cx={0} cy={-430} r={116} fill="#3a9a53" />
    <g fill="#58b768">
      <circle cx={-66} cy={-508} r={42} /><circle cx={50} cy={-520} r={34} /><circle cx={-106} cy={-414} r={30} />
    </g>
  </g>
);

const Flowers: React.FC<{ w: number; bottom: number }> = ({ w, bottom }) => (
  <g>
    {Array.from({ length: 22 }, (_, i) => {
      const x = random(`fx${i}`) * w;
      const y = 48 + random(`fy${i}`) * Math.max(60, bottom - 60);
      return i % 2 ? (
        <path key={i} d={`M${x} ${y} l-7 -18 M${x} ${y} l1 -22 M${x} ${y} l9 -17`} stroke="#4c9a38" strokeWidth={5} strokeLinecap="round" />
      ) : (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} r={6} cx={8 * Math.cos((a * Math.PI) / 180)} cy={8 * Math.sin((a * Math.PI) / 180)} fill={i % 4 ? "#ff8fab" : "#fff"} />
          ))}
          <circle r={5} fill="#ffc233" />
        </g>
      );
    })}
  </g>
);

const Room: React.FC<{ w: number; top: number; bottom: number; time: Time; sky: React.ReactNode }> = ({
  w, top, bottom, time, sky,
}) => {
  const wx = w * 0.5 - 150;
  return (
    <g>
      <defs><clipPath id="window"><rect x={wx} y={-600} width={300} height={230} rx={12} /></clipPath></defs>
      <rect x={-50} y={top - 50} width={w + 100} height={-top + 50} fill={time === "night" ? "#8d86c9" : "#ffe3b8"} />
      <g clipPath="url(#window)"><g transform="translate(0 -360)">{sky}</g></g>
      <rect x={wx} y={-600} width={300} height={230} rx={12} fill="none" stroke="#fff" strokeWidth={18} />
      <path d={`M${w * 0.5} -600 v230 M${wx} -485 h300`} stroke="#fff" strokeWidth={10} />
      <rect x={-50} y={-45} width={w + 100} height={bottom + 100} fill="#c98a55" />
      <rect x={-50} y={-62} width={w + 100} height={20} fill="#fff" />
      <ellipse cx={w / 2} cy={22} rx={w * 0.36} ry={42} fill="#ff8f7a" {...ink} />
      <g transform={`translate(${w * 0.9} -45)`} {...ink}>
        <path d="M0 0 V-250" strokeWidth={10} /><path d="M-62 -250 L-34 -330 H34 L62 -250 Z" fill="#ffd166" />
      </g>
    </g>
  );
};

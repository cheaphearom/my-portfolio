import React from "react";
import type { PropName } from "./story.ts";

const ink = { stroke: "#2a1f33", strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Centred on 0,0. */
export const Prop: React.FC<{ name: PropName; sway?: number }> = ({ name, sway = 0 }) =>
  name === "ball" ? (
    <g {...ink}>
      <circle r={34} fill="#fff" />
      <path d="M0 -34 Q-26 0 0 34 Q26 0 0 -34 Z" fill="#ff5d73" />
      <path d="M-34 0 Q-20 -14 -11 -12 M34 0 Q20 -14 11 -12" fill="none" />
    </g>
  ) : (
    <g {...ink}>
      <path d={`M0 62 q${18 + sway} 18 0 36 q${-18 + sway} 18 0 36`} fill="none" />
      <path d="M0 98 l-15 -9 v18 Z M0 98 l15 -9 v18 Z" fill="#ffc233" strokeWidth={4} />
      <path d="M0 -62 L46 -8 L0 62 L-46 -8 Z" fill="#22b8cf" />
      <path d="M0 -62 L46 -8 L0 -8 Z M0 62 L-46 -8 L0 -8 Z" fill="#ffe066" />
    </g>
  );

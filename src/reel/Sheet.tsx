import React from "react";
import { AbsoluteFill } from "remotion";
import { Cat, Pose } from "./Cat";
import { Defs, NEON_BG, Style, StyleCtx, WIRE_BG } from "./material";
export const Sheet: React.FC = () => {
  const items: [Style, string, Pose][] = [
    ["flat", "#2F5BF2", { look: [0.6, 0] }], ["paper", "#F6D8A8", { run: 0.9, look: [0.9, 0], tieA: 60, lean: 8, mouth: "open" }],
    ["clay", "#A6DDF5", { run: 2.2, look: [0.9, 0], tieA: 60, mouth: "open" }], ["neon", NEON_BG, { run: 0.9, look: [0.8, 0], tieA: 60 }],
    ["wire", WIRE_BG, { look: [0, 0], mouth: "smile" }], ["pixel", "#8EE6FF", { run: 0.9, look: [0.9, 0], tieA: 60, mouth: "open" }],
    ["flat", "#B9B9C3", { parts: { morph: 0, body: 0, ears: 0, fur: 0, glasses: 0, tie: 0, tail: 0 }, mouth: "flat" }],
    ["flat", "#FFCB1F", { sq: 0.35, dizzy: 0.1, mouth: "dizzy" }], ["flat", "#12B886", { mouth: "tongue", eye: 1.25, pupil: 0.5, armL: [-150, -330], armR: [150, -330] }],
  ];
  return <AbsoluteFill><Defs seed={3} />{items.map(([st, bg, p], i) => (
    <div key={i} style={{ position: "absolute", left: (i % 3) * 360, top: Math.floor(i / 3) * 640, width: 360, height: 640, background: bg, filter: st === "pixel" ? "url(#pixel)" : undefined }}>
      <svg width="360" height="640" viewBox="0 0 360 640"><StyleCtx.Provider value={{ st }}><g filter={st === "neon" ? "url(#glow)" : undefined}><Cat x={185} y={560} k={0.8} {...p} /></g></StyleCtx.Provider></svg>
    </div>))}</AbsoluteFill>;
};

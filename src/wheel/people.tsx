import React from "react";
import { FigureProps, INK, Pose, Style, gait } from "../reel/Characters";
import { clamp, easeIn, easeOut, inv, lerp, rand, wobble } from "../reel/math";
import { CAMP_X, G, T, groundY, waveFront, waveOn } from "./Lisbon";

export type Actor = FigureProps & { key: string };

const S = 0.58;

export const Bread: React.FC = () => <ellipse cx={0} cy={-10} rx={40} ry={22} fill="#e0a050" stroke={INK} strokeWidth={5} />;
const Flask: React.FC<{ tilt: number }> = ({ tilt }) => (
  <g transform={`rotate(${tilt})`}>
    <rect x={-16} y={-70} width={32} height={60} rx={12} fill="#8a6a4a" stroke={INK} strokeWidth={5} />
    <rect x={-8} y={-86} width={16} height={18} fill="#5a4a3a" stroke={INK} strokeWidth={4} />
  </g>
);
const Sack: React.FC = () => (
  <path d="M-40 -10 Q -50 60 0 66 Q 50 60 40 -10 Q 20 -30 0 -20 Q -20 -30 -40 -10 Z" fill="#a8885a" stroke={INK} strokeWidth={5} />
);

const walker = (key: string, style: Style, x: number, facing: 1 | -1, t: number, run = 0, extra: Pose = {}): Actor => ({
  key,
  x,
  y: groundY(x),
  s: S,
  facing,
  style,
  t,
  pose: { ...gait(x / (run ? 46 : 34), 1, run), mouth: run ? "o" : "smile", ...extra },
});

const panicArms: Pose = { armF: [150, 30], armB: [140, 40], mouth: "o", brows: "worried" };

/* ------------------------------------------------------------------ hero */
export const heroAt = (t: number): Actor | null => {
  const base = { key: "hero", s: S, style: "cap" as Style, t };
  // fall in from the portal
  if (t < 8.7) return null;
  if (t < 9.3) {
    const k = inv(8.7, 9.3, t);
    return { ...base, x: 1600, y: lerp(-300, G, easeIn(k)), rot: lerp(-300, 0, easeOut(k)), facing: 1, pose: { armF: [170, 10], armB: [-170, 10], legF: [30, 40], legB: [-20, 50], mouth: "o", brows: "up" } };
  }
  if (t < 11.3) {
    const sq = 1 - 0.3 * wobble(t, 9.3, 3, 7);
    const lookLeft = t > 10.0 && t < 10.7;
    return { ...base, x: 1600, y: G, facing: lookLeft ? -1 : 1, pose: { squash: sq, mouth: t < 9.8 ? "o" : "smile", brows: t < 9.8 ? "up" : "normal", look: 0.6 } };
  }
  if (t < 22.2) {
    const q = t < T.quakeEnd ? 1 : 0;
    const sway = Math.sin(t * 7) * 10 * q;
    return {
      ...base,
      x: 1600 + Math.sin(t * 3) * 14 * q,
      y: G,
      facing: t < 17 ? (Math.sin(t * 1.7) > 0 ? 1 : -1) : 1,
      pose: q ? { ...panicArms, lean: sway, legF: [14, 10], legB: [-14, 10] } : { mouth: "worried", brows: "worried", armF: [10, 40], armB: [-10, 40] },
    };
  }
  if (t < 23.1) {
    const x = lerp(1600, 1020, inv(22.2, 23.1, t));
    return { ...base, x, y: groundY(x), facing: -1, pose: { ...gait(x / 46, 1, 1), mouth: "o", brows: "worried" } };
  }
  if (t < 26) {
    const breathe = Math.sin(t * 8) * 4;
    return { ...base, x: 470, y: groundY(470), facing: 1, pose: { mouth: "o", brows: "worried", lean: 6, bob: breathe, armF: [20, 60], armB: [-10, 60] } };
  }
  if (t < 38.8) {
    const x = lerp(470, 760, easeOut(inv(26, 27.3, t)));
    const walking = t < 27.3;
    const cough = (t > 30.2 && t < 30.8) || (t > 31.4 && t < 32.0);
    const pose: Pose = walking
      ? { ...gait(x / 34), mouth: "worried", brows: "worried" }
      : cough
        ? { lean: 18, mouth: "o", blink: 1, brows: "worried", armF: [70, 100], armB: [-10, 40] }
        : { mouth: "worried", brows: "worried", look: 0.9, lookY: -0.4 };
    return { ...base, x, y: groundY(x), facing: 1, pose };
  }
  if (t < 46) {
    const x = lerp(-150, -560, inv(38.8, 42.0, t));
    return { ...base, x, y: G, facing: -1, pose: { ...gait(x / 34, t < 42 ? 1 : 0), cloth: t < 42, brows: "worried", mouth: "flat" } };
  }
  if (t < 54.5) {
    const shiver = Math.sin(t * 40) * 2;
    const shake = t > 46.3 && t < 47.8;
    return {
      ...base,
      x: -560 + shiver,
      y: G,
      facing: 1,
      handItem: shake ? <Flask tilt={160 + Math.sin(t * 18) * 20} /> : undefined,
      pose: shake
        ? { armF: [120, 20], armB: [30, 120], mouth: "worried", brows: "worried", look: 0.4, lookY: -0.8 }
        : { armF: [40, 125], armB: [30, 125], mouth: "worried", brows: "worried", lean: 4 },
    };
  }
  if (t < 58) {
    const drinking = t > 55.4 && t < 57.0;
    const p = inv(54.8, 55.4, t) * (1 - inv(57.0, 57.4, t));
    return {
      ...base,
      x: -600,
      y: G,
      facing: -1,
      pose: { lean: 30 * p, mouth: drinking ? "o" : t > 57 ? "grin" : "smile", blink: drinking ? 1 : 0, armF: [40 * p, 60], armB: [-20, 30], brows: t > 57 ? "up" : "normal" },
    };
  }
  if (t < 70.8) return { ...base, x: -2330, y: G, facing: 1, pose: {} };
  if (t < 74) {
    const x = lerp(-2560, -2330, easeOut(inv(70.8, 71.7, t)));
    const got = t > 72.0;
    return {
      ...base,
      x,
      y: G,
      facing: 1,
      handItem: got ? <Bread /> : undefined,
      pose: t < 71.7 ? { ...gait(x / 34), mouth: "smile" } : { armF: got ? [70, 20] : [60, 10], mouth: got ? "grin" : "smile", brows: got ? "up" : "normal" },
    };
  }
  const cheer = t < 76.4;
  const w = Math.sin(t * 10) * 14;
  return {
    ...base,
    x: -2330,
    y: G,
    facing: 1,
    handItem: <Bread />,
    pose: cheer ? { armF: [160 + w, 10], armB: [150 - w, 10], mouth: "grin", brows: "up", bob: -Math.abs(Math.sin(t * 6)) * 14 } : { armF: [60, 20], mouth: "smile" },
  };
};

/* ------------------------------------------------------------------ townsfolk */
export const crowdAt = (t: number): Actor[] => {
  const out: Actor[] = [];
  // quake: people flee in every direction
  if (t > 11.4 && t < 22.2) {
    const runs: [string, Style, number, number, number][] = [
      ["n1", "tricorn", 2150, 11.5, -270],
      ["n2", "bonnet", 1020, 11.9, 240],
      ["n4", "bonnet", 2350, 13.1, -300],
      ["n5", "tricorn", 1250, 14.4, 230],
      ["n6", "bonnet", 2400, 15.6, -260],
    ];
    for (const [key, style, x0, t0, v] of runs) {
      if (t < t0) continue;
      const x = x0 + (t - t0) * v;
      if (x < 900 || x > 2500) continue;
      out.push(walker(key, style, x, v > 0 ? 1 : -1, t, 1, panicArms));
    }
    if (t > 12.0 && t < 22.2)
      out.push({ key: "n3", x: 1455, y: G, s: S * 0.95, facing: 1, style: "tricorn", t, pose: { armF: [165, 90], armB: [160, 95], legF: [40, 80], legB: [-30, 80], squash: 0.85, mouth: "o", brows: "worried" } });
  }
  // the crowd on the square watches the sea run away… then runs
  if (t > 23.0 && t < 25.4) {
    for (let i = 0; i < 7; i++) {
      const x0 = 2110 + i * 46;
      const style: Style = i % 2 ? "bonnet" : "tricorn";
      const vx = 420 + rand(i) * 260;
      const fleeing = t > T.wave + 0.1 + rand(i + 3) * 0.2;
      const x = fleeing ? x0 - (t - T.wave - 0.1) * vx : x0 + Math.sin(t * 2 + i) * 4;
      if (waveOn(t) && waveFront(t) < x - 40) continue;
      out.push(
        fleeing
          ? walker(`sq${i}`, style, x, -1, t, 1, panicArms)
          : { key: `sq${i}`, x, y: G, s: S * (0.9 + 0.1 * (i % 3)), facing: 1, style, t, pose: { armF: i % 3 === 0 ? [110, 0] : [10, 30], mouth: "o", brows: "up", look: 1 } },
      );
    }
  }
  // afternoon: a woman leaves the burning town up the hill
  if (t > 27 && t < 38.2) {
    const x = 1080 - (t - 27) * 34;
    out.push(walker("w1", "bonnet", x, -1, t, 0, { mouth: "worried", brows: "worried", look: -0.6 }));
  }
  // dawn: looters
  if (t > 62.0 && t < 66) {
    for (let i = 0; i < 2; i++) {
      const x = 2350 - (t - 62.0 - i * 0.35) * 440;
      if (x > 2400 || x < 1200) continue;
      out.push({ ...walker(`l${i}`, "hood", x, -1, t, 1, { mouth: "grin", brows: "angry" }), handItem: <Sack /> });
    }
  }
  // camp
  if (t > 70.2) {
    const give = t > 71.8 && t < 72.4;
    const cheer = t > 74.2 && t < 76.6;
    const w = Math.sin(t * 9) * 12;
    out.push({ key: "soldier", x: CAMP_X, y: G, s: S, facing: -1, style: "tricorn", t, handItem: give || t < 71.8 ? <Bread /> : undefined, pose: { armF: give ? [80, 0] : [30, 40], mouth: "smile" } });
    out.push({ key: "c1", x: -2580, y: G, s: S * 0.95, facing: 1, style: "bonnet", t, handItem: <Bread />, pose: cheer ? { armF: [150 + w, 10], armB: [140 - w, 10], mouth: "grin" } : { armF: [60, 30], mouth: "smile" } });
    out.push({ key: "c2", x: -2790, y: G, s: S, facing: 1, style: "tricorn", t, pose: cheer ? { armF: [150 - w, 10], armB: [150 + w, 10], mouth: "grin" } : { armF: [100 + w * 0.6, 20], mouth: "smile" } });
  }
  return out;
};

export const clampX = (x: number) => clamp(x, -4000, 6000);

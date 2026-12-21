import React from "react";
import { Figure, FigureProps, INK, Pose, gait, shamble } from "./Characters";
import { flashAt } from "./Horror";
import { camX } from "./camera";
import {
  GROUND as G,
  N_RULES,
  clamp,
  easeInOut,
  easeOut,
  easeOutBack,
  inv,
  lerp,
  rand,
  sceneAt,
  sceneDur,
  sceneStart,
  spring,
  stationX,
  wobble,
} from "./math";
import {
  Arrow,
  Bottle,
  Bubble,
  Burger,
  Burst,
  CanFood,
  Car,
  FirstAid,
  Flashlight,
  House,
  Ladder,
  OpenPack,
  Room,
  Scale,
  SignPost,
  SodaCan,
  ZombieHand,
} from "./Props";
import { night } from "./tod";

export type Actor = FigureProps & { key: string; depth: number };

export type StationOut = {
  back: React.ReactNode[];
  actors: Actor[];
  front: React.ReactNode[];
  emissive: React.ReactNode[];
};

const SIDE = 1492; // sidewalk depth (background actors)
const GROUND_Y = G;
const walkPose = (x: number, amp = 1, stride = 230): Pose => gait((x / stride) * Math.PI * 2, amp);
const arc = (k: number, x0: number, y0: number, x1: number, y1: number, h: number): [number, number] => [
  lerp(x0, x1, k),
  lerp(y0, y1, k) - Math.sin(k * Math.PI) * h,
];
const blinkAt = (t: number, seed: number) => {
  const p = (t + rand(seed) * 3) % 3.2;
  return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0;
};

/* ------------------------------------------------------------------ */
/* Survivors: hero + two friends (persist across scenes, run in whips) */
/* ------------------------------------------------------------------ */

type Body = Omit<FigureProps, "t"> & { present?: boolean };

const heroLocal = (i: number, L: number, t: number): Body => {
  const X = stationX(i);
  const blink = blinkAt(t, 1);
  const pack = i > 2 || (i === 2 && L >= 3.4);
  const base = { style: "cap" as const, s: 1, facing: 1 as const };
  switch (i) {
    case 0: {
      if (L < 5.5) return { ...base, x: X - 1200, y: G, present: false };
      if (L < 6.6) {
        const k = easeOut(inv(5.5, 6.6, L));
        const x = lerp(X - 900, X + 40, k);
        return { ...base, x, y: G, pose: { ...gait(L * 15, 1 - k * 0.6, 1 - k), mouth: "o", brows: "worried", blink } };
      }
      if (L < 7.4) {
        const sk = wobble(L, 6.6, 3, 6);
        return {
          ...base,
          x: X + 40,
          y: G,
          facing: L < 6.75 ? 1 : -1,
          pose: { lean: -10 * sk, mouth: "o", brows: "up", look: 1, armF: [40, 60], armB: [-30, 40], blink: 0 },
        };
      }
      return { ...base, x: X + 40 + (L - 7.4) * 300, y: G, pose: { ...gait(L * 16, 1, 1), mouth: "o", brows: "worried" } };
    }
    case 1: {
      if (L < 1.65) {
        const x = lerp(X - 330, X - 110, easeInOut(inv(0.25, 1.65, L)) * 0.15 + inv(0.25, 1.65, L) * 0.85);
        return { ...base, x, y: G, pose: { ...walkPose(x), blink, look: 0.8 } };
      }
      if (L < 2.0) {
        const k = Math.sin(inv(1.65, 2.0, L) * Math.PI);
        return { ...base, x: X - 110, y: G, pose: { legF: [75 * k, 10], legB: [-8 * k, 0], armB: [40 * k, 20], armF: [-30 * k, 20], lean: -8 * k, mouth: "smile" } };
      }
      if (L < 2.9) {
        const hop = L > 2.3 ? Math.sin(clamp((L - 2.3) / 0.3) * Math.PI) * 40 : 0;
        return { ...base, x: X - 110, y: G - hop, pose: { mouth: L > 2.3 ? "o" : "flat", brows: L > 2.3 ? "up" : "normal", look: 1, armF: L > 2.3 ? [50, 70] : [6, 10], armB: L > 2.3 ? [-40, 60] : [-6, 10], blink } };
      }
      const tip = inv(4.0, 5.6, L);
      const x = lerp(X - 110, X + 80, tip);
      const g = tip > 0 && tip < 1 ? walkPose(x, 0.5, 150) : {};
      return {
        ...base,
        x,
        y: G,
        pose: { ...g, armF: [30, 132], mouth: "shh", brows: "worried", look: Math.sin(L * 2.4) > 0 ? 1 : -1, blink, lean: 4 },
      };
    }
    case 2: {
      // items fly in from alternating sides
      const flying = [0, 1, 2, 3].map((k) => 0.7 + 0.5 * k);
      let look = 0.6;
      flying.forEach((s0, k) => {
        if (L > s0 && L < s0 + 0.55) look = k % 2 === 0 ? -1 : 1;
      });
      if (L < 2.9) return { ...base, x: X - 170, y: G, pose: { look, mouth: L > 0.7 ? "o" : "smile", brows: "up", blink, lookY: -0.6 } };
      if (L < 3.6) {
        const k = inv(2.9, 3.25, L);
        const x = lerp(X - 170, X - 10, easeInOut(k));
        const bend = Math.sin(inv(3.1, 3.6, L) * Math.PI);
        return { ...base, x, y: G, pose: { ...(k < 1 ? walkPose(x) : {}), lean: 28 * bend, armF: [40 + 40 * bend, 20], pack: L >= 3.4, mouth: "smile", blink } };
      }
      const thumbs = spring(L, 4.4, 2.5, 0.4) * (1 - inv(4.95, 5.1, L));
      const glance = L > 5.0;
      return {
        ...base,
        x: X - 10,
        y: G,
        facing: glance ? -1 : 1,
        pose: {
          pack: true,
          armF: [lerp(6, 75, thumbs), lerp(10, 95, thumbs)],
          mouth: glance ? "o" : L > 4.4 ? "grin" : "smile",
          brows: glance ? "worried" : "up",
          look: glance ? 1 : 0.6,
          blink: glance ? 0 : blink,
          squash: 1 + 0.04 * wobble(L, 3.45, 3, 5),
        },
      };
    }
    case 3: {
      const drink = inv(3.8, 4.2, L) * (1 - inv(5.0, 5.3, L));
      return {
        ...base,
        x: X - 300,
        y: G,
        pose: {
          pack,
          look: 1,
          mouth: L > 2.0 && L < 3.8 ? "o" : "smile",
          brows: L > 2.0 ? "up" : "normal",
          armF: [lerp(20, 30, drink), lerp(40, 150, drink)],
          headTilt: -14 * drink,
          blink: drink > 0.5 ? 1 : blink,
        },
        handItem: (
          <g transform="translate(0 6) rotate(180)">
            <Bottle s={0.45} />
          </g>
        ),
      };
    }
    case 4: {
      const hold = inv(0.6, 1.0, L) * (1 - inv(5.0, 5.4, L));
      const walk = inv(5.3, 5.65, L);
      const x = lerp(X - 80, X + 20, walk);
      return {
        ...base,
        x,
        y: G,
        pose: {
          ...(walk > 0 ? walkPose(x) : {}),
          pack,
          armF: [lerp(6, 62, hold), lerp(10, 70, hold)],
          armB: [lerp(-6, 50, hold), lerp(10, 80, hold)],
          look: 1,
          lookY: hold * 0.8,
          mouth: L > 2.2 && L < 2.6 ? "o" : "smile",
          blink,
        },
        handItem: hold > 0.05 && hold < 0.95 ? <rect x={-30} y={-6} width={60} height={46} rx={4} fill="#f1e2b8" stroke={INK} strokeWidth={4} /> : null,
      };
    }
    case 5: {
      const shiver = L < 1.6 ? Math.sin(L * 60) * 2 : 0;
      const cheer = spring(L, 2.9, 2.2, 0.35);
      const alone = L < 1.6;
      return {
        ...base,
        x: X - 40 + shiver,
        y: G,
        pose: {
          pack,
          look: alone ? 1 : -0.6,
          mouth: alone ? "worried" : L > 2.9 ? "grin" : "smile",
          brows: alone ? "worried" : "up",
          armF: [lerp(6, 165, cheer), 10],
          blink,
          squash: alone ? 0.97 : 1,
        },
      };
    }
    case 6: {
      const x = lerp(X - 260, X + 470, inv(0.25, 5.65, L));
      const back6 = L > 4.3 && L < 5.1;
      return { ...base, x, y: G, pose: { ...walkPose(x, 1, 210), pack, look: back6 ? -1 : 0.6, lookY: back6 ? 0 : -0.4, mouth: back6 ? "o" : "smile", brows: back6 ? "worried" : "normal", blink } };
    }
    case 7: {
      if (L < 0.6) {
        const x = lerp(X - 230, X - 40, inv(0.25, 0.6, L));
        return { ...base, x, y: G, pose: { ...walkPose(x), pack } };
      }
      if (L < 2.3) {
        const steps = [0.9, 1.3, 1.7, 2.1];
        let k = 0;
        steps.forEach((s0) => (k += easeInOut(inv(s0 - 0.3, s0, L))));
        const y = lerp(G, 1198, k / 4);
        const x = lerp(X - 40, X + 10, k / 4);
        const alt = Math.floor(L / 0.4) % 2 === 0;
        return {
          ...base,
          x,
          y,
          s: lerp(1, 0.88, k / 4),
          pose: { pack, armF: [alt ? 165 : 140, 20], armB: [alt ? 140 : 165, 20], legF: [alt ? 50 : 10, alt ? 80 : 20], legB: [alt ? 10 : 50, alt ? 20 : 80], look: 0.4, lookY: -1, mouth: "flat", brows: "worried", blink },
        };
      }
      if (L < 2.6) {
        const [x, y] = arc(inv(2.3, 2.6, L), X + 10, 1198, X + 110, 1196, 50);
        return { ...base, x, y, s: 0.88, pose: { pack, ...gait(L * 14, 1, 1) } };
      }
      const pull = Math.sin(inv(2.8, 3.4, L) * Math.PI);
      const wave = L > 3.8 ? Math.sin(L * 12) * 22 : 0;
      return {
        ...base,
        x: X + 110,
        y: 1196,
        s: 0.88,
        facing: L > 3.6 ? -1 : 1,
        pose: {
          pack,
          lean: -14 * pull,
          armF: L > 3.8 ? [150 + wave, 30] : [lerp(6, 60, pull), lerp(10, 40, pull)],
          armB: [lerp(-6, 50, pull), 30],
          mouth: L > 3.8 ? "grin" : "flat",
          brows: L > 3.8 ? "up" : "normal",
          lookY: L > 3.6 ? 0.8 : 0,
          look: 1,
          blink,
        },
      };
    }
    case 8: {
      const crouch = 0.74;
      const off = L >= 1.5;
      return {
        ...base,
        x: X - 60,
        y: G,
        pose: {
          pack,
          squash: crouch,
          lean: 14,
          armF: [80, 0],
          legF: [60, 100],
          legB: [20, 110],
          look: L > 2.0 ? -1 + 2 * clamp(1 - (L - 2.0) / 3.5) : 1,
          mouth: off ? "flat" : "smile",
          brows: "worried",
          blink: off ? 0 : blink,
          eyesGlow: off ? 1 : 0,
        },
        handItem: (
          <g transform="translate(0 10) rotate(-90)">
            <Flashlight s={0.7} on={off ? 0 : 1} />
          </g>
        ),
      };
    }
    case 9: {
      if (L < 3.6) {
        return { ...base, x: X + 20, y: G, pose: { pack, look: L < 2.9 ? -1 : 1, mouth: L > 1.5 ? "o" : "flat", brows: "worried", blink } };
      }
      if (L < 4.2) {
        const k = inv(3.6, 4.2, L);
        const [x, y] = arc(k, X + 20, G, X + 520, G, 380);
        return { ...base, x, y, rot: 70 * Math.sin(k * Math.PI), s: lerp(1, 0.85, Math.sin(k * Math.PI)), pose: { pack, armF: [160, 0], armB: [150, 0], mouth: "grin" } };
      }
      const x = X + 520 + (L - 4.2) * 160;
      return { ...base, x, y: G, pose: { ...gait(L * 14, 1, 0.8), pack, mouth: "grin" } };
    }
    case 10: {
      const x = lerp(X - 160, X - 40, easeOut(inv(0.25, 1.5, L)));
      const fist = spring(L, 2.8, 2.2, 0.35);
      return {
        ...base,
        x,
        y: G,
        pose: {
          ...(L < 1.5 ? walkPose(x, 1 - inv(1.0, 1.5, L)) : {}),
          pack,
          armF: [lerp(6, 168, fist), 8],
          look: 0.8,
          lookY: -0.8,
          mouth: L > 2.8 ? "grin" : "smile",
          brows: "up",
          blink,
        },
      };
    }
    default: {
      const wave = L > 1.0 ? Math.sin(L * 10) * 24 : 0;
      return {
        ...base,
        x: X - 60,
        y: G,
        pose: { pack, armF: [L > 1.0 ? 150 + wave : 6, 30], mouth: "grin", brows: "up", look: L > 6.4 ? 1 : 0.2, blink },
      };
    }
  }
};

type FriendId = 1 | 2;
const friendLocal = (id: FriendId, i: number, L: number, t: number): Body => {
  const X = stationX(i);
  const style = id === 1 ? ("ponytail" as const) : ("beanie" as const);
  const s = id === 1 ? 0.96 : 1.08;
  const blink = blinkAt(t, id * 7);
  const base = { style, s, facing: 1 as const };
  const off = id === 1 ? 0 : 1;
  switch (i) {
    case 5: {
      const land = id === 1 ? 1.5 : 2.0;
      const tx = id === 1 ? X - 230 : X - 400;
      if (L < land - 0.35) return { ...base, x: X - 1300, y: G, present: false };
      if (L < land) {
        const [x, y] = arc(inv(land - 0.35, land, L), X - 760 - off * 100, G, tx, G, 260);
        return { ...base, x, y, pose: { armF: [150, 20], armB: [130, 20], legF: [40, 60], legB: [-20, 40], mouth: "grin" } };
      }
      const cheer = spring(L, 3.0 + off * 0.2, 2.2, 0.35);
      return {
        ...base,
        x: tx,
        y: G,
        pose: { squash: 1 + 0.12 * wobble(L, land, 3, 6), armF: [lerp(20, 160, cheer), 10], armB: [lerp(-10, 120, cheer), 20], mouth: "grin", brows: "up", look: 0.8, blink },
      };
    }
    case 6: {
      const x = lerp(X - 450 - off * 170, X + 280 - off * 170, inv(0.25, 5.65, L));
      const back6 = L > 4.4 + off * 0.1 && L < 5.1;
      return { ...base, x, y: G, pose: { ...walkPose(x + off * 70, 1, 210), look: back6 ? -1 : 0.6, lookY: back6 ? 0 : -0.3, mouth: back6 ? "o" : "smile", brows: back6 ? "worried" : "normal", blink } };
    }
    case 7: {
      const x = X + 260 + off * 140;
      const hurry = L < 2.5 ? Math.sin(L * 11 + off) * 25 : 0;
      const cheer = spring(L, 3.3 + off * 0.15, 2.2, 0.35);
      return {
        ...base,
        x,
        y: 1196,
        s: s * 0.84,
        facing: -1,
        pose: { armF: L < 2.5 ? [130 + hurry, 40] : [lerp(20, 160, cheer), 10], mouth: L < 2.5 ? "o" : "grin", brows: "up", look: 1, lookY: L < 2.5 ? 0.8 : 0, blink },
      };
    }
    case 8: {
      const off2 = L >= 1.5;
      return {
        ...base,
        x: X - 230 - off * 160,
        y: G,
        pose: { squash: 0.74, lean: 14, legF: [60, 100], legB: [20, 110], armF: [40, 30], look: L > 2.0 ? -1 + 2 * clamp(1 - (L - 2.2) / 3.5) : 1, mouth: "flat", brows: "worried", blink: off2 ? 0 : blink, eyesGlow: off2 ? 1 : 0 },
      };
    }
    case 9: {
      const start = 3.9 + off * 0.3;
      const x0 = X - 130 + off * 280;
      if (L < start) return { ...base, x: x0, y: G, facing: off ? -1 : 1, pose: { look: -1, mouth: "o", brows: "worried", blink } };
      if (L < start + 0.6) {
        const k = inv(start, start + 0.6, L);
        const [x, y] = arc(k, x0, G, X + 520 - 150 - off * 150, G, 380);
        return { ...base, x, y, rot: 70 * Math.sin(k * Math.PI), s: s * lerp(1, 0.85, Math.sin(k * Math.PI)), pose: { armF: [160, 0], armB: [150, 0], mouth: "grin" } };
      }
      const x = X + 370 - off * 150 + (L - start - 0.6) * 160;
      return { ...base, x, y: G, pose: { ...gait(L * 14 + off, 1, 0.8), mouth: "grin" } };
    }
    case 10: {
      const x = lerp(X - 330 - off * 160, X - 210 - off * 160, easeOut(inv(0.25, 1.5, L)));
      const cheer = spring(L, 3.2 + off * 0.2, 2.2, 0.35);
      return {
        ...base,
        x,
        y: G,
        pose: { ...(L < 1.5 ? walkPose(x + off * 50, 1 - inv(1.0, 1.5, L)) : {}), armF: [lerp(6, 160, cheer), 10], armB: [lerp(-6, 140, cheer), 10], mouth: L > 3.2 ? "grin" : "smile", brows: "up", look: 0.8, lookY: -0.8, blink },
      };
    }
    default: {
      const wave = L > 1.3 ? Math.sin(L * 10 + off * 2) * 24 : 0;
      return {
        ...base,
        x: id === 1 ? X + 150 : X - 280,
        facing: id === 1 ? -1 : 1,
        y: G,
        pose: { armF: [L > 1.3 ? 150 + wave : 6, 30], mouth: "grin", brows: "up", look: 0.2, blink },
      };
    }
  }
};

/** Resolve a survivor at global time, including the running whip between stations. */
const survivor = (t: number, local: (i: number, L: number, t: number) => Body, firstScene: number): Body & { present: boolean } => {
  const i = sceneAt(t);
  const L = t - sceneStart(i);
  const d = sceneDur(i);
  let from = -1;
  let to = -1;
  if (i <= N_RULES && L > d - 0.35) {
    from = i;
    to = i + 1;
  } else if (i > 0 && L < 0.25) {
    from = i - 1;
    to = i;
  }
  if (from >= 0 && to >= firstScene) {
    const tA = sceneStart(from) + sceneDur(from) - 0.35;
    const tB = sceneStart(to) + 0.25;
    if (from < firstScene) {
      return { ...local(to, 0.25, t), present: false } as Body & { present: boolean };
    }
    const a = local(from, sceneDur(from) - 0.35, tA);
    const b = local(to, 0.25, tB);
    const k = clamp((camX(t) - camX(tA)) / (camX(tB) - camX(tA)));
    return {
      ...b,
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, easeInOut(k)),
      s: lerp(a.s ?? 1, b.s ?? 1, k),
      facing: 1,
      rot: 0,
      present: true,
      handItem: null,
      pose: { ...gait(t * 16, 1, 1), pack: b.pose?.pack || a.pose?.pack, mouth: "o", brows: "worried" },
    };
  }
  if (i < firstScene) return { ...local(firstScene, 0, t), present: false } as Body & { present: boolean };
  const r = local(i, L, t);
  return { ...r, present: r.present !== false };
};

export const heroAt = (t: number) => survivor(t, heroLocal, 0);
export const friendAt = (id: FriendId, t: number) => survivor(t, (i, L, tt) => friendLocal(id, i, L, tt), 5);

/* ------------------------------------------------------------------ */
/* Station content per scene (props + zombies)                         */
/* ------------------------------------------------------------------ */

const zombie = (key: string, x: number, y: number, s: number, facing: 1 | -1, pose: Pose, style: "zombieA" | "zombieB" | "zombieC", t: number): Actor => ({
  key,
  x,
  y,
  s,
  facing,
  style,
  pose: { ...pose, eyesGlow: Math.max(pose.eyesGlow ?? 0, night(t) * 0.95) },
  t,
  depth: y,
});

const Tag: React.FC<{ text: string; color: string; s: number }> = ({ text, color, s }) => (
  <g transform={`scale(${s})`}>
    <rect x={-text.length * 17 - 24} y={-40} width={text.length * 34 + 48} height={80} rx={18} fill={color} stroke={INK} strokeWidth={7} />
    <text x={0} y={17} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={48} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
      {text}
    </text>
  </g>
);

const Rings: React.FC<{ x: number; y: number; L: number; t0: number; color: string }> = ({ x, y, L, t0, color }) => (
  <g>
    {[0, 0.16, 0.32].map((d, k) => {
      const p = clamp((L - t0 - d) / 1.1);
      if (p <= 0 || p >= 1) return null;
      return <ellipse key={k} cx={x} cy={y} rx={40 + p * 420} ry={(40 + p * 420) * 0.55} fill="none" stroke={color} strokeWidth={14 * (1 - p) + 2} opacity={1 - p} />;
    })}
  </g>
);

export const station = (i: number, t: number): StationOut => {
  const X = stationX(i);
  const L = t - sceneStart(i);
  const out: StationOut = { back: [], actors: [], front: [], emissive: [] };
  switch (i) {
    case 0: {
      // zombies far on the sidewalk
      const zx1 = X + 420 - L * 25;
      out.actors.push(zombie("z0a", zx1, SIDE, 0.78, -1, shamble((zx1 / 200) * Math.PI * 2), "zombieA", t));
      const zx2 = X - 560 + L * 22;
      out.actors.push(zombie("z0b", zx2, SIDE, 0.74, 1, shamble((zx2 / 200) * Math.PI * 2 + 1), "zombieB", t));
      // ground crack + hand
      const hx = X - 250;
      const hy = 1745;
      const up = easeOutBack(clamp((L - 4.0) / 0.45), 1.4);
      if (L > 3.95) {
        out.front.push(
          <g key="crack" opacity={clamp((L - 3.95) * 8)}>
            <ellipse cx={hx} cy={hy} rx={130} ry={30} fill="#1d1a26" />
            <path d={`M${hx - 130} ${hy} l-60 -12 l-30 20 M${hx + 130} ${hy} l50 14 l40 -10 M${hx - 40} ${hy + 26} l-20 50`} stroke={INK} strokeWidth={6} fill="none" />
          </g>,
        );
        out.front.push(
          <g key="hand">
            <clipPath id="handclip">
              <rect x={hx - 300} y={hy - 900} width={600} height={900} />
            </clipPath>
            <g clipPath="url(#handclip)">
              <g transform={`translate(${hx} ${hy + 260 - up * 300}) rotate(${-6 + Math.sin(L * 3) * 4})`}>
                <ZombieHand grab={clamp((L - 4.6) * 3) * (0.5 + 0.5 * Math.sin(L * 5))} />
              </g>
            </g>
          </g>,
        );
        // flying chunks
        for (let k = 0; k < 7; k++) {
          const p = clamp((L - 4.0) / 0.8);
          if (p > 0 && p < 1) {
            const ang = -Math.PI / 2 + (k - 3) * 0.4;
            out.front.push(
              <rect
                key={`ch${k}`}
                x={hx + Math.cos(ang) * p * 320 - 12}
                y={hy + Math.sin(ang) * p * 380 + p * p * 420 - 12}
                width={24}
                height={20}
                fill="#6a6b75"
                stroke={INK}
                strokeWidth={4}
                transform={`rotate(${p * 400 * (k % 2 ? 1 : -1)} ${hx + Math.cos(ang) * p * 320} ${hy + Math.sin(ang) * p * 380 + p * p * 420})`}
              />,
            );
          }
        }
      }
      break;
    }
    case 1: {
      // can
      let cx = X - 50;
      let cy = G + 4;
      let cr = 0;
      if (L >= 1.8 && L < 2.3) {
        const k = inv(1.8, 2.3, L);
        [cx, cy] = arc(k, X - 50, G + 4, X + 170, G + 4, 260);
        cr = k * 720;
      } else if (L >= 2.3) {
        const k = inv(2.3, 2.65, L);
        [cx, cy] = arc(k, X + 170, G + 4, X + 230, G + 4, 50);
        cr = 720 + 90 * easeOut(k);
      }
      out.back.push(
        <g key="can" transform={`translate(${cx} ${cy}) rotate(${cr} 0 -22)`}>
          <SodaCan />
        </g>,
      );
      out.back.push(<Rings key="rings" x={X + 210} y={G - 10} L={L} t0={2.3} color="#ffd23f" />);
      const b = spring(L, 2.3, 2.6, 0.35) * (1 - inv(3.4, 3.7, L));
      if (b > 0.01)
        out.front.push(
          <g key="dz" transform={`translate(${X + 250} 1270)`}>
            <Burst text="ДЗЫНЬ!" color="#ff4d4d" s={b * 0.95} rot={-8} size={70} />
          </g>,
        );
      // zombies on the sidewalk turn to the sound
      const turnA = L > 2.6;
      const zax = X + 420 - (L > 3.0 ? (L - 3.0) * 55 : 0);
      out.actors.push(
        zombie("z1a", zax, SIDE, 0.8, turnA ? -1 : 1, L > 3.0 ? shamble((zax / 200) * Math.PI * 2) : { ...shamble(L * 1.5, 0), armF: [20, 10], armB: [10, 10], headTilt: 14 * Math.sin(L * 1.3) }, "zombieA", t),
      );
      const turnB = L > 2.8;
      const zbx = X - 440 + (L > 3.1 ? (L - 3.1) * 50 : 0);
      out.actors.push(
        zombie("z1b", zbx, SIDE - 6, 0.76, turnB ? 1 : -1, L > 3.1 ? shamble((zbx / 200) * Math.PI * 2 + 2) : { ...shamble(L * 1.3 + 2, 0), armF: [16, 10], armB: [12, 10], headTilt: 10 * Math.sin(L * 1.1) }, "zombieB", t),
      );
      [
        [zax, 2.6],
        [zbx, 2.8],
      ].forEach(([zx, t0], k) => {
        const p = spring(L, t0, 3, 0.3) * (1 - inv(3.6, 3.9, L));
        if (p > 0.01)
          out.front.push(
            <text key={`ex${k}`} x={zx} y={SIDE - 420} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={120 * p} fill="#ff4d4d" stroke={INK} strokeWidth={10} paintOrder="stroke">
              !
            </text>,
          );
      });
      break;
    }
    case 2: {
      const px = X + 90;
      const items = [
        { el: <Bottle s={1} />, from: [X - 520, 640] },
        { el: <CanFood s={1.1} />, from: [X + 640, 620] },
        { el: <FirstAid s={1} />, from: [X - 480, 560] },
        { el: <Flashlight s={1.1} />, from: [X + 660, 700] },
      ];
      let landed = 0;
      items.forEach((it, k) => {
        const s0 = 0.7 + 0.5 * k;
        const e0 = s0 + 0.55;
        if (L >= e0) landed++;
        if (L < s0 || L >= e0) return;
        const p = inv(s0, e0, L);
        const [x, y] = arc(easeInOut(p), it.from[0], it.from[1], px, G - 150, 260);
        out.front.push(
          <g key={`it${k}`} transform={`translate(${x} ${y}) rotate(${p * 360 * (k % 2 ? -1 : 1)}) scale(${lerp(1.4, 0.7, p)})`}>
            {it.el}
          </g>,
        );
      });
      if (L < 3.4) {
        const sq = 1 + [1.25, 1.75, 2.25, 2.75].reduce((a, s0) => a + 0.12 * wobble(L, s0, 3.2, 6), 0);
        out.back.push(
          <g key="pack" transform={`translate(${px} ${G + 6}) scale(${1.25 / Math.sqrt(sq)} ${1.25 * sq})`}>
            <OpenPack fill={landed / 4} />
          </g>,
        );
      }
      [1.25, 1.75, 2.25, 2.75].forEach((s0, k) => {
        const p = clamp((L - s0) / 0.5);
        if (p > 0 && p < 1)
          out.front.push(
            <g key={`sp${k}`} transform={`translate(${px} ${G - 190 - p * 120})`} opacity={1 - p}>
              <text x={0} y={0} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={64} fill="#33d17a" stroke={INK} strokeWidth={8} paintOrder="stroke">
                +1
              </text>
            </g>,
          );
      });
      {
        // dark doorway behind the hero: eyes open, a hand reaches out... and snaps back when he turns
        const dx = X - 470;
        const dy = SIDE + 6;
        const eyes = inv(3.5, 3.8, L) * (1 - inv(5.0, 5.08, L));
        const reach = easeInOut(inv(3.9, 4.9, L)) * (1 - easeOut(inv(5.0, 5.12, L)));
        out.back.push(
          <g key="door">
            <rect x={dx - 90} y={dy - 300} width={180} height={300} fill="#6b5a4a" stroke={INK} strokeWidth={6} />
            <rect x={dx - 68} y={dy - 280} width={136} height={280} fill="#07050a" />
            <path d={`M${dx - 68} ${dy - 280} L${dx + 68} ${dy - 280} L${dx + 40} ${dy - 250} L${dx - 50} ${dy - 260} Z`} fill="#1a1420" />
            <g transform={`translate(${dx + 40} ${dy - 150})`}>
              <rect x={0} y={-16} width={40 + reach * 200} height={32} rx={16} fill="#7fae5a" stroke={INK} strokeWidth={5} />
              <g transform={`translate(${40 + reach * 200} 0)`}>
                <circle r={22} fill="#7fae5a" stroke={INK} strokeWidth={5} />
                {[-14, -4, 6, 16].map((fy, k) => (
                  <path key={k} d={`M10 ${fy} q 24 ${-4 + k * 2} ${34 + reach * 8} ${6 + k * 3}`} stroke={INK} strokeWidth={13} strokeLinecap="round" fill="none" />
                ))}
                {[-14, -4, 6, 16].map((fy, k) => (
                  <path key={`i${k}`} d={`M10 ${fy} q 24 ${-4 + k * 2} ${34 + reach * 8} ${6 + k * 3}`} stroke="#7fae5a" strokeWidth={6} strokeLinecap="round" fill="none" />
                ))}
              </g>
            </g>
          </g>,
        );
        if (eyes > 0.01)
          out.emissive.push(
            <g key="doore" opacity={eyes}>
              <circle cx={dx - 8} cy={dy - 200} r={30} fill="#ff2a1a" opacity={0.2} />
              <ellipse cx={dx - 18} cy={dy - 200} rx={8} ry={6} fill="#ff3a2a" />
              <ellipse cx={dx + 4} cy={dy - 198} rx={6} ry={5} fill="#ff3a2a" />
            </g>,
          );
      }
      if (L > 4.4 && L < 5.0) {
        const p = clamp((L - 4.4) / 0.6);
        const h = heroAt(t);
        out.front.push(
          <g key="star" transform={`translate(${h.x + 150} ${G - 330}) rotate(${p * 90}) scale(${easeOutBack(clamp(p * 2)) * (1 - inv(0.7, 1, p) * 0)})`} opacity={1 - inv(5.2, 5.6, L)}>
            <path d="M0 -60 L16 -18 L60 -16 L24 10 L38 54 L0 28 L-38 54 L-24 10 L-60 -16 L-16 -18 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>,
        );
      }
      break;
    }
    case 3: {
      const drop = inv(1.5, 2.0, L);
      const tip = L < 2.0 ? 14 - 2 * Math.sin(L * 3) : lerp(14, -18, spring(L, 2.0, 1.6, 0.22));
      const waterOnPan = L >= 2.0;
      out.back.push(
        <g key="scale" transform={`translate(${X + 130} ${G + 6}) scale(1.2)`}>
          <Scale angle={tip} left={waterOnPan ? <Bottle s={1.15} /> : null} right={<Burger s={0.95} />} />
        </g>,
      );
      if (!waterOnPan && L > 1.5) {
        const lx = X + 130 - 1.2 * 230 * Math.cos((tip * Math.PI) / 180);
        const ly = G + 6 + 1.2 * (-290 - 230 * Math.sin((tip * Math.PI) / 180) + 112);
        out.front.push(
          <g key="wdrop" transform={`translate(${lx} ${lerp(700, ly, drop * drop)}) scale(1.2)`}>
            <Bottle s={1.15} />
          </g>,
        );
      }
      const lab = (text: string, color: string, t0: number, side: -1 | 1) => {
        const p = spring(L, t0, 2.4, 0.35);
        if (p < 0.01) return null;
        const a = (tip * Math.PI) / 180;
        const px = X + 130 + side * 1.2 * 230 * Math.cos(a) - side * 30;
        const py = G + 6 + 1.2 * (-290 + side * 230 * Math.sin(a));
        return (
          <g key={text} transform={`translate(${px} ${py - 120})`}>
            <Tag text={text} color={color} s={p * 0.8} />
          </g>
        );
      };
      out.front.push(lab("3 ДНЯ", "#3fb6ff", 2.6, -1));
      out.front.push(lab("3 НЕДЕЛИ", "#ff8a3d", 3.1, 1));
      break;
    }
    case 4: {
      // background zombies far away, harmless
      const zx = X + 520 - L * 20;
      out.actors.push(zombie("z4", zx, SIDE, 0.7, -1, shamble((zx / 200) * Math.PI * 2), "zombieC", t));
      break;
    }
    case 5: {
      const retreat = L > 3.4;
      const z1x = X + 560 - Math.min(L, 3.2) * 70 + (retreat ? (L - 3.4) * 160 : 0);
      const z2x = X + 730 - Math.min(L, 3.2) * 65 + (retreat ? (L - 3.5) * 150 : 0);
      const pose = (x: number, k: number): Pose =>
        L > 3.2 && L < 3.45 ? { ...shamble(0, 0), armF: [150, 10], armB: [140, 10], mouth: "zombie", headTilt: -6 } : shamble((x / 200) * Math.PI * 2 + k, retreat ? 1.2 : 1);
      out.actors.push(zombie("z5a", z1x, G, 1, retreat ? 1 : -1, pose(z1x, 0), "zombieA", t));
      out.actors.push(zombie("z5b", z2x, G - 30, 0.92, retreat ? 1 : -1, pose(z2x, 2), "zombieC", t));
      [1.5, 2.0].forEach((t0, k) => {
        const p = clamp((L - t0) / 1.1);
        if (p > 0 && p < 1) {
          const f = friendAt(k === 0 ? 1 : 2, t);
          out.front.push(
            <g key={`p1${k}`} transform={`translate(${f.x} ${G - 560 - p * 90}) scale(${easeOutBack(clamp(p * 4))})`} opacity={1 - inv(0.7, 1, p)}>
              <Burst text="+1" color="#33d17a" s={0.55} size={90} />
            </g>,
          );
        }
      });
      const c = spring(L, 3.0, 2, 0.3) * (1 - inv(3.8, 4.3, L));
      if (c > 0.01) {
        const h = heroAt(t);
        out.front.push(
          <g key="clap" transform={`translate(${h.x - 110} ${G - 620}) rotate(${L * 40})`}>
            <path d="M0 -90 L22 -26 L90 -24 L36 14 L56 80 L0 40 L-56 80 L-36 14 L-90 -24 L-22 -26 Z" fill="#ffd23f" stroke={INK} strokeWidth={7} strokeLinejoin="round" transform={`scale(${c})`} />
          </g>,
        );
      }
      break;
    }
    case 6: {
      out.back.push(
        <g key="sign" transform={`translate(${X + 640} ${SIDE + 10})`}>
          <SignPost label="УКРЫТИЕ" />
        </g>,
      );
      break;
    }
    case 7: {
      out.back.push(
        <g key="house" transform={`translate(${X + 20} ${G + 4})`}>
          <House w={460} h={340} />
        </g>,
      );
      // ladder
      const pull = easeInOut(inv(2.8, 3.4, L));
      const bx = lerp(X - 20, X + 40, pull);
      const by = lerp(G + 2, 1192, pull);
      const ang = lerp(8, 90, pull);
      out.back.push(
        <g key="ladder" transform={`translate(${bx} ${by}) rotate(${ang})`}>
          <Ladder len={380} />
        </g>,
      );
      const za = Math.min(X - 70, X - 520 + Math.max(0, L - 1.4) * 110);
      const zb = Math.min(X - 180, X - 700 + Math.max(0, L - 1.6) * 115);
      const reach = (z: number, lim: number, k: number): Pose =>
        z >= lim - 1 ? { ...shamble(L * 3 + k, 0.3), armF: [150 + Math.sin(L * 7 + k) * 15, 10], armB: [140 + Math.sin(L * 6 + k) * 15, 10], headTilt: -18 } : shamble((z / 200) * Math.PI * 2 + k);
      out.actors.push(zombie("z7a", za, G + 10, 1, 1, reach(za, X - 70, 0), "zombieB", t));
      [0, 1, 2, 3, 4].forEach((k) => {
        const lim = X - 260 - k * 120 + (k % 2) * 40;
        const zx = Math.min(lim, X - 900 - k * 150 + Math.max(0, L - 2.6 - k * 0.25) * 170);
        const depth = SIDE + 10 + (k % 3) * 18;
        out.actors.push(zombie(`z7x${k}`, zx, depth, 0.78 + (k % 3) * 0.05, 1, reach(zx, lim, k + 3), (["zombieA", "zombieC", "zombieB"] as const)[k % 3], t));
      });
      out.actors.push(zombie("z7b", zb, G - 20, 0.94, 1, reach(zb, X - 180, 2), "zombieA", t));
      break;
    }
    case 8: {
      out.front.push(
        <g key="car" transform={`translate(${X + 140} ${G + 36})`}>
          <Car color="#6f6fb0" />
        </g>,
      );
      const zs = [0, 1, 2].map((k) => {
        const start = 1.2 + k * 0.7;
        let x = X + 560 - Math.max(0, L - start) * 190;
        if (k === 0) {
          // first zombie pauses to sniff near the car
          const pre = Math.min(Math.max(0, L - start), 2.0) * 190;
          const post = Math.max(0, L - start - 2.8) * 190;
          x = X + 560 - pre - post;
        }
        return x;
      });
      zs.forEach((x, k) => {
        const sniff = k === 0 && L > 3.2 && L < 4.0;
        const p = sniff ? { ...shamble(0, 0), headTilt: -10 + Math.sin(L * 14) * 8, armF: [70, 10] as [number, number], armB: [60, 10] as [number, number] } : shamble((x / 200) * Math.PI * 2 + k);
        out.actors.push(zombie(`z8${k}`, x, SIDE - k * 8, 0.82 - k * 0.03, -1, p, (["zombieA", "zombieB", "zombieC"] as const)[k], t));
      });
      const fl = flashAt(L, [2.6]);
      if (fl > 0.12) {
        [-520, -380, 330, 470, 610].forEach((dx, k) => {
          out.actors.push(
            zombie(`z8f${k}`, X + dx, SIDE - 30 + (k % 2) * 14, 0.74, dx < 0 ? 1 : -1, { ...shamble(0, 0), armF: [80, 10], armB: [70, 12], headTilt: 8 * (k % 2 ? 1 : -1), look: dx < 0 ? 1 : -1, eyesGlow: 1 }, (["zombieA", "zombieB", "zombieC"] as const)[k % 3], t),
          );
        });
      }
      const q = spring(L, 3.3, 2.5, 0.35) * (1 - inv(3.9, 4.2, L));
      if (q > 0.01)
        out.emissive.push(
          <g key="q" transform={`translate(${zs[0] + 40} ${SIDE - 430})`}>
            <Bubble text="?" s={q * 0.9} size={70} />
          </g>,
        );
      // flashlight beam (emissive)
      const on = L < 0.25 ? 0 : L < 0.4 ? (L - 0.25) / 0.15 : L < 1.5 ? 1 : L < 1.6 ? 0.5 + 0.5 * Math.sin(L * 200) : 0;
      if (on > 0) {
        const h = heroAt(t);
        const ox = h.x + 205;
        const oy = G - 200;
        out.emissive.push(
          <g key="beam" opacity={on * 0.75}>
            <defs>
              <linearGradient id="beamg" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff6b8" stopOpacity={0.95} />
                <stop offset="1" stopColor="#fff6b8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d={`M${ox} ${oy - 12} L${ox + 950} ${oy - 260} L${ox + 950} ${oy + 230} L${ox} ${oy + 12} Z`} fill="url(#beamg)" />
          </g>,
        );
      }
      break;
    }
    case 9: {
      const bangs = [1.5, 2.0, 2.5];
      const shake = bangs.reduce((a, s0) => a + wobble(L, s0, 9, 9), 0);
      out.back.push(
        <g key="room" transform={`translate(${X - 330} ${G + 8})`}>
          <Room w={660} h={470} doorShake={shake} />
        </g>,
      );
      const off = lampOff(L);
      if (off > 0.5)
        out.emissive.push(
          <g key="inside">
            <g filter="url(#sil)">
              <Figure x={X - 170} y={G} s={0.95} facing={1} style="zombieA" pose={{ ...shamble(0, 0), armF: [90, 10], armB: [80, 10], headTilt: 14 }} />
            </g>
            <Figure x={X - 170} y={G} s={0.95} facing={1} style="zombieA" emissiveOnly pose={{ ...shamble(0, 0), headTilt: 14, eyesGlow: 1, look: 1 }} />
          </g>,
        );
      out.emissive.push(
        <g key="lamp" opacity={(0.55 + 0.08 * Math.sin(L * 9) + 0.25 * shake) * (1 - off)}>
          <defs>
            <radialGradient id="lampg">
              <stop offset="0" stopColor="#ffd890" stopOpacity={0.55} />
              <stop offset="1" stopColor="#ffd890" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={X} cy={G - 250} rx={380} ry={300} fill="url(#lampg)" />
          <path d={`M${X - 28} ${G - 380} L${X + 28} ${G - 380} L${X + 16} ${G - 404} L${X - 16} ${G - 404} Z`} fill="#fff3b0" />
        </g>,
      );
      bangs.forEach((s0, k) => {
        const p = clamp((L - s0) / 0.45);
        if (p > 0 && p < 1)
          out.front.push(
            <g key={`bang${k}`} transform={`translate(${X - 300} ${G - 330 + k * 40})`} opacity={1 - p}>
              <Burst text="БАМ!" color="#ff4d4d" s={0.4 + p * 0.25} rot={-12 + k * 9} size={80} />
            </g>,
          );
      });
      [0, 1].forEach((k) => {
        const zx = X - 430 - k * 130;
        const lunge = bangs.reduce((a, s0) => a + Math.max(0, wobble(L, s0 - 0.05 * k, 2, 5)), 0);
        out.actors.push(
          zombie(`z9${k}`, zx + lunge * 30, G - k * 20, 1 - k * 0.06, 1, { ...shamble(L * 2 + k, 0.4), armF: [95, 10], armB: [85, 15], lean: 12 + lunge * 10 }, k ? "zombieC" : "zombieB", t),
        );
      });
      const a1 = spring(L, 0.6, 2.2, 0.35);
      const a2 = spring(L, 1.0, 2.2, 0.35);
      out.front.push(
        <g key="ar1" transform={`translate(${X - 250} ${980 + Math.sin(L * 5) * 8}) rotate(115)`}>
          <Arrow label="" color="#ffffff" s={a1 * 0.7} />
        </g>,
      );
      out.front.push(
        <g key="ar1t" transform={`translate(${X - 250} ${850}) scale(${a1})`}>
          <Tag text="ВЫХОД 1" color="#ff4d4d" s={0.8} />
        </g>,
      );
      out.front.push(
        <g key="ar2" transform={`translate(${X + 210} ${1020 + Math.sin(L * 5 + 1) * 8}) rotate(65)`}>
          <Arrow label="" color="#ffffff" s={a2 * 0.7} />
        </g>,
      );
      out.front.push(
        <g key="ar2t" transform={`translate(${X + 210} ${880}) scale(${a2})`}>
          <Tag text="ВЫХОД 2" color="#33d17a" s={0.8} />
        </g>,
      );
      // blocked cross on exit 1
      const x1 = spring(L, 2.6, 3, 0.4);
      if (x1 > 0.01)
        out.front.push(
          <g key="x1" transform={`translate(${X - 250} ${850}) scale(${x1})`}>
            <path d="M-110 -60 L110 60 M110 -60 L-110 60" stroke="#ff2a2a" strokeWidth={24} strokeLinecap="round" />
          </g>,
        );
      const st = L > 3.0 ? 1 + 1.6 * Math.exp(-(L - 3.0) * 14) : 0;
      if (st > 0)
        out.front.push(
          <g key="stamp" transform={`translate(${X + 210} ${1180}) rotate(-12) scale(${st})`} opacity={clamp((L - 3.0) * 10)}>
            <rect x={-170} y={-58} width={340} height={116} rx={16} fill="none" stroke="#ffd23f" strokeWidth={12} />
            <text x={0} y={30} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={84} fill="#ffd23f" stroke={INK} strokeWidth={6} paintOrder="stroke">
              ПЛАН Б
            </text>
          </g>,
        );
      break;
    }
    case 10: {
      const zx = X + 520 + Math.max(0, L - 3.0) * 120;
      out.actors.push(
        zombie("z10", zx, SIDE, 0.75, 1, L > 3.0 ? { ...shamble((zx / 200) * Math.PI * 2, 1.2), armF: [150, 40], armB: [150, 40], headTilt: -20 } : shamble(L * 2), "zombieA", t),
      );
      break;
    }
    default: {
      // outro: manhole zombie sting
      const mx = X + 330;
      const my = G + 120;
      out.back.push(<ellipse key="mh" cx={mx} cy={my} rx={120} ry={30} fill="#2b2b30" stroke={INK} strokeWidth={6} />);
      break;
    }
  }
  return out;
};

/** Outro manhole zombie (needs clipping, so it is returned separately). */
export const manholeZombie = (t: number): Actor | null => {
  const i = N_RULES + 1;
  const L = t - sceneStart(i);
  if (L < 6.35) return null;
  const X = stationX(i);
  const up = easeOutBack(clamp((L - 6.4) / 0.4), 1.6);
  const shh = spring(L, 7.0, 2.4, 0.4);
  return {
    key: "mhz",
    x: X + 330,
    y: G + 120 + 330 - up * 330,
    s: 0.9,
    facing: -1,
    style: "zombieC",
    t,
    depth: G + 120,
    shadow: false,
    pose: { armF: [lerp(70, 30, shh), lerp(10, 132, shh)], armB: [60, 10], headTilt: 6, mouth: "zombie", look: -1 },
  };
};

/** Rule 9: the shelter lamp flickers out a few times (1 = off). */
export const lampOff = (L: number) => {
  if (L < 3.15 || L > 3.62) return 0;
  const f = Math.floor((L - 3.15) * 30);
  return [1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1][f] ?? 0;
};

/** Rule 6: a zombie whose shadow walks with the group (the body is never seen). */
export const phantomAt = (t: number): { actor: Actor; opacity: number } | null => {
  const L = t - sceneStart(6);
  if (L < 2.9 || L > 6.2) return null;
  const f2 = friendAt(2, Math.min(t, sceneStart(6) + 4.6));
  const stopX = f2.x - 340;
  const away = L > 5.0;
  const x = away ? stopX - (L - 5.0) * 150 : L < 4.6 ? friendAt(2, t).x - 340 : stopX;
  const walking = L < 4.6 || away;
  return {
    opacity: inv(2.9, 3.6, L) * (1 - inv(5.6, 6.0, L)),
    actor: {
      key: "phantom",
      x,
      y: GROUND_Y,
      s: 1.18,
      facing: away ? -1 : 1,
      style: "zombieA",
      t,
      depth: GROUND_Y,
      pose: { ...(walking ? shamble((x / 200) * Math.PI * 2) : shamble(0, 0)), eyesGlow: 1 },
    },
  };
};

export const stationsInView = (t: number) => {
  const cx = camX(t);
  const res: number[] = [];
  for (let i = 0; i <= N_RULES + 1; i++) {
    if (Math.abs(stationX(i) - cx) < 1700) res.push(i);
  }
  return res;
};

export const localOf = (i: number, t: number) => clamp(t - sceneStart(i), 0, sceneDur(i));

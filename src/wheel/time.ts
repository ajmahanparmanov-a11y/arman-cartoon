import D from "./data.json";
import { clamp, easeInOut, inv, lerp } from "../reel/math";

export const FPS = D.fps;
export const W = D.width;
export const H = D.height;
export const BEAT = 60 / D.bpm;
export const INTRO = D.introSec;
export const BLOCK = D.blockSec;
export const FINALE = D.finaleSec;
export const BLOCKS = D.blocks;
export const N_BLOCKS = BLOCKS.length;
export const TOTAL = INTRO + N_BLOCKS * BLOCK + FINALE;
export const TOTAL_FRAMES = Math.round(TOTAL * FPS);
export const WHEEL = D.wheel;
export const SEG = 360 / WHEEL.length;

/** Start of block k (1-based); k = N_BLOCKS + 1 is the finale. */
export const blockStart = (k: number) => INTRO + (k - 1) * BLOCK;
export const FINALE_START = blockStart(N_BLOCKS + 1);

/** Which part of the reel is playing. */
export const partAt = (t: number): { k: number; L: number } => {
  if (t < INTRO) return { k: 0, L: t };
  if (t >= FINALE_START) return { k: N_BLOCKS + 1, L: t - FINALE_START };
  const k = Math.floor((t - INTRO) / BLOCK) + 1;
  return { k, L: t - blockStart(k) };
};

const easeOutQuart = (k: number) => 1 - Math.pow(1 - k, 4);

/** Wheel rotation (degrees, clockwise). The pointer sits at the top. */
const spinEnd = (s: { turns: number; land: number }, from: number) => {
  // the pointer reads segment i when the rotation ≡ -(i + 0.5) * SEG (mod 360)
  const target = ((-(s.land + 0.5) * SEG) % 360 + 360) % 360;
  const base = from + s.turns * 360;
  const r = ((base % 360) + 360) % 360;
  return base + ((target - r + 360) % 360);
};
export const SPIN1_END = spinEnd(D.spin1, 0);
export const SPIN2_END = spinEnd(D.spin2, SPIN1_END);

/** Same formula as scripts/make_wheel_audio.py (ticks follow the pegs). */
export const wheelAngle = (t: number) => {
  const a1 = SPIN1_END * easeOutQuart(inv(D.spin1.from, D.spin1.to, t));
  const tf = t - FINALE_START;
  const a2 = (SPIN2_END - SPIN1_END) * easeOutQuart(inv(D.spin2.from, D.spin2.to, tf));
  return a1 + a2;
};

export type Res = { health: number; breath: number; water: number; shelter: number };
export const RES_KEYS: (keyof Res)[] = ["health", "breath", "water", "shelter"];

/** Resources change during each reveal (block L 11.4–12.6). */
export const resourcesAt = (t: number): Res => {
  let cur: Res = { ...D.start };
  for (let k = 1; k <= N_BLOCKS; k++) {
    const next = BLOCKS[k - 1].after as Res;
    const p = easeInOut(inv(blockStart(k) + 11.4, blockStart(k) + 12.6, t));
    if (p <= 0) break;
    const r = {} as Res;
    for (const key of RES_KEYS) r[key] = lerp(cur[key], next[key], p);
    cur = p >= 1 ? next : r;
    if (p < 1) break;
  }
  return cur;
};

/** Delta shown next to a bar during a reveal (null outside). */
export const deltaAt = (t: number, key: keyof Res): { v: number; a: number } | null => {
  const { k, L } = partAt(t);
  if (k < 1 || k > N_BLOCKS || L < 11.4 || L > 14.6) return null;
  const prev = (k === 1 ? D.start : BLOCKS[k - 2].after) as Res;
  const v = (BLOCKS[k - 1].after as Res)[key] - prev[key];
  if (!v) return null;
  return { v, a: clamp(inv(11.4, 11.7, L) * (1 - inv(14.2, 14.6, L))) };
};

export const clockAt = (t: number): [number, number, number] => {
  const { k, L } = partAt(t);
  if (k === 0) return [9, 40, 1];
  if (k > N_BLOCKS) return [9, 40, 2];
  const [h, m] = BLOCKS[k - 1].clock;
  const startAbs = 9 * 60 + 40 + (k - 1) * 360; // minutes since midnight of 1 November
  const minutes = startAbs + (Math.max(0, L - 1.3) / (BLOCK - 1.3)) * 360;
  const clock = h * 60 + m + (minutes - startAbs);
  return [Math.floor(clock / 60) % 24, Math.floor(clock % 60), 1 + Math.floor(minutes / 1440)];
};

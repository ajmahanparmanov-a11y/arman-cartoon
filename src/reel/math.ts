import TL from "./timeline.json";

export const FPS = TL.fps;
export const W = TL.width;
export const H = TL.height;
export const BEAT = 60 / TL.bpm;
export const INTRO = TL.introSec;
export const RULE = TL.ruleSec;
export const OUTRO = TL.outroSec;
export const GAP = TL.stationGap;
export const RULES = TL.rules;
export const N_RULES = RULES.length;
/** Length of the world timeline (rules + intro + outro, without interludes). */
export const TOTAL_SEC = INTRO + N_RULES * RULE + OUTRO;

export type InsertId = "broadcast" | "horde" | "lightning";
/** Horror interludes cut into the whip pan after a rule. World time is frozen while they play. */
export const INSERTS = TL.inserts.map((ins, k) => {
  const at = INTRO + ins.afterRule * RULE;
  const before = TL.inserts.slice(0, k).reduce((a, b) => a + b.sec, 0);
  return { id: ins.id as InsertId, at, dur: ins.sec, realStart: at + before };
});
export const REAL_TOTAL = TOTAL_SEC + INSERTS.reduce((a, b) => a + b.dur, 0);
export const TOTAL_FRAMES = Math.round(REAL_TOTAL * FPS);

/** Map real (video) time to world time; reports the interlude if one is playing. */
export const worldTime = (tr: number): { tw: number; ins: { id: InsertId; L: number; dur: number } | null } => {
  let shift = 0;
  for (const ins of INSERTS) {
    if (tr < ins.realStart) break;
    if (tr < ins.realStart + ins.dur) return { tw: ins.at, ins: { id: ins.id, L: tr - ins.realStart, dur: ins.dur } };
    shift += ins.dur;
  }
  return { tw: tr - shift, ins: null };
};
/** Real time of a world-time instant. */
export const realTime = (tw: number) => tw + INSERTS.filter((i) => tw >= i.at).reduce((a, b) => a + b.dur, 0);
/** Screen y of the ground line (feet) at zoom 1. */
export const GROUND = 1560;
/** Pivot of the camera (zoom/rotation centre) on screen. */
export const PIVOT_Y = 1250;

/** Scene index: 0 = intro, 1..10 = rules, 11 = outro. */
export const sceneStart = (i: number) =>
  i === 0 ? 0 : i <= N_RULES ? INTRO + (i - 1) * RULE : INTRO + N_RULES * RULE;
export const sceneDur = (i: number) =>
  i === 0 ? INTRO : i <= N_RULES ? RULE : OUTRO;
export const stationX = (i: number) => i * GAP;

export const sceneAt = (t: number) => {
  for (let i = N_RULES + 1; i >= 0; i--) {
    if (t >= sceneStart(i)) return i;
  }
  return 0;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const inv = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const easeInOut = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
export const easeIn = (k: number) => k * k * k;
export const easeOutBack = (k: number, s = 1.70158) =>
  1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);

/** Damped spring response 0→1 starting at time t0 (seconds). */
export const spring = (t: number, t0: number, freq = 2.2, damp = 0.32) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const w = 2 * Math.PI * freq;
  return 1 - Math.exp(-damp * w * x) * Math.cos(w * Math.sqrt(1 - damp * damp) * x);
};

/** Decaying oscillation used for impacts / shakes. */
export const wobble = (t: number, t0: number, freq = 7, decay = 6) => {
  const x = t - t0;
  if (x < 0) return 0;
  return Math.sin(x * freq * Math.PI * 2) * Math.exp(-x * decay);
};

/** Deterministic pseudo random. */
export const rand = (seed: number) => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Monotone cubic (Fritsch–Carlson) interpolation through keyframes. */
export const monotone = (keys: [number, number][]) => {
  const n = keys.length;
  const xs = keys.map((k) => k[0]);
  const ys = keys.map((k) => k[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
      const w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]);
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0] + m[0] * (x - xs[0]);
    if (x >= xs[n - 1]) return ys[n - 1] + m[n - 1] * (x - xs[n - 1]);
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const s = (x - xs[i]) / h;
    const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
    const h10 = s ** 3 - 2 * s ** 2 + s;
    const h01 = -2 * s ** 3 + 3 * s ** 2;
    const h11 = s ** 3 - s ** 2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
};

const hex = (c: string) => {
  const v = parseInt(c.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};
export const mix = (a: string, b: string, k: number) => {
  const A = hex(a);
  const B = hex(b);
  const r = A.map((x, i) => Math.round(lerp(x, B[i], clamp(k))));
  return `#${r.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
};

/** Piecewise colour keyframes (time, colour). */
export const colorKeys = (keys: [number, string][], t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (t <= keys[i + 1][0]) {
      const k = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
      return mix(keys[i][1], keys[i + 1][1], easeInOut(k));
    }
  }
  return keys[keys.length - 1][1];
};
export const numKeys = (keys: [number, number][], t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (t <= keys[i + 1][0]) {
      const k = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
      return lerp(keys[i][1], keys[i + 1][1], easeInOut(k));
    }
  }
  return keys[keys.length - 1][1];
};

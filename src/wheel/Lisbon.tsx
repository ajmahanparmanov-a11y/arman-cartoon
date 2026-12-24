import React from "react";
import { INK } from "../reel/Characters";
import { clamp, colorKeys, easeIn, easeInOut, easeOut, inv, lerp, mix, rand } from "../reel/math";

/* ------------------------------------------------------------------ world shape */
export const G = 1500; // street level
const HILL_TOP = 1060;

export const groundY = (x: number) => {
  if (x < -150 || x > 1000) return G;
  if (x < 250) return lerp(G, HILL_TOP, 0.5 - 0.5 * Math.cos((Math.PI * (x + 150)) / 400));
  if (x < 650) return HILL_TOP;
  return lerp(HILL_TOP, G, 0.5 - 0.5 * Math.cos((Math.PI * (x - 650)) / 350));
};

/* ------------------------------------------------------------------ event clock (global seconds) */
export const T = {
  quake: 11.3,
  quakeEnd: 16.8,
  recede: 23.3,
  wave: 24.0,
  waveEnd: 25.0,
  fire: 27.3,
  night: 42,
  after: 44.5,
  dawn: 58,
};

export const skyTop = (t: number) =>
  colorKeys(
    [
      [8.6, "#5aa9e6"],
      [11.6, "#5aa9e6"],
      [13.5, "#a99f86"],
      [21, "#86a9c4"],
      [26.2, "#86a9c4"],
      [29, "#b8582c"],
      [41.6, "#5a2418"],
      [42.6, "#0b1230"],
      [57.6, "#151d46"],
      [60, "#4a3f80"],
      [67, "#ef8a68"],
      [74, "#6cb6ea"],
    ],
    t,
  );
export const skyBot = (t: number) =>
  colorKeys(
    [
      [8.6, "#d6efff"],
      [11.6, "#d6efff"],
      [13.5, "#e6d2ae"],
      [21, "#cfe2ec"],
      [26.2, "#cfe2ec"],
      [29, "#f0a050"],
      [41.6, "#c9582a"],
      [42.6, "#2a3466"],
      [57.6, "#2e3668"],
      [60, "#f09a7a"],
      [67, "#ffd8a0"],
      [74, "#e6f6ff"],
    ],
    t,
  );
export const worldTint = (t: number) =>
  colorKeys(
    [
      [8.6, "#ffffff"],
      [11.6, "#ffffff"],
      [13.5, "#f4e8d4"],
      [21, "#ffffff"],
      [26.2, "#ffffff"],
      [29, "#ffd2b4"],
      [41.6, "#ffb48c"],
      [42.6, "#5a6aaa"],
      [57.6, "#5a6aaa"],
      [60, "#c89cb0"],
      [67, "#ffe4cc"],
      [74, "#ffffff"],
    ],
    t,
  );

/** 0..1 how hard the city burns (smoulders at night, smokes at dawn). */
export const fireAt = (t: number, i = 0) => {
  if (t < T.fire) return 0;
  if (t < T.night) return easeOut(inv(T.fire + i * 0.55, T.fire + 1.4 + i * 0.55, t));
  if (t < T.dawn) return 0.4;
  return lerp(0.4, 0.12, inv(T.dawn, T.dawn + 6, t));
};

export const dustAt = (t: number) =>
  0.42 * inv(11.9, 13.2, t) * (1 - inv(17, 22.5, t)) + 0.18 * inv(T.after + 0.2, T.after + 0.6, t) * (1 - inv(T.after + 1, T.after + 3, t));

/** Screen shake in px. */
export const shakeAt = (t: number): [number, number] => {
  let a = 0;
  if (t > T.quake && t < T.quakeEnd + 1) a += 22 * inv(T.quake, T.quake + 0.4, t) * (1 - inv(T.quakeEnd - 1.5, T.quakeEnd + 0.8, t));
  for (const c of [12.6, 13.6, 15.0]) if (t > c && t < c + 0.6) a += 26 * (1 - (t - c) / 0.6);
  if (t > T.after && t < T.after + 1.8) a += 16 * (1 - inv(T.after + 0.3, T.after + 1.8, t));
  if (t > 24.35 && t < 25.0) a += 10;
  if (a <= 0) return [0, 0];
  const f = Math.floor(t * 30);
  return [(rand(f * 3.1) - 0.5) * 2 * a, (rand(f * 7.7 + 2) - 0.5) * 2 * a * 0.7];
};

/* ------------------------------------------------------------------ water */
const SEA_X = 2440;
const seabedY = (x: number) => lerp(G + 70, 1930, clamp((x - SEA_X) / 900));
export const waterLevel = (t: number) => lerp(G + 40, 1840, easeInOut(inv(T.recede, T.wave, t)) * (t < T.waveEnd + 2 ? 1 : 0));
export const waveFront = (t: number) => lerp(3500, 1350, easeOut(inv(T.wave, T.waveEnd, t)));
export const waveOn = (t: number) => t >= T.wave && t < T.waveEnd + 1.5;

/* ------------------------------------------------------------------ downtown */
type House = { x: number; w: number; h: number; col: string; roof: string; c?: number; tiles?: boolean; arcade?: boolean };
const HOUSES: House[] = [
  { x: 1000, w: 170, h: 300, col: "#f3c96b", roof: "#c8553a", c: T.after + 0.2 },
  { x: 1170, w: 120, h: 380, col: "#e98a7a", roof: "#a8432e", c: 12.6 },
  { x: 1620, w: 150, h: 340, col: "#8fbfe0", roof: "#c8553a", tiles: true },
  { x: 1770, w: 140, h: 400, col: "#f0d9a8", roof: "#a8432e", c: 13.6 },
  { x: 1910, w: 220, h: 300, col: "#f3d27a", roof: "#b84a32", arcade: true },
];
const CHURCH = { x: 1290, w: 330, h: 420, tw: 84, th: 640, fall: 15.0 };

const crackAt = (t: number, i: number) => inv(11.6 + i * 0.35, 12.4 + i * 0.35, t);

const Cracks: React.FC<{ x: number; y: number; w: number; h: number; p: number; seed: number }> = ({ x, y, w, h, p, seed }) => {
  if (p <= 0) return null;
  const lines = [0, 1, 2].map((k) => {
    let px = x + w * (0.2 + 0.6 * rand(seed + k));
    let py = y + h * (0.1 + 0.3 * rand(seed + k + 9));
    let d = `M${px} ${py}`;
    for (let s = 0; s < 6; s++) {
      px += (rand(seed + k * 7 + s) - 0.5) * 40;
      py += h * 0.11;
      d += ` L${px} ${py}`;
    }
    return d;
  });
  return (
    <g stroke={INK} strokeWidth={4} fill="none" strokeLinejoin="round">
      {lines.map((d, k) => (
        <path key={k} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      ))}
    </g>
  );
};

const Windows: React.FC<{ x: number; y: number; w: number; h: number; glow: number; tiles?: boolean }> = ({ x, y, w, h, glow, tiles }) => {
  const cols = Math.max(2, Math.round(w / 56));
  const rows = Math.max(2, Math.floor((h - 90) / 86));
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x + (w / cols) * (c + 0.5);
      const cy = y + 40 + r * 86;
      out.push(
        <g key={`${r}-${c}`}>
          <rect x={cx - 15} y={cy} width={30} height={50} rx={14} fill={mix("#3a4a6a", "#ff9a3a", glow)} stroke={INK} strokeWidth={4} />
          <rect x={cx - 20} y={cy + 48} width={40} height={8} fill="#fff4e0" stroke={INK} strokeWidth={3} />
        </g>,
      );
    }
  }
  return (
    <g>
      {tiles &&
        Array.from({ length: Math.floor(h / 26) }, (_, r) => (
          <path key={r} d={`M${x} ${y + r * 26} h${w}`} stroke="#ffffff" strokeWidth={2} opacity={0.35} strokeDasharray="12 14" />
        ))}
      {out}
    </g>
  );
};

/** Chunks thrown when something collapses. */
const Debris: React.FC<{ x: number; y: number; w: number; t0: number; t: number; col: string; n?: number }> = ({ x, y, w, t0, t, col, n = 10 }) => {
  const dt = t - t0;
  if (dt < 0 || dt > 1.6) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const sx = x + w * rand(t0 * 10 + k);
        const vx = (rand(t0 + k * 3.3) - 0.5) * 420;
        const vy = -120 - rand(t0 + k * 5.1) * 260;
        const py = Math.min(G + 10, y + vy * dt + 0.5 * 1800 * dt * dt);
        const px = sx + vx * dt;
        const s = 12 + rand(k + t0) * 20;
        return (
          <rect
            key={k}
            x={px - s / 2}
            y={py - s / 2}
            width={s}
            height={s * 0.7}
            rx={3}
            fill={k % 3 ? col : "#b0503a"}
            stroke={INK}
            strokeWidth={3}
            transform={`rotate(${dt * 400 * (k % 2 ? 1 : -1)} ${px} ${py})`}
            opacity={1 - inv(1.2, 1.6, dt)}
          />
        );
      })}
    </g>
  );
};

const DustPuff: React.FC<{ x: number; t0: number; t: number; w: number }> = ({ x, t0, t, w }) => {
  const dt = t - t0;
  if (dt < 0 || dt > 2.6) return null;
  const k = easeOut(clamp(dt / 2.2));
  return (
    <g opacity={(1 - inv(1.2, 2.6, dt)) * 0.85}>
      {Array.from({ length: 7 }, (_, i) => (
        <circle
          key={i}
          cx={x + w * (i / 6) + (i - 3) * 40 * k}
          cy={G - 40 - 120 * k * rand(i + 4)}
          r={40 + 90 * k * (0.6 + rand(i) * 0.6)}
          fill="#d9c9a6"
        />
      ))}
    </g>
  );
};

const HouseShape: React.FC<{ h: House; t: number; i: number }> = ({ h, t, i }) => {
  const p = h.c ? easeIn(inv(h.c, h.c + 0.7, t)) : 0;
  const hh = h.h * (1 - 0.62 * p);
  const top = G - hh;
  const jag = `M${h.x} ${G} L${h.x} ${top + 10} ${Array.from({ length: 7 }, (_, k) => `L${h.x + (h.w * (k + 1)) / 8} ${top + (p > 0 ? (rand(i * 13 + k) * 60 - 10) * p : 0)}`).join(" ")} L${h.x + h.w} ${top + 10} L${h.x + h.w} ${G} Z`;
  const glow = fireAt(t, i) * (t < T.night ? 1 : 0.6);
  const clip = `hc${i}`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={jag} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect x={h.x} y={top} width={h.w} height={hh} fill={h.col} stroke={INK} strokeWidth={6} />
        <rect x={h.x} y={top} width={h.w} height={18} fill={mix(h.col, "#000000", 0.12)} />
        <Windows x={h.x} y={top + 10} w={h.w} h={hh - 70} glow={glow} tiles={h.tiles} />
        {h.arcade &&
          [0, 1, 2, 3].map((k) => (
            <path key={k} d={`M${h.x + 12 + k * 52} ${G} v-70 a24 24 0 0 1 48 0 v70`} fill="#5a4630" stroke={INK} strokeWidth={4} />
          ))}
        {!h.arcade && <rect x={h.x + h.w / 2 - 22} y={G - 80} width={44} height={80} rx={20} fill="#6a3f2a" stroke={INK} strokeWidth={4} />}
        <Cracks x={h.x} y={top} w={h.w} h={hh} p={crackAt(t, i)} seed={i * 17} />
      </g>
      <path d={jag} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {p < 0.05 && (
        <path d={`M${h.x - 14} ${top + 4} L${h.x + h.w / 2} ${top - 46} L${h.x + h.w + 14} ${top + 4} Z`} fill={h.roof} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      )}
      {p > 0 && (
        <path
          d={`M${h.x - 40} ${G} Q ${h.x + h.w * 0.2} ${G - 90 * p} ${h.x + h.w * 0.5} ${G - 120 * p} Q ${h.x + h.w * 0.8} ${G - 80 * p} ${h.x + h.w + 40} ${G} Z`}
          fill={mix(h.col, "#7a6a5a", 0.45)}
          stroke={INK}
          strokeWidth={5}
        />
      )}
      {h.c && <Debris x={h.x} y={G - h.h} w={h.w} t0={h.c} t={t} col={h.col} />}
      {h.c && <DustPuff x={h.x - 40} w={h.w + 80} t0={h.c + 0.3} t={t} />}
    </g>
  );
};

const Church: React.FC<{ t: number }> = ({ t }) => {
  const c = CHURCH;
  const top = G - c.h;
  const p = easeIn(inv(c.fall, c.fall + 0.8, t));
  const quake = t > T.quake && t < T.quakeEnd ? 1 : 0;
  const bell = (k: number) => Math.sin(t * (9 + k)) * 28 * quake;
  const tower = (tx: number, k: number, falls: boolean) => {
    const ttop = G - c.th;
    const spire = (
      <g>
        <rect x={tx} y={ttop} width={c.tw} height={130} fill="#efe6d2" stroke={INK} strokeWidth={6} />
        <path d={`M${tx - 8} ${ttop + 4} Q ${tx + c.tw / 2} ${ttop - 120} ${tx + c.tw + 8} ${ttop + 4} Z`} fill="#6f8fa0" stroke={INK} strokeWidth={6} />
        <path d={`M${tx + 12} ${ttop + 120} v-70 a30 30 0 0 1 60 0 v70`} fill="#2e2a3a" stroke={INK} strokeWidth={4} />
        <g transform={`rotate(${bell(k)} ${tx + c.tw / 2} ${ttop + 52})`}>
          <path d={`M${tx + 26} ${ttop + 104} Q ${tx + 26} ${ttop + 56} ${tx + c.tw / 2} ${ttop + 52} Q ${tx + 58} ${ttop + 56} ${tx + 58} ${ttop + 104} Z`} fill="#e0b040" stroke={INK} strokeWidth={4} />
        </g>
        <path d={`M${tx + c.tw / 2} ${ttop - 120} v-34 M${tx + c.tw / 2 - 14} ${ttop - 140} h28`} stroke={INK} strokeWidth={6} />
      </g>
    );
    const fallX = falls ? 260 * p : 0;
    const fallY = falls ? 470 * p * p : 0;
    const rot = falls ? 85 * p : 0;
    return (
      <g>
        <rect x={tx} y={ttop + 130} width={c.tw} height={c.th - 130} fill="#e6dcc4" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((r) => (
          <rect key={r} x={tx + 28} y={ttop + 180 + r * 120} width={28} height={56} rx={13} fill="#3a4a6a" stroke={INK} strokeWidth={4} />
        ))}
        {(!falls || p < 1) && (
          <g transform={`translate(${fallX} ${fallY}) rotate(${rot} ${tx + c.tw} ${ttop + 130})`} opacity={falls ? 1 - inv(0.9, 1, p) : 1}>
            {spire}
          </g>
        )}
        {falls && p >= 1 && (
          <path d={`M${tx} ${ttop + 130} l14 -26 l16 18 l18 -30 l14 24 l22 -12 v26 Z`} fill="#e6dcc4" stroke={INK} strokeWidth={5} />
        )}
        {falls && <Debris x={tx + c.tw + 120} y={G - 260} w={160} t0={c.fall + 0.7} t={t} col="#e6dcc4" n={14} />}
        {falls && <DustPuff x={tx + c.tw + 40} w={300} t0={c.fall + 0.75} t={t} />}
      </g>
    );
  };
  const glow = fireAt(t, 2) * (t < T.night ? 1 : 0.5);
  return (
    <g>
      {tower(c.x - 10, 0, false)}
      {tower(c.x + c.w - c.tw + 10, 1, true)}
      <rect x={c.x + c.tw - 10} y={top} width={c.w - 2 * c.tw + 20} height={c.h} fill="#f2ead8" stroke={INK} strokeWidth={6} />
      <path d={`M${c.x + c.tw - 24} ${top + 6} L${c.x + c.w / 2} ${top - 90} L${c.x + c.w - c.tw + 24} ${top + 6} Z`} fill="#f2ead8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={c.x + c.w / 2} cy={top + 110} r={46} fill={mix("#4a6aa0", "#ffb040", glow)} stroke={INK} strokeWidth={6} />
      <path d={`M${c.x + c.w / 2 - 46} ${top + 110} h92 M${c.x + c.w / 2} ${top + 64} v92`} stroke={INK} strokeWidth={4} />
      <path d={`M${c.x + c.w / 2 - 52} ${G} v-130 a52 52 0 0 1 104 0 v130 Z`} fill={mix("#5a3a26", "#ff8a2a", glow * 0.8)} stroke={INK} strokeWidth={6} />
      <Cracks x={c.x + c.tw} y={top} w={c.w - 2 * c.tw} h={c.h} p={crackAt(t, 2)} seed={41} />
    </g>
  );
};

/* ------------------------------------------------------------------ fire & smoke (emissive pass is separate) */
export const BURNING = [
  ...HOUSES.map((h, i) => ({ x: h.x + h.w / 2, w: h.w, top: G - h.h * (h.c && h.c < T.fire ? 0.38 : 1), i })),
  { x: CHURCH.x + CHURCH.w / 2, w: CHURCH.w - 120, top: G - CHURCH.h - 40, i: 5 },
  { x: 820, w: 120, top: groundY(820) - 120, i: 6 },
  { x: 2200, w: 200, top: G - 120, i: 7 },
];

export const Flames: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {BURNING.map((b) => {
      const f = fireAt(t, b.i % 5);
      if (f <= 0.01) return null;
      const n = Math.max(3, Math.round(b.w / 40));
      return (
        <g key={b.i}>
          <ellipse cx={b.x} cy={b.top} rx={b.w * 0.9} ry={120 * f} fill="url(#fireGlow)" opacity={0.7 * f} />
          {Array.from({ length: n }, (_, k) => {
            const fx = b.x - b.w / 2 + (b.w * (k + 0.5)) / n;
            const hgt = (70 + 90 * rand(k + b.i * 9)) * f * (0.75 + 0.25 * Math.sin(t * (11 + k) + k * 2));
            const wd = (b.w / n) * 0.9;
            const sway = Math.sin(t * 7 + k) * 10;
            const tongue = (s: number) =>
              `M${fx - wd * s} ${b.top + 6} Q ${fx - wd * s * 0.8} ${b.top - hgt * s * 0.5} ${fx + sway * s} ${b.top - hgt * s} Q ${fx + wd * s * 0.8} ${b.top - hgt * s * 0.5} ${fx + wd * s} ${b.top + 6} Z`;
            return (
              <g key={k}>
                <path d={tongue(1)} fill="#ff4a1a" />
                <path d={tongue(0.66)} fill="#ffa42a" />
                <path d={tongue(0.36)} fill="#fff0a0" />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

export const Smoke: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {BURNING.map((b) => {
      const f = fireAt(t, b.i % 5);
      if (f <= 0.01) return null;
      return (
        <g key={b.i} opacity={Math.min(1, f * 1.4)}>
          {Array.from({ length: 7 }, (_, k) => {
            const life = (t * 0.32 + k / 7 + rand(b.i) ) % 1;
            const y = b.top - 60 - life * 900;
            const x = b.x - life * 260 + Math.sin(t + k) * 20;
            const r = 50 + life * 160;
            return <circle key={k} cx={x} cy={y} r={r} fill={t > T.night && t < T.dawn ? "#2a2a3a" : "#5a4a44"} opacity={0.55 * (1 - life)} />;
          })}
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------------------------ hill, castle, fields, aqueduct, camp */
const Hill: React.FC = () => {
  const houses = [-60, 40, 150, 700, 790, 880, 960];
  return (
    <g>
      {/* castle */}
      <g>
        <rect x={330} y={HILL_TOP - 200} width={290} height={200} fill="#cdbd9e" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 8 }, (_, k) => (
          <rect key={k} x={330 + k * 38} y={HILL_TOP - 226} width={24} height={30} fill="#cdbd9e" stroke={INK} strokeWidth={5} />
        ))}
        {[300, 560].map((x) => (
          <g key={x}>
            <rect x={x} y={HILL_TOP - 300} width={90} height={300} fill="#c2b292" stroke={INK} strokeWidth={6} />
            {[0, 1, 2].map((k) => (
              <rect key={k} x={x + k * 32} y={HILL_TOP - 326} width={22} height={30} fill="#c2b292" stroke={INK} strokeWidth={5} />
            ))}
            <rect x={x + 33} y={HILL_TOP - 240} width={24} height={44} rx={11} fill="#2e2a3a" />
          </g>
        ))}
        <path d={`M454 ${HILL_TOP} v-80 a22 22 0 0 1 44 0 v80`} fill="#4a3a2a" stroke={INK} strokeWidth={5} />
        <path d={`M345 ${HILL_TOP - 300} v-80 l40 14 l-40 14`} fill="#e0352f" stroke={INK} strokeWidth={4} />
      </g>
      {houses.map((x, k) => {
        const y = groundY(x);
        const w = 80;
        const h = 90 + (k % 3) * 20;
        return (
          <g key={x}>
            <rect x={x - w / 2} y={y - h} width={w} height={h + 30} fill={k % 2 ? "#f6efe0" : "#f2d9a0"} stroke={INK} strokeWidth={5} />
            <path d={`M${x - w / 2 - 8} ${y - h + 2} L${x} ${y - h - 30} L${x + w / 2 + 8} ${y - h + 2} Z`} fill="#c8553a" stroke={INK} strokeWidth={5} />
            <rect x={x - 12} y={y - h + 26} width={24} height={30} rx={10} fill="#3a4a6a" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};

const Tree: React.FC<{ x: number; s: number }> = ({ x, s }) => (
  <g transform={`translate(${x} ${G}) scale(${s})`}>
    <rect x={-10} y={-90} width={20} height={90} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-130} r={62} fill="#5f8f3a" stroke={INK} strokeWidth={5} />
    <circle cx={-30} cy={-112} r={30} fill="#6fa044" />
  </g>
);

export const FOUNTAIN_X = -820;
const Aqueduct: React.FC<{ t: number }> = ({ t }) => {
  const x0 = -1760;
  const x1 = -900;
  const top = G - 430;
  const archPath = Array.from({ length: Math.floor((x1 - x0) / 108) }, (_, k) => {
    const ax = x0 + 34 + k * 108;
    return `M${ax} ${G} L${ax} ${top + 150} A37 37 0 0 1 ${ax + 74} ${top + 150} L${ax + 74} ${G} Z`;
  }).join(" ");
  const flow = Math.sin(t * 20) * 3;
  return (
    <g>
      <path d={`M${x0} ${G} L${x0} ${top} L${x1 + 34} ${top} L${x1 + 34} ${G} Z ${archPath}`} fill="#d9c9a8" fillRule="evenodd" stroke={INK} strokeWidth={6} />
      <rect x={x0 - 10} y={top - 34} width={x1 - x0 + 54} height={40} fill="#cbbb98" stroke={INK} strokeWidth={6} />
      {Array.from({ length: Math.floor((x1 - x0) / 108) + 1 }, (_, k) => (
        <path key={k} d={`M${x0 + k * 108 + 8} ${top + 20} V${G}`} stroke="#bfae8c" strokeWidth={6} />
      ))}
      {/* fountain (chafariz) */}
      <rect x={FOUNTAIN_X - 70} y={G - 250} width={140} height={250} fill="#cbbb98" stroke={INK} strokeWidth={6} />
      <path d={`M${FOUNTAIN_X - 84} ${G - 250} h168 l-14 -30 h-140 Z`} fill="#bfae8c" stroke={INK} strokeWidth={5} />
      <circle cx={FOUNTAIN_X + 40} cy={G - 170} r={18} fill="#a89878" stroke={INK} strokeWidth={4} />
      <path d={`M${FOUNTAIN_X + 54} ${G - 170} h30`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path
        d={`M${FOUNTAIN_X + 84} ${G - 172} Q ${FOUNTAIN_X + 120 + flow} ${G - 150} ${FOUNTAIN_X + 126} ${G - 60}`}
        stroke="#7fd0ff"
        strokeWidth={12}
        fill="none"
        strokeLinecap="round"
        opacity={0.95}
      />
      <rect x={FOUNTAIN_X + 70} y={G - 60} width={140} height={60} rx={10} fill="#b8a888" stroke={INK} strokeWidth={5} />
      <rect x={FOUNTAIN_X + 78} y={G - 56} width={124} height={14} rx={6} fill="#7fd0ff" />
    </g>
  );
};

export const CAMP_X = -2200;
const Camp: React.FC = () => {
  const tent = (x: number, w: number, col: string) => (
    <g key={x}>
      <path d={`M${x - w / 2} ${G} L${x} ${G - w * 0.8} L${x + w / 2} ${G} Z`} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${x - 26} ${G} L${x} ${G - w * 0.42} L${x + 26} ${G} Z`} fill="#3a2a22" />
      <path d={`M${x} ${G - w * 0.8} v-30`} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <g>
      {tent(-2800, 240, "#e8dcc0")}
      {tent(-2560, 200, "#d8c8a0")}
      {tent(-1880, 230, "#e8dcc0")}
      {/* bread cart */}
      <g transform={`translate(${CAMP_X + 130} ${G})`}>
        <rect x={-120} y={-150} width={240} height={90} fill="#9a6a3a" stroke={INK} strokeWidth={6} />
        {[-80, -30, 20, 70].map((x) => (
          <ellipse key={x} cx={x} cy={-160} rx={34} ry={20} fill="#e0a050" stroke={INK} strokeWidth={4} />
        ))}
        <circle cx={-80} cy={-40} r={40} fill="#6a4a2a" stroke={INK} strokeWidth={6} />
        <circle cx={80} cy={-40} r={40} fill="#6a4a2a" stroke={INK} strokeWidth={6} />
        <path d="M120 -110 L210 -60" stroke={INK} strokeWidth={8} />
      </g>
      {/* campfire logs (flames are emissive) */}
      <path d={`M-2720 ${G} l60 -18 M-2720 ${G - 18} l60 18`} stroke="#6a4a2a" strokeWidth={14} />
    </g>
  );
};

export const Campfire: React.FC<{ t: number }> = ({ t }) => {
  const x = -2690;
  const h = 70 + Math.sin(t * 13) * 10;
  return (
    <g>
      <ellipse cx={x} cy={G - 30} rx={140} ry={80} fill="url(#fireGlow)" opacity={0.6} />
      <path d={`M${x - 30} ${G - 10} Q ${x - 26} ${G - h * 0.6} ${x + Math.sin(t * 9) * 8} ${G - h} Q ${x + 26} ${G - h * 0.6} ${x + 30} ${G - 10} Z`} fill="#ff5a1a" />
      <path d={`M${x - 16} ${G - 10} Q ${x - 12} ${G - h * 0.4} ${x} ${G - h * 0.6} Q ${x + 12} ${G - h * 0.4} ${x + 16} ${G - 10} Z`} fill="#ffe08a" />
    </g>
  );
};

/* ------------------------------------------------------------------ river, ships, tsunami */
const Ship: React.FC<{ x: number; t: number; s: number }> = ({ x, t, s }) => {
  const wl = waterLevel(t);
  const bed = seabedY(x);
  const grounded = wl > bed - 30;
  const y = grounded ? bed - 20 : wl;
  const rock = grounded ? 9 * inv(T.recede, T.recede + 0.6, t) : Math.sin(t * 1.3 + x) * 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rock}) scale(${s})`}>
      <path d="M-200 -60 L200 -60 L160 20 L-170 20 Z" fill="#7a4a2a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-200 -60 L-230 -110 L-150 -60 Z" fill="#6a3a22" stroke={INK} strokeWidth={5} />
      <rect x={-150} y={-52} width={300} height={14} fill="#e0c060" />
      {[-80, 40].map((mx) => (
        <g key={mx}>
          <path d={`M${mx} -60 v-300`} stroke={INK} strokeWidth={10} />
          <path d={`M${mx - 70} -300 h140 M${mx - 60} -200 h120`} stroke={INK} strokeWidth={6} />
          <rect x={mx - 66} y={-300} width={132} height={22} rx={10} fill="#f6efe0" stroke={INK} strokeWidth={4} />
          <rect x={mx - 56} y={-200} width={112} height={20} rx={9} fill="#f6efe0" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <path d={`M40 -360 l60 14 l-60 14 Z`} fill="#e0352f" stroke={INK} strokeWidth={3} />
    </g>
  );
};

export const River: React.FC<{ t: number }> = ({ t }) => {
  const wl = waterLevel(t);
  return (
    <g>
      <path d={`M${SEA_X} ${G + 40} L${SEA_X + 900} 1930 L6000 1930 L6000 2100 L${SEA_X} 2100 Z`} fill="#7a6a4a" stroke={INK} strokeWidth={6} />
      {t > T.recede && t < T.waveEnd + 1 &&
        [2620, 2780, 3000].map((x, k) => (
          <ellipse key={x} cx={x} cy={seabedY(x) - 6} rx={30} ry={12} fill={k % 2 ? "#b8b0a0" : "#6a5a3a"} stroke={INK} strokeWidth={3} />
        ))}
      <rect x={SEA_X} y={wl} width={4000} height={2100 - wl} fill="#3a86b8" />
      <path d={`M${SEA_X} ${wl} h4000`} stroke="#bfe6ff" strokeWidth={6} strokeDasharray="60 40" strokeDashoffset={-t * 60} />
      <Ship x={2880} t={t} s={0.9} />
      <Ship x={3500} t={t} s={0.75} />
      {/* quay */}
      <rect x={SEA_X - 30} y={G - 4} width={50} height={110} fill="#b8a888" stroke={INK} strokeWidth={6} />
    </g>
  );
};

export const Wave: React.FC<{ t: number }> = ({ t }) => {
  if (!waveOn(t)) return null;
  const xf = waveFront(t);
  const k = inv(T.wave, T.waveEnd, t);
  const Hc = 440 * (0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.4)));
  const drain = inv(T.waveEnd, T.waveEnd + 1.5, t);
  const back = G - Hc + 160;
  const body = `M${xf - 30} ${G + 20} C ${xf - 40} ${G - Hc * 0.5} ${xf + 10} ${G - Hc} ${xf + 120} ${G - Hc} C ${xf + 40} ${G - Hc + 40} ${xf - 30} ${G - Hc + 70} ${xf - 80} ${G - Hc + 40} C ${xf + 40} ${G - Hc - 50} ${xf + 260} ${G - Hc - 10} ${xf + 420} ${back} L ${xf + 1500} ${back + 140} L 6000 ${back + 160} L 6000 2100 L ${xf - 30} 2100 Z`;
  return (
    <g opacity={1 - drain}>
      <path d={body} fill="#2a6f9a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M${xf - 10} ${G} C ${xf - 16} ${G - Hc * 0.45} ${xf + 20} ${G - Hc * 0.85} ${xf + 110} ${G - Hc + 10}`} stroke="#6fc0e0" strokeWidth={36} fill="none" opacity={0.6} />
      <path d={`M${xf - 80} ${G - Hc + 40} C ${xf} ${G - Hc - 40} ${xf + 240} ${G - Hc - 10} ${xf + 420} ${back}`} stroke="#f4fbff" strokeWidth={22} fill="none" strokeLinecap="round" />
      {Array.from({ length: 14 }, (_, i) => {
        const a = rand(i * 3.7);
        const life = (t * 1.6 + a) % 1;
        return (
          <circle key={i} cx={xf - 60 + a * 260 - life * 120} cy={G - Hc - life * 160 + a * 40} r={10 + 18 * (1 - life)} fill="#f4fbff" opacity={1 - life} />
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ static layers */
export const Fissure: React.FC<{ t: number }> = ({ t }) => {
  const p = easeOut(inv(11.9, 13.0, t));
  if (p <= 0) return null;
  const x0 = 1380;
  const x1 = 1760;
  const pts = 9;
  let top = "";
  let bot = "";
  for (let i = 0; i <= pts; i++) {
    const x = lerp(x0, x1, i / pts);
    const mid = G + 46 + (i % 2 ? 10 : -6);
    const w = Math.sin((Math.PI * i) / pts) * 30 * p;
    top += `${i ? " L" : "M"}${x} ${mid - w}`;
    bot = ` L${x} ${mid + w}` + bot;
  }
  return <path d={`${top}${bot} Z`} fill="#1a1410" stroke={INK} strokeWidth={4} />;
};

export const Ground: React.FC = () => {
  const pts: string[] = [];
  for (let x = -3400; x <= SEA_X; x += 20) pts.push(`${x} ${groundY(x)}`);
  return (
    <g>
      <path d={`M-3400 2100 L${pts.join(" L")} L${SEA_X} 2100 Z`} fill="#b6a768" stroke={INK} strokeWidth={6} />
      <rect x={-3400} y={G + 3} width={3250} height={600} fill="#7fa850" />
      {/* cobbled downtown */}
      <rect x={1000} y={G} width={SEA_X - 1000} height={600} fill="#cdbb9c" />
      <path d={`M1000 ${G} h${SEA_X - 1000}`} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 6 }, (_, r) => (
        <path key={r} d={`M1000 ${G + 28 + r * 40} h${SEA_X - 1000}`} stroke="#b0a080" strokeWidth={3} strokeDasharray="34 12" strokeDashoffset={r * 17} />
      ))}
      {/* fields: grass tufts */}
      {Array.from({ length: 26 }, (_, i) => {
        const x = -3300 + i * 120 + rand(i) * 60;
        if (x > -160) return null;
        return <path key={i} d={`M${x} ${G + 40 + (i % 3) * 30} l8 -18 l8 18 l8 -14`} stroke="#4f7a2e" strokeWidth={4} fill="none" />;
      })}
    </g>
  );
};

export const Scenery: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[-3200, -3000, -2950, -1500, -600, -450, -300].map((x, k) => (
      <Tree key={x} x={x} s={0.8 + (k % 3) * 0.15} />
    ))}
    <Aqueduct t={t} />
    <Camp />
    <Hill />
    {HOUSES.map((h, i) => (
      <HouseShape key={i} h={h} t={t} i={i} />
    ))}
    <Church t={t} />
  </g>
);

/* ------------------------------------------------------------------ sky */
export const Sky: React.FC<{ t: number }> = ({ t }) => {
  const n = inv(42, 43, t) * (1 - inv(57.5, 59, t));
  const dawnSun = inv(59, 70, t);
  const fireSun = inv(27, 30, t) * (1 - inv(41, 42, t));
  const day = (t < 26.5 ? 1 : 0) + inv(70, 74, t);
  return (
    <g>
      <defs>
        <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop(t)} />
          <stop offset="1" stopColor={skyBot(t)} />
        </linearGradient>
        <radialGradient id="wsun">
          <stop offset="0" stopColor="#fff6c8" stopOpacity={0.9} />
          <stop offset="1" stopColor="#fff6c8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="fireGlow">
          <stop offset="0" stopColor="#ffb040" stopOpacity={0.9} />
          <stop offset="1" stopColor="#ff5a1a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#wsky)" />
      {n > 0 &&
        Array.from({ length: 50 }, (_, i) => (
          <circle key={i} cx={rand(i) * 1080} cy={rand(i + 50) * 1000} r={1.5 + rand(i + 9) * 2.5} fill="#fff" opacity={n * (0.5 + 0.5 * Math.sin(t * 3 + i))} />
        ))}
      {n > 0 && (
        <g opacity={n}>
          <circle cx={830} cy={720} r={150} fill="url(#wsun)" opacity={0.5} />
          <circle cx={830} cy={720} r={64} fill="#f4f0dc" stroke={INK} strokeWidth={5} />
          <circle cx={810} cy={705} r={12} fill="#d8d2b8" />
          <circle cx={850} cy={740} r={8} fill="#d8d2b8" />
        </g>
      )}
      {day > 0 && t < 30 && (
        <g opacity={Math.min(1, day) * (1 - dustAt(t) * 1.6)}>
          <circle cx={860} cy={760} r={170} fill="url(#wsun)" />
          <circle cx={860} cy={760} r={66} fill="#fff1a8" stroke={INK} strokeWidth={5} />
        </g>
      )}
      {fireSun > 0 && <circle cx={260} cy={820} r={70} fill="#ff6a3a" opacity={fireSun * 0.8} />}
      {dawnSun > 0 && t >= 58 && (
        <g opacity={Math.min(1, inv(59, 61, t))}>
          <circle cx={300} cy={lerp(1150, 700, dawnSun)} r={190} fill="url(#wsun)" />
          <circle cx={300} cy={lerp(1150, 700, dawnSun)} r={74} fill="#ffd36a" stroke={INK} strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

/** Far bank of the Tagus / distant hills (screen space with parallax). */
export const FarHills: React.FC<{ cx: number; cy: number; z: number }> = ({ cx, cy, z }) => {
  const off = -cx * 0.22 * z;
  const y0 = 1290 - (cy - 1150) * 0.3 * z;
  const d = Array.from({ length: 30 }, (_, i) => {
    const x = i * 160;
    return `L${x} ${y0 - 60 - 70 * rand(i * 2.3)}`;
  }).join(" ");
  return (
    <g transform={`translate(${(off % 1600) - 1600} 0)`}>
      {[0, 1].map((k) => (
        <path key={k} transform={`translate(${k * 4800} 0)`} d={`M0 1920 L0 ${y0} ${d} L4800 ${y0} L4800 1920 Z`} fill="#8fa8b8" opacity={0.75} />
      ))}
    </g>
  );
};

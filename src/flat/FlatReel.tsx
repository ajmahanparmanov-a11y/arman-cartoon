import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { GlowDefs } from "../reel/Characters";
import { fontsReady } from "../reel/fonts";
import { monotone, wobble } from "../reel/math";
import { Beam, Darkness, Light } from "../night/House";
import { Block, CANDLES, CEIL, City, Flat, STAIR_LAMP, Sky, WIN_X, X_L, X_R } from "./Apartment";
import { Cast, castAt, handOf } from "./cast";
import { Peephole, TextLayer } from "./Hud";
import { EV, FPS, LE, S, clockAt, darkness } from "./time";

/* ------------------------------------------------------------------ camera */
const KEYS: [number, number, number, number][] = [
  [0, -430, -380, 0.27],
  [4.5, -430, -380, 0.29],
  [10.4, -350, -330, 0.5],
  // intro
  [10.5, -1250, -300, 0.95],
  [12.0, -1300, -300, 0.95],
  [13.0, -1620, -300, 0.88],
  [16.9, -1600, -300, 0.92],
  [17.1, -800, -300, 0.8],
  [20.9, -790, -300, 0.84],
  [21.0, -830, -330, 1.3],
  [23.2, -830, -340, 1.48],
  // rule 1
  [23.3, -900, -300, 0.82],
  [25.5, -980, -300, 0.88],
  [27.0, -1100, -300, 1.08],
  [29.4, -1100, -300, 1.12],
  [29.5, -380, -320, 0.68],
  [33.4, -330, -320, 0.74],
  // rule 2
  [33.5, -100, -300, 0.82],
  [38.6, -60, -300, 0.9],
  [38.7, -440, -320, 1.15],
  [39.9, -440, -320, 1.22],
  [40.0, -150, 2344, 0.273],
  [42.3, -150, 2250, 0.285],
  [42.4, -520, -300, 1.0],
  [46.4, -520, -300, 1.06],
  // rule 3
  [46.5, -1250, -300, 0.88],
  [47.3, -1250, -300, 0.92],
  [47.4, -1520, -330, 1.3],
  [49.9, -1520, -330, 1.38],
  [50.0, -950, -300, 0.95],
  [56.4, -1000, -300, 1.0],
  [58.9, -1350, -300, 0.78],
  // rule 4
  [59.0, 0, -300, 0.88],
  [65.4, 20, -300, 0.92],
  [65.5, -60, -330, 1.3],
  [67.2, -60, -330, 1.36],
  [67.3, -1500, -300, 0.74],
  [70.4, -1450, -300, 0.78],
  // rule 5
  [70.5, 250, -300, 0.66],
  [76.8, 300, -300, 0.7],
  [76.9, 1150, -320, 1.05],
  [78.5, 1150, -330, 1.15],
  [78.6, 650, -300, 0.64],
  [82.1, 650, -300, 0.66],
  [82.2, 700, -300, 0.72],
  [83.6, -900, -300, 0.8],
  [85.2, -1000, -300, 0.88],
  [86.2, -1000, -320, 1.02],
  [89.4, -1000, -320, 1.06],
  [92.0, -1250, -300, 0.84],
  [95.9, -1350, -300, 0.76],
  // rule 6
  [96.0, -250, -300, 0.78],
  [101.3, -200, -300, 0.82],
  [105.4, -100, -300, 0.68],
  // dawn
  [105.5, -430, -380, 0.29],
  [109.7, -380, -350, 0.36],
  [109.8, -250, -300, 0.95],
  [112.8, -230, -300, 1.0],
  [112.9, -330, -330, 1.4],
  [115.0, -330, -340, 1.5],
  [115.1, -300, -300, 0.62],
  [122.0, -300, -300, 0.66],
];
const cx = monotone(KEYS.map((k) => [k[0], k[1]]));
const cy = monotone(KEYS.map((k) => [k[0], k[2]]));
const cz = monotone(KEYS.map((k) => [k[0], k[3]]));
const CUTS = [10.5, 17.1, 21.0, 23.3, 29.5, 33.5, 38.7, 40.0, 42.4, 46.5, 47.4, 50.0, 59.0, 65.5, 67.3, 70.5, 76.9, 78.6, 82.2, 96.0, 105.5, 109.8, 112.9, 115.1];
const segCam = (t: number) => {
  let a = -1e9;
  let b = 1e9;
  for (const c of CUTS) {
    if (c <= t) a = Math.max(a, c);
    else b = Math.min(b, c);
  }
  const tt = Math.min(Math.max(t, a), b - 1e-3);
  return { x: cx(tt), y: cy(tt), z: cz(tt) };
};

const PIVOT = 1060;
const BANGS = [0.4, 1.2, 2.0, 3.1, 4.0, 5.3, 6.5, 8.0, 9.6].map((d) => S.reveal + d);

const shakeAt = (t: number) => {
  const hits: [number, number][] = [
    [EV.knock1, 8],
    [EV.boom, 26],
    [EV.knock2, 14],
    [EV.knock2 + 0.3, 12],
    [EV.knock2 + 0.6, 12],
    [EV.tackle, 20],
    ...BANGS.map((b) => [b, 10] as [number, number]),
  ];
  let s = 0;
  for (const [t0, a] of hits) s += wobble(t, t0, 9, 7) * a;
  return s;
};

const Vignette: React.FC<{ a: number }> = ({ a }) => (
  <g>
    <defs>
      <radialGradient id="fvig" cx="50%" cy="50%" r="72%">
        <stop offset="0.55" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={a} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#fvig)" />
  </g>
);

/** Explosion glow outside the window (rule 1). */
const Boom: React.FC<{ t: number }> = ({ t }) => {
  const k = (t - EV.boom) / 2.2;
  if (k < 0 || k > 1) return null;
  return (
    <g clipPath="url(#boomclip)">
      <clipPath id="boomclip">
        <rect x={WIN_X - 164} y={-494} width={328} height={278} />
      </clipPath>
      <circle cx={WIN_X + 60} cy={-330} r={180 + 160 * k} fill="#ff9a3a" opacity={0.7 * (1 - k)} />
      <circle cx={WIN_X + 60} cy={-330} r={80 + 60 * k} fill="#fff0a0" opacity={0.8 * (1 - k)} />
    </g>
  );
};

export const FlatReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => continueRender(handle));
  }, [handle]);

  const cam = segCam(t);
  const sh = shakeAt(t);
  const hhmm = clockAt(t);
  const chars = castAt(t);
  const d = darkness(t);

  const lights: Light[] = [];
  const candleOn = t > EV.lightOff - 0.2 && t < S.dawn + 1;
  const candleR = t > S.rule5 ? 240 : 330;
  if (candleOn) for (const c of CANDLES) lights.push({ x: c.x, y: c.y - 80, r: candleR + 10 * Math.sin(t * 9 + c.x) });
  const flick = Math.sin(t * 13) * Math.sin(t * 3.1) > 0.85 ? 0.3 : 0.9;
  lights.push({ x: STAIR_LAMP.x, y: STAIR_LAMP.y + 40, r: 340, a: flick });
  const beams: { x: number; y: number; dir: number; len: number; spread: number; a: number }[] = [];
  let phone: { x: number; y: number } | null = null;
  for (const c of chars) {
    if (c.key === "lena" && t > EV.torchOn && t < S.rule6) {
      const h = handOf(c);
      lights.push({ x: h.x, y: h.y, r: 120, cone: { dir: h.dir, len: 1100, spread: 230 } });
      beams.push({ x: h.x, y: h.y, dir: h.dir, len: 1100, spread: 230, a: 0.3 });
    }
    if (c.key === "valera" && t > EV.buzz && t < LE("l4") + 0.3) {
      phone = handOf(c);
      lights.push({ x: phone.x, y: phone.y, r: 260 });
    }
    if (c.key === "thug2" && c.handItem && c.y < 100) {
      const h = handOf(c);
      lights.push({ x: h.x, y: h.y, r: 90, cone: { dir: h.dir, len: 700, spread: 180 } });
      beams.push({ x: h.x, y: h.y, dir: h.dir, len: 700, spread: 180, a: 0.35 });
    }
  }

  const world = `translate(${540 + sh} ${PIVOT + sh * 0.4}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;
  const box = { x0: X_L - 40, x1: X_R + 40, y0: -CEIL - 44, y1: 40 };

  return (
    <AbsoluteFill style={{ backgroundColor: "#05060f" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <GlowDefs />
        <g transform={world}>
          <Sky t={t} />
          <City t={t} />
          <Block t={t} />
          <Flat t={t} hhmm={hhmm} />
          <Boom t={t} />
          <Cast chars={chars.filter((c) => (c.y ?? 0) < 1000)} />
          <Darkness d={d} lights={lights} box={box} id="fmask" />
          {beams.map((b, i) => (
            <Beam key={i} {...b} />
          ))}
          {phone && <circle cx={phone.x} cy={phone.y} r={70} fill="#9ad8ff" opacity={0.4} />}
          {/* yard gang + their torches, outside the darkness box */}
          <Cast chars={chars.filter((c) => (c.y ?? 0) >= 1000)} />
          {chars
            .filter((c) => (c.y ?? 0) >= 1000 && c.handItem)
            .map((c) => {
              const h = handOf(c);
              return <Beam key={c.key} x={h.x} y={h.y} dir={h.dir} len={2400} spread={260} a={0.3} />;
            })}
        </g>
        <Vignette a={d > 0.5 ? 0.85 : 0.5} />
      </svg>
      <Peephole t={t} />
      <AbsoluteFill>
        <TextLayer t={t} hhmm={hhmm} />
      </AbsoluteFill>
      {withAudio && <Audio src={staticFile("audio/flat.wav")} />}
    </AbsoluteFill>
  );
};

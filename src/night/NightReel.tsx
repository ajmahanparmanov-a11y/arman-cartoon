import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { GlowDefs } from "../reel/Characters";
import { fontsReady } from "../reel/fonts";
import { clamp, inv, monotone, wobble } from "../reel/math";
import { Cast, Ch, SneakArm, WindowFace, ZINA_X, castAt, handOf } from "./cast";
import { Beam, City, Cups, Darkness, HouseBack, Light, Police, Sky, Street } from "./House";
import { TextLayer } from "./Hud";
import { EV, FPS, LS, S, clockAt, darkness } from "./time";

/* ------------------------------------------------------------------ camera */
const KEYS: [number, number, number, number][] = [
  [0, 0, -900, 0.36],
  [5.0, 0, -820, 0.42],
  [9.5, -300, -520, 0.56],
  [11.3, -1000, -320, 0.85],
  [11.9, -1250, -280, 1.0],
  [15.9, -1260, -280, 1.0],
  [16.6, 330, -260, 1.05],
  [19.1, 330, -260, 1.05],
  [19.8, -310, -280, 1.25],
  [22.5, -300, -280, 1.25],
  [23.2, 170, -270, 1.05],
  [26.5, 170, -270, 1.0],
  [27.1, -330, -280, 1.05],
  [28.6, -250, -280, 0.98],
  [29.0, -1520, -300, 0.62],
  [33.8, -1540, -300, 0.68],
  [37.0, -1560, -300, 0.76],
  [38.9, -1350, -300, 0.72],
  [39.35, 60, -330, 1.3],
  [40.6, 60, -330, 1.38],
  [40.8, 1150, -280, 0.95],
  [44.6, 1230, -280, 0.95],
  [46.8, 1360, -300, 1.2],
  [49.3, 1370, -300, 1.28],
  [49.5, 60, -300, 0.68],
  [54.6, 60, -300, 0.72],
  [57.5, 90, -300, 0.78],
  [62.6, 0, -300, 0.72],
  [62.8, -200, -290, 0.76],
  [64.8, -150, -290, 0.8],
  [66.2, -700, -290, 1.0],
  [70.5, -720, -290, 1.0],
  [71.3, -560, -290, 0.86],
  [75.4, -560, -290, 0.9],
  [75.6, 1150, -290, 0.95],
  [79.3, 1170, -290, 0.95],
  [79.9, 1150, -440, 1.8],
  [80.9, 1150, -440, 1.85],
  [81.4, 1060, -290, 1.0],
  [83.9, 1100, -290, 1.0],
  [84.6, 1010, -330, 1.3],
  [87.2, 1010, -330, 1.34],
  [88.0, 1150, -290, 1.0],
  [90.5, 900, -290, 1.0],
  [90.6, -1250, -220, 0.8],
  [95.4, -1180, -220, 0.8],
  [96.0, -1050, -200, 0.78],
  [99.2, -1050, -120, 0.72],
  [100.4, -1080, 0, 0.72],
  [103.8, -1000, -80, 0.76],
  [104.0, -700, -900, 0.42],
  [107.0, -900, -700, 0.48],
  [107.8, -900, -200, 0.85],
  [112.9, -900, -200, 0.9],
];
const cx = monotone(KEYS.map((k) => [k[0], k[1]]));
const cy = monotone(KEYS.map((k) => [k[0], k[2]]));
const cz = monotone(KEYS.map((k) => [k[0], k[3]]));
/** Scene starts are hard cuts: sample each segment from its own keys only. */
const CUTS = [S.intro, S.knock, 39.35, S.backdoor, S.suspect, S.dark, S.tea, 79.9, 81.4, S.trap, S.dawn, 107.8];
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

const shakeAt = (t: number) => {
  const hits: [number, number][] = [
    [EV.knock, 14],
    [EV.knock + 0.3, 12],
    [EV.knock + 0.6, 12],
    [EV.windowScare, 18],
    [EV.doorSlam, 22],
    [EV.genOff, 8],
    [EV.doorBurst, 30],
    [EV.fall + 0.45, 34],
    [EV.hatchShut, 18],
  ];
  let s = 0;
  for (const [t0, a] of hits) s += wobble(t, t0, 9, 7) * a;
  return s;
};

const Vignette: React.FC<{ a: number }> = ({ a }) => (
  <g>
    <defs>
      <radialGradient id="nvig" cx="50%" cy="50%" r="72%">
        <stop offset="0.55" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={a} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#nvig)" />
  </g>
);

export const NightReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => continueRender(handle));
  }, [handle]);

  const flash = t >= EV.flashback && t < EV.endCard;
  const tw = flash ? 20.3 + (t - EV.flashback) * 0.3 : t;
  let cam = segCam(t);
  if (flash) {
    const k = clamp(inv(EV.flashback, EV.endCard, t));
    cam = { x: ZINA_X + 20, y: -300, z: 1.9 + 0.5 * k };
  }
  if (t >= EV.endCard) cam = { x: 0, y: -500, z: 0.5 };
  const sh = shakeAt(t);
  const hhmm = clockAt(tw);
  const chars = castAt(tw);
  const d = darkness(tw);

  // lights in the dark
  const lights: Light[] = [];
  let maxTorch: { x: number; y: number; dir: number } | null = null;
  let phone: { x: number; y: number } | null = null;
  for (const c of chars) {
    if (c.key === "max" && tw > EV.torchOn && tw < EV.tieUp) {
      maxTorch = handOf(c);
      const h = maxTorch;
      lights.push({ x: h.x, y: h.y, r: 120, cone: { dir: h.dir, len: 900, spread: 260 } });
    }
    if (c.key === "gosha" && tw > EV.gosha && tw < EV.tieUp) lights.push({ x: c.x, y: c.y - 280, r: 260 });
    if (c.key === "gosha" && tw > EV.genOff && tw < EV.gosha) {
      phone = handOf(c);
      lights.push({ x: phone.x, y: phone.y, r: 230 });
    }
  }
  lights.push({ x: 60, y: -360, r: 260, a: 0.55 }); // window moonlight

  const outsideTorches = (c: Ch) => (c.key === "thug1" || c.key === "thug2") && c.handItem;

  const world = `translate(${540 + sh} ${PIVOT + sh * 0.4}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;
  const desat = flash ? "grayscale(0.75) sepia(0.35) contrast(1.1)" : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#05060f" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: desat }}>
        <GlowDefs />
        <g transform={world}>
          <Sky t={tw} />
          <City t={tw} />
          <Street t={tw} />
          <Police t={tw} />
          <HouseBack t={tw} hhmm={hhmm} winScare={<WindowFace t={tw} />} />
          <Cups t={tw} drunk={clamp(inv(LS("z2") + 0.5, EV.drowsy, tw))} />
          <Cast chars={chars} />
          <SneakArm t={tw} />
          <Darkness d={d} lights={lights} tint={tw > EV.evil && tw < EV.evil + 2.2 ? "#300408" : "#04061a"} />
          {/* emissive */}
          {chars.filter(outsideTorches).map((c) => {
            const h = handOf(c);
            return <Beam key={c.key} x={h.x} y={h.y} dir={h.dir} len={700} spread={200} a={0.4} />;
          })}
          {maxTorch && <Beam x={maxTorch.x} y={maxTorch.y} dir={maxTorch.dir} len={900} spread={260} a={0.35} />}
          {phone && <circle cx={phone.x} cy={phone.y} r={70} fill="#9ad8ff" opacity={0.35} />}
          {/* gang flashlights sweeping the window in the dark */}
          {tw > S.suspect && tw < S.tea && (
            <g clipPath="url(#winclip)">
              <circle cx={60 + Math.sin(tw * 1.3) * 160} cy={-360 + Math.cos(tw * 0.9) * 60} r={90} fill="#fff6c8" opacity={0.25} />
            </g>
          )}
        </g>
        <Vignette a={d > 0.5 ? 0.85 : 0.55} />
      </svg>
      {flash && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <g transform={world}>
            <circle
              cx={ZINA_X + 26}
              cy={-250}
              r={62 + 6 * Math.sin(t * 10)}
              fill="none"
              stroke="#ff2020"
              strokeWidth={9}
              opacity={clamp(inv(EV.flashback + 1.0, EV.flashback + 1.3, t))}
            />
          </g>
        </svg>
      )}
      <AbsoluteFill>
        <TextLayer t={t} hhmm={hhmm} />
      </AbsoluteFill>
      {withAudio && <Audio src={staticFile("audio/night.wav")} />}
    </AbsoluteFill>
  );
};


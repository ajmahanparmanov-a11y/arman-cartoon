import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Figure, GlowDefs } from "../reel/Characters";
import { fontsReady } from "../reel/fonts";
import { clamp, easeIn, easeOut, inv, lerp, monotone, rand } from "../reel/math";
import { TextLayer } from "./Hud";
import {
  Campfire,
  FarHills,
  Fissure,
  Flames,
  Ground,
  River,
  Scenery,
  Sky,
  Smoke,
  Wave,
  dustAt,
  shakeAt,
  worldTint,
} from "./Lisbon";
import { crowdAt, heroAt } from "./people";
import { FINALE_START, FPS, N_BLOCKS, WHEEL, partAt, wheelAngle } from "./time";
import { Wheel } from "./Wheel";

/* ------------------------------------------------------------------ camera */
const KEYS: [number, number, number, number][] = [
  [8.6, 1560, 1150, 1.0],
  [11.3, 1560, 1150, 1.0],
  [17.0, 1500, 1150, 1.06],
  [22.2, 1500, 1150, 1.06],
  [23.0, 1100, 1150, 1.0],
  [23.5, 2560, 1150, 0.86],
  [24.2, 2520, 1150, 0.86],
  [25.0, 2150, 1150, 0.86],
  [25.55, 470, 712, 1.0],
  [26.0, 480, 712, 1.0],
  [27.3, 1150, 1000, 0.8],
  [38.2, 1250, 1000, 0.8],
  [38.8, -330, 1150, 1.0],
  [42.0, -520, 1150, 1.0],
  [42.7, 1600, 1150, 0.9],
  [45.9, 1640, 1150, 0.9],
  [46.5, -560, 1150, 1.0],
  [54.2, -580, 1150, 1.0],
  [54.8, -700, 1150, 1.05],
  [58.0, -710, 1150, 1.05],
  [58.8, 1750, 1150, 0.95],
  [70.2, 1860, 1150, 0.95],
  [70.8, -2300, 1150, 1.0],
  [74.0, -2330, 1150, 1.0],
  [77.0, -2350, 1150, 0.88],
  [84.0, -2360, 1150, 0.86],
];
const cx = monotone(KEYS.map((k) => [k[0], k[1]]));
const cy = monotone(KEYS.map((k) => [k[0], k[2]]));
const cz = monotone(KEYS.map((k) => [k[0], k[3]]));
const cam = (t: number) => ({ x: cx(t), y: cy(t), z: cz(t) });

const WorldFilter: React.FC<{ id: string; tint?: string; bx: number; by: number }> = ({ id, tint, bx, by }) => {
  const h = tint ? parseInt(tint.slice(1), 16) : 0xffffff;
  const r = ((h >> 16) & 255) / 255;
  const g = ((h >> 8) & 255) / 255;
  const b = (h & 255) / 255;
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-60} y={-60} width={1200} height={2040} colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={`${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`} />
      {bx > 0.4 || by > 0.4 ? <feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /> : null}
    </filter>
  );
};

const IntroBack: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <g opacity={a}>
    <defs>
      <radialGradient id="ibg" cx="50%" cy="46%" r="70%">
        <stop offset="0" stopColor="#5a2a7a" />
        <stop offset="1" stopColor="#140a24" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#ibg)" />
    <g transform={`translate(540 900) rotate(${t * 12})`} opacity={0.16}>
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M0 0 L-90 -1400 L90 -1400 Z" fill="#ffd36a" transform={`rotate(${i * 22.5})`} />
      ))}
    </g>
    {Array.from({ length: 30 }, (_, i) => {
      const life = (t * 0.25 + rand(i)) % 1;
      return <circle key={i} cx={rand(i + 7) * 1080} cy={1920 - life * 2100} r={3 + rand(i + 3) * 5} fill="#ffd36a" opacity={0.6 * Math.sin(Math.PI * life)} />;
    })}
  </g>
);

export const WheelReel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => continueRender(handle));
  }, [handle]);

  const t = frame / FPS;
  const { k, L } = partAt(t);
  const c = cam(t);
  const c1 = cam(t + 0.5 / FPS);
  const c0 = cam(t - 0.5 / FPS);
  const bx = Math.min(44, Math.abs(c1.x - c0.x) * c.z * 0.45);
  const by = Math.min(30, Math.abs(c1.y - c0.y) * c.z * 0.45);
  const [shx, shy] = shakeAt(t);
  const worldT = `translate(${540 + shx} ${1150 + shy}) scale(${c.z}) translate(${-c.x} ${-c.y})`;

  // intro wheel
  const angle = wheelAngle(t);
  const speed = (wheelAngle(t + 0.5 / FPS) - wheelAngle(t - 0.5 / FPS)) * FPS;
  const portal = easeIn(inv(7.7, 8.6, t));
  const worldA = inv(8.35, 8.7, t);
  const flash = Math.max(0, 1 - Math.abs(t - 8.55) / 0.2);
  const landedHi = inv(5.8, 6.0, t) * (0.6 + 0.4 * Math.sin(t * 18));

  // finale wheel teaser
  const fl = t - FINALE_START;
  const wheel2 = easeOut(inv(5.6, 6.2, fl));
  const hi2 = inv(9.6, 9.8, fl) * (0.6 + 0.4 * Math.sin(t * 18));

  const dim = k >= 1 && k <= N_BLOCKS ? 0.5 * inv(6.9, 7.3, L) * (1 - inv(12.2, 12.6, L)) : 0;
  const actors = [...crowdAt(t), ...[heroAt(t)].filter(Boolean)].sort((a, b) => (a!.y as number) - (b!.y as number));

  const audio = withAudio ? <Audio src={staticFile("audio/wheel.wav")} /> : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {audio}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <GlowDefs />
        <defs>
          <WorldFilter id="wf" tint={worldTint(t)} bx={bx} by={by} />
          <WorldFilter id="wfE" bx={bx} by={by} />
          <radialGradient id="vig" cx="50%" cy="50%" r="75%">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.55} />
          </radialGradient>
        </defs>

        {worldA > 0 && (
          <g opacity={worldA}>
            <Sky t={t} />
            <g filter="url(#wf)">
              <FarHills cx={c.x} cy={c.y} z={c.z} />
              <g transform={worldT}>
                <Scenery t={t} />
                <Ground />
                <River t={t} />
                <Fissure t={t} />
                {actors.map((a) => (
                  <Figure {...a!} key={a!.key} />
                ))}
                <Wave t={t} />
              </g>
            </g>
            <g filter="url(#wfE)">
              <g transform={worldT}>
                <Flames t={t} />
                <Campfire t={t} />
                <Smoke t={t} />
              </g>
            </g>
            <rect width={1080} height={1920} fill="#d8c8a4" opacity={dustAt(t)} />
            <rect width={1080} height={1920} fill="#5a3020" opacity={0.18 * inv(27, 30, t) * (1 - inv(41.5, 42.5, t))} />
            <rect width={1080} height={1920} fill="#0a0a14" opacity={dim} />
            <rect width={1080} height={1920} fill="url(#vig)" />
          </g>
        )}

        {/* intro: the wheel */}
        {t < 8.7 && (
          <g>
            <IntroBack t={t} a={1 - worldA} />
            <g transform={`translate(540 960) scale(${lerp(1, 9, portal)}) rotate(${portal * 200})`} opacity={1 - inv(8.3, 8.6, t)}>
              <Wheel angle={angle} speed={t < 7.7 ? speed : 0} highlight={t > 5.8 ? 2 : -1} hi={landedHi} />
            </g>
            {portal > 0 &&
              [0, 1, 2, 3].map((i) => (
                <circle key={i} cx={540} cy={960} r={lerp(20, 1400, clamp(portal * 1.4 - i * 0.15))} fill="none" stroke="#ffd36a" strokeWidth={30} opacity={0.5 * (1 - portal)} />
              ))}
          </g>
        )}
        {flash > 0 && <rect width={1080} height={1920} fill="#fff8e0" opacity={flash} />}

        {/* finale: the wheel spins again */}
        {wheel2 > 0 && (
          <g>
            <rect width={1080} height={1920} fill="#140a24" opacity={0.88 * wheel2} />
            <g transform={`translate(540 ${lerp(2500, 960, wheel2)})`}>
              <Wheel angle={angle} speed={speed} highlight={fl > 9.6 ? WHEEL.length - 1 : -1} hi={hi2} />
            </g>
          </g>
        )}
      </svg>
      <TextLayer t={t} />
    </AbsoluteFill>
  );
};

import React from "react";
import { INK } from "./Characters";
import { GAP, N_RULES, PIVOT_Y, clamp, inv, mix, rand, sceneStart, stationX } from "./math";
import { moon, night, skyBot, skyTop, sun } from "./tod";

export type Cam = {
  x: number;
  y: number;
  zoom: number;
  rot: number;
  shx: number;
  shy: number;
  vx: number;
  t: number;
  tint: string;
};

const WORLD_MIN = -1600;
const WORLD_MAX = (N_RULES + 1) * GAP + 1600;

/** Group transform for a parallax layer. */
export const layerTransform = (c: Cam, p: number, py: number) => {
  const zl = 1 + (c.zoom - 1) * Math.max(p, 0.15);
  return `translate(${540 + c.shx * p} ${PIVOT_Y + c.shy * p}) rotate(${c.rot * Math.min(1, p + 0.3)}) scale(${zl}) translate(${-c.x * p} ${-PIVOT_Y - c.y * py})`;
};

const hexToRgb = (h: string) => {
  const v = parseInt(h.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
};

/** Filter: colour tint (multiply) + directional motion blur + optional depth blur. */
export const LayerFilter: React.FC<{ id: string; tint?: string; blurX: number; blurY?: number; dof?: number }> = ({
  id,
  tint,
  blurX,
  blurY = 0,
  dof = 0,
}) => {
  const [r, g, b] = tint ? hexToRgb(tint) : [1, 1, 1];
  const bx = Math.sqrt(blurX * blurX + dof * dof);
  const by = Math.sqrt(blurY * blurY + dof * dof);
  return (
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={`${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`} result="tinted" />
      {bx > 0.3 || by > 0.3 ? <feGaussianBlur in="tinted" stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} /> : null}
    </filter>
  );
};

/* ------------------------------------------------------------------ */
/* Procedural city data (deterministic)                                */
/* ------------------------------------------------------------------ */

type FarB = { x: number; w: number; h: number; broken: number; antenna: boolean; seed: number };
const FAR: FarB[] = [];
{
  let x = WORLD_MIN * 0.12 - 800;
  let i = 0;
  while (x < WORLD_MAX * 0.12 + 900) {
    const w = 70 + rand(i * 3.1) * 150;
    FAR.push({ x, w, h: 180 + rand(i * 7.7) * 460, broken: rand(i * 1.9), antenna: rand(i * 5.3) > 0.7, seed: i });
    x += w * (0.75 + rand(i * 2.2) * 0.4);
    i++;
  }
}

type MidB = { x: number; w: number; h: number; color: string; floors: number; cols: number; seed: number; roof: number };
const MID_COLORS = ["#c96b4f", "#d9a65a", "#7f9a8c", "#9a7fb0", "#b8836a", "#6f8fb0", "#c9b38a", "#8a9a5b"];
const MID: MidB[] = [];
{
  let x = WORLD_MIN * 0.45 - 600;
  let i = 0;
  while (x < WORLD_MAX * 0.45 + 900) {
    const w = 190 + rand(i * 4.4) * 180;
    const floors = 3 + Math.floor(rand(i * 8.1) * 5);
    MID.push({
      x,
      w,
      h: floors * 92 + 40,
      color: MID_COLORS[Math.floor(rand(i * 9.9) * MID_COLORS.length)],
      floors,
      cols: Math.max(2, Math.floor(w / 70)),
      seed: i,
      roof: rand(i * 6.6),
    });
    x += w + 10 + rand(i * 3.3) * 60;
    i++;
  }
}

type Deb = { x: number; kind: number; s: number; seed: number };
const STREET: Deb[] = [];
for (let x = WORLD_MIN; x < WORLD_MAX; x += 260 + rand(x) * 300) {
  STREET.push({ x, kind: Math.floor(rand(x * 1.7) * 5), s: 0.8 + rand(x * 2.9) * 0.5, seed: x });
}
const FG: Deb[] = [];
for (let x = WORLD_MIN * 1.6; x < WORLD_MAX * 1.6; x += 380 + rand(x * 0.3) * 520) {
  FG.push({ x, kind: Math.floor(rand(x * 0.77) * 4), s: 0.9 + rand(x * 1.3) * 0.6, seed: x });
}

const visible = (cx: number, x: number, w: number, zoom: number) => {
  const half = 540 / zoom + 260;
  return x + w > cx - half && x < cx + half;
};

/* ------------------------------------------------------------------ */
/* Horror: windows that wake up, eyes across the city                  */
/* ------------------------------------------------------------------ */

/** The moon turns blood red after the lightning in rule 8 and stays red through the night. */
export const bloodMoon = (t: number) => inv(52.6, 53.4, t);

/** Visibility of a zombie face in a mid-layer window (x in mid-layer coordinates). */
export const windowEyes = (t: number, x: number, r: number) => {
  const wave = (scene: number, delay: number, worldX: number, speed: number, share: number) => {
    const L = t - sceneStart(scene);
    if (L < 0 || L > 6.2 || r < 1 - share) return 0;
    const cx = stationX(scene) * 0.45 + worldX * 0.45;
    const t0 = delay + Math.abs(x - cx) / speed;
    return clamp((L - t0) * 6) * (1 - inv(5.7, 6.0, L));
  };
  return Math.max(wave(1, 2.4, 210, 650, 0.45), wave(8, 2.65, 100, 900, 0.55));
};

type EyeDot = { x: number; y: number; s: number; seed: number };
const CITY_EYES: EyeDot[] = Array.from({ length: 420 }).map((_, i) => ({
  x: WORLD_MIN * 0.12 - 600 + rand(i * 2.7) * (WORLD_MAX * 0.12 + 1800 - WORLD_MIN * 0.12),
  y: 1180 + rand(i * 5.9) * 230,
  s: 0.6 + rand(i * 1.1) * 0.8,
  seed: i,
}));

/** Pairs of eyes all over the far city (intro after the lightning, and fading at dawn in rule 10). */
export const CityEyes: React.FC<{ c: Cam }> = ({ c }) => {
  const t = c.t;
  const L10 = t - sceneStart(N_RULES);
  let base = 0;
  let mode: "intro" | "dawn" | null = null;
  if (t > 1.6 && t < 8) {
    base = 1;
    mode = "intro";
  } else if (L10 > -0.5 && L10 < 3.4) {
    base = 1;
    mode = "dawn";
  }
  if (!mode) return null;
  const cx = c.x * 0.12;
  return (
    <g>
      {CITY_EYES.filter((e) => Math.abs(e.x - cx) < 760).map((e) => {
        const r = rand(e.seed * 3.3);
        let v = base;
        if (mode === "intro") v *= clamp((t - 1.65 - r * 1.6) * 5);
        else v *= 1 - clamp((L10 - 0.6 - r * 2.4) * 5);
        if (v < 0.02) return null;
        const blink = Math.sin(t * 1.7 + e.seed) > 0.97 ? 0.1 : 1;
        const col = mode === "intro" ? "#ff4a2a" : "#d8ff4a";
        return (
          <g key={e.seed} opacity={v} transform={`translate(${e.x} ${e.y}) scale(${e.s})`}>
            <circle cx={0} cy={0} r={16} fill={col} opacity={0.18} />
            <ellipse cx={-6} cy={0} rx={3.6} ry={3.6 * blink} fill={col} />
            <ellipse cx={6} cy={0} rx={3} ry={3 * blink} fill={col} />
          </g>
        );
      })}
    </g>
  );
};

export const Sky: React.FC<{ t: number; camY: number }> = ({ t, camY }) => {
  const top = skyTop(t);
  const bot = skyBot(t);
  const n = night(t);
  const s = sun(t);
  const m = moon(t);
  const dy = -camY * 0.12;
  return (
    <g>
      <defs>
        <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.72" stopColor={bot} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
        <radialGradient id="sunglow">
          <stop offset="0" stopColor={s.glow} stopOpacity={0.75} />
          <stop offset="1" stopColor={s.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="moonglow">
          <stop offset="0" stopColor="#b9c6ff" stopOpacity={0.5} />
          <stop offset="1" stopColor="#b9c6ff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-200} y={-400} width={1480} height={2720} fill="url(#skyg)" />
      <g opacity={n} transform={`translate(0 ${dy})`}>
        {Array.from({ length: 70 }).map((_, i) => (
          <circle
            key={i}
            cx={rand(i * 3.3) * 1080}
            cy={rand(i * 5.1) * 1100 - 200}
            r={1.5 + rand(i * 2.2) * 2.5}
            fill="#ffffff"
            opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))}
          />
        ))}
      </g>
      {s.visible > 0 && (
        <g opacity={s.visible} transform={`translate(0 ${dy})`}>
          <circle cx={s.x} cy={s.y} r={s.r * 3.2} fill="url(#sunglow)" />
          {t > 62 && (
            <g transform={`translate(${s.x} ${s.y}) rotate(${t * 12})`} opacity={0.35}>
              {Array.from({ length: 14 }).map((_, i) => (
                <path key={i} d={`M0 0 L${-40} ${-1400} L${40} ${-1400} Z`} fill="#fff3c0" transform={`rotate(${(i * 360) / 14})`} />
              ))}
            </g>
          )}
          <circle cx={s.x} cy={s.y} r={s.r} fill={s.color} />
        </g>
      )}
      {m.visible > 0 && (
        <g opacity={m.visible} transform={`translate(0 ${dy})`}>
          <circle cx={m.x} cy={m.y} r={m.r * 3} fill="url(#moonglow)" />
          <circle cx={m.x} cy={m.y} r={m.r * 3} fill="#ff2a1a" opacity={0.35 * bloodMoon(t)} />
          <circle cx={m.x} cy={m.y} r={m.r} fill={mix("#f2efd8", "#d8261e", bloodMoon(t))} />
          <circle cx={m.x - 22} cy={m.y - 14} r={14} fill="#d8d3b8" />
          <circle cx={m.x + 24} cy={m.y + 20} r={10} fill="#d8d3b8" />
          <circle cx={m.x + 10} cy={m.y - 34} r={7} fill="#d8d3b8" />
        </g>
      )}
      {/* clouds */}
      <g transform={`translate(0 ${dy})`} opacity={0.75 - n * 0.45}>
        {[0, 1, 2, 3].map((i) => {
          const x = ((rand(i * 9) * 1600 + t * (18 + i * 6)) % 1800) - 400;
          const y = 120 + i * 170 + rand(i * 4) * 60;
          const c = mix(bot, "#ffffff", 0.35);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.8 + rand(i) * 0.7})`} fill={c}>
              <ellipse cx={0} cy={0} rx={120} ry={34} />
              <ellipse cx={-50} cy={-18} rx={60} ry={40} />
              <ellipse cx={40} cy={-26} rx={70} ry={48} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

export const FarCity: React.FC<{ c: Cam }> = ({ c }) => {
  const col = mix(skyBot(c.t), "#25202e", 0.62);
  const cx = c.x * 0.12;
  const base = 1420;
  return (
    <g>
      {FAR.filter((b) => visible(cx, b.x, b.w, 1)).map((b) => {
        const top = base - b.h;
        const j = b.broken > 0.55;
        const d = j
          ? `M${b.x} ${base} L${b.x} ${top + 30} L${b.x + b.w * 0.3} ${top} L${b.x + b.w * 0.45} ${top + 50} L${b.x + b.w * 0.7} ${top + 18} L${b.x + b.w} ${top + 70} L${b.x + b.w} ${base} Z`
          : `M${b.x} ${base} L${b.x} ${top} L${b.x + b.w} ${top} L${b.x + b.w} ${base} Z`;
        return (
          <g key={b.seed}>
            <path d={d} fill={col} />
            {b.antenna && !j && <rect x={b.x + b.w / 2 - 3} y={top - 70} width={6} height={70} fill={col} />}
          </g>
        );
      })}
      {/* smoke plumes */}
      {FAR.filter((b, i) => i % 7 === 3 && visible(cx, b.x, b.w, 1)).map((b) => (
        <g key={`s${b.seed}`} opacity={0.5}>
          {Array.from({ length: 9 }).map((_, k) => {
            const life = (c.t * 0.18 + k / 9) % 1;
            return (
              <circle
                key={k}
                cx={b.x + b.w / 2 + Math.sin(life * 5 + k) * 20 + life * 120}
                cy={1420 - b.h - life * 700}
                r={30 + life * 90}
                fill={mix(col, "#000000", 0.25)}
                opacity={(1 - life) * 0.7}
              />
            );
          })}
        </g>
      ))}
    </g>
  );
};

/** Horizon haze between far and mid layers (aerial perspective). */
export const Haze: React.FC<{ t: number; camY: number }> = ({ t, camY }) => {
  const c = skyBot(t);
  const y = 1080 - camY * 0.5;
  return (
    <g>
      <defs>
        <linearGradient id="hazeg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity={0} />
          <stop offset="0.6" stopColor={c} stopOpacity={0.55} />
          <stop offset="1" stopColor={c} stopOpacity={0.1} />
        </linearGradient>
      </defs>
      <rect x={-300} y={y} width={1680} height={420} fill="url(#hazeg)" />
    </g>
  );
};

export const MidCity: React.FC<{ c: Cam; emissive?: boolean }> = ({ c, emissive }) => {
  const cx = c.x * 0.45;
  const base = 1450;
  const n = night(c.t);
  return (
    <g>
      {MID.filter((b) => visible(cx, b.x, b.w, c.zoom)).map((b) => {
        const top = base - b.h;
        const wins: React.ReactNode[] = [];
        for (let f = 0; f < b.floors; f++) {
          for (let k = 0; k < b.cols; k++) {
            const wx = b.x + 22 + k * ((b.w - 44) / b.cols) + 6;
            const wy = top + 40 + f * 92;
            const ww = (b.w - 44) / b.cols - 16;
            const r = rand(b.seed * 31 + f * 7 + k);
            const lit = r > 0.72;
            if (emissive) {
              const ev = windowEyes(c.t, wx + ww / 2, r);
              if (lit && n > 0.01 && ev < 0.01)
                wins.push(
                  <rect key={`${f}-${k}`} x={wx} y={wy} width={ww} height={54} fill="#ffd36b" opacity={n * (0.75 + 0.25 * Math.sin(c.t * 3 + r * 40))} />,
                );
              if (ev > 0.01) {
                const ex = wx + ww / 2;
                const ey = wy + 30;
                const blink = Math.sin(c.t * 2.3 + r * 50) > 0.96 ? 0.15 : 1;
                const col = n > 0.5 ? "#d8ff4a" : "#ff3a2a";
                wins.push(
                  <g key={`e${f}-${k}`} opacity={ev}>
                    <rect x={wx} y={wy} width={ww} height={54} fill="#140608" opacity={0.9} />
                    <circle cx={ex} cy={ey + 12} r={20} fill="#000" />
                    <ellipse cx={ex - 8} cy={ey + 4} rx={5} ry={5 * blink} fill={col} />
                    <ellipse cx={ex + 8} cy={ey + 4} rx={4} ry={4 * blink} fill={col} />
                    <circle cx={ex} cy={ey + 4} r={22} fill={col} opacity={0.18} />
                  </g>,
                );
              }
              continue;
            }
            const boarded = r < 0.12;
            const broken = r > 0.12 && r < 0.22;
            wins.push(
              <g key={`${f}-${k}`}>
                <rect x={wx} y={wy} width={ww} height={54} fill={broken ? "#1d1a26" : "#3b4a63"} stroke={INK} strokeWidth={4} />
                {!broken && <path d={`M${wx + 6} ${wy + 46} L${wx + ww * 0.6} ${wy + 6}`} stroke="#8fb0d0" strokeWidth={5} opacity={0.5} />}
                {broken && <path d={`M${wx} ${wy} L${wx + ww * 0.4} ${wy + 20} L${wx + ww * 0.2} ${wy + 30} L${wx + ww} ${wy + 54}`} stroke="#8fb0d0" strokeWidth={3} fill="none" />}
                {boarded && (
                  <g fill="#a9774a" stroke={INK} strokeWidth={3}>
                    <rect x={wx - 6} y={wy + 8} width={ww + 12} height={12} transform={`rotate(12 ${wx + ww / 2} ${wy + 14})`} />
                    <rect x={wx - 6} y={wy + 32} width={ww + 12} height={12} transform={`rotate(-10 ${wx + ww / 2} ${wy + 38})`} />
                  </g>
                )}
              </g>,
            );
          }
        }
        if (emissive) return <g key={b.seed}>{wins}</g>;
        return (
          <g key={b.seed}>
            <rect x={b.x} y={top} width={b.w} height={b.h + 10} fill={b.color} stroke={INK} strokeWidth={6} />
            <rect x={b.x - 8} y={top - 16} width={b.w + 16} height={22} fill={mix(b.color, "#000000", 0.3)} stroke={INK} strokeWidth={5} />
            <rect x={b.x} y={top + 6} width={b.w} height={14} fill="#000" opacity={0.12} />
            {b.roof > 0.7 && (
              <g transform={`translate(${b.x + b.w * 0.65} ${top - 16})`}>
                <rect x={-4} y={-40} width={8} height={40} fill={INK} />
                <rect x={26} y={-40} width={8} height={40} fill={INK} />
                <rect x={-14} y={-110} width={58} height={74} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={5} />
                <path d="M-18 -110 L15 -140 L48 -110 Z" fill="#6a4028" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              </g>
            )}
            {b.roof < 0.18 && (
              <path d={`M${b.x + 10} ${top + 40} q 30 40 10 90 q -20 40 14 80`} stroke="#1d1a26" strokeWidth={5} fill="none" opacity={0.6} />
            )}
            {wins}
            {/* ground floor shop */}
            <rect x={b.x + 14} y={base - 92} width={b.w - 28} height={92} fill={mix(b.color, "#000000", 0.35)} stroke={INK} strokeWidth={5} />
            <path
              d={`M${b.x + 6} ${base - 104} ${Array.from({ length: 6 })
                .map((_, k) => `L${b.x + 6 + ((k + 0.5) * (b.w - 12)) / 6} ${base - 84} L${b.x + 6 + ((k + 1) * (b.w - 12)) / 6} ${base - 104}`)
                .join(" ")} Z`}
              fill={rand(b.seed) > 0.5 ? "#e05a4a" : "#4aa0e0"}
              stroke={INK}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </g>
  );
};

/** Street base: sidewalk, curb, road (drawn in world coords, parallax 1). */
export const Street: React.FC<{ c: Cam }> = ({ c }) => {
  const x0 = c.x - 1400;
  const x1 = c.x + 1400;
  const lamps: React.ReactNode[] = [];
  const startL = Math.floor(x0 / 760) * 760;
  for (let x = startL; x < x1; x += 760) {
    lamps.push(
      <g key={x} transform={`translate(${x + 200} 0)`}>
        <rect x={-9} y={980} width={18} height={470} fill="#3a3f4a" stroke={INK} strokeWidth={5} />
        <path d="M0 990 Q 0 950 60 950 L 92 950" fill="none" stroke="#3a3f4a" strokeWidth={14} />
        <path d="M0 990 Q 0 950 60 950 L 92 950" fill="none" stroke={INK} strokeWidth={4} opacity={0.4} />
        <path d="M70 944 L120 944 L110 966 L80 966 Z" fill="#ffd36b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>,
    );
  }
  const cracks: React.ReactNode[] = [];
  const startC = Math.floor(x0 / 330) * 330;
  for (let x = startC; x < x1; x += 330) {
    const r = rand(x * 0.37);
    if (r > 0.55)
      cracks.push(
        <path
          key={x}
          d={`M${x} ${1600 + r * 200} l40 -14 l26 18 l50 -20 l30 10`}
          stroke={INK}
          strokeWidth={4}
          fill="none"
          opacity={0.45}
        />,
      );
  }
  const dashes: React.ReactNode[] = [];
  const startD = Math.floor(x0 / 220) * 220;
  for (let x = startD; x < x1; x += 220) dashes.push(<rect key={x} x={x} y={1792} width={120} height={16} rx={6} fill="#e8d36a" opacity={0.85} />);
  return (
    <g>
      {lamps}
      <rect x={x0} y={1440} width={x1 - x0} height={84} fill="#b9b2a6" />
      {Array.from({ length: Math.ceil((x1 - x0) / 120) + 1 }).map((_, k) => {
        const xx = Math.floor(x0 / 120) * 120 + k * 120;
        return <path key={k} d={`M${xx} 1440 L${xx - 20} 1524`} stroke="#8f887c" strokeWidth={4} />;
      })}
      <rect x={x0} y={1440} width={x1 - x0} height={6} fill={INK} opacity={0.6} />
      <rect x={x0} y={1520} width={x1 - x0} height={22} fill="#d6d0c4" stroke={INK} strokeWidth={5} />
      <rect x={x0} y={1542} width={x1 - x0} height={420} fill="#4a4b55" />
      <rect x={x0} y={1542} width={x1 - x0} height={26} fill="#000" opacity={0.18} />
      {dashes}
      {cracks}
      {STREET.filter((d) => d.x > x0 && d.x < x1).map((d) => {
        const y = 1500;
        switch (d.kind) {
          case 0:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y}) scale(${d.s})`}>
                <rect x={-34} y={-62} width={68} height={62} fill="#c28a4f" stroke={INK} strokeWidth={5} />
                <path d="M-34 -42 L34 -42" stroke={INK} strokeWidth={3} />
              </g>
            );
          case 1:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y}) scale(${d.s})`}>
                <ellipse cx={0} cy={-26} rx={30} ry={30} fill="#2b2b30" stroke={INK} strokeWidth={5} />
                <circle cx={0} cy={-26} r={12} fill="#6a6a70" />
              </g>
            );
          case 2:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y}) scale(${d.s})`}>
                <path d="M-40 0 L-30 -70 L30 -70 L40 0 Z" fill="#3e7a4a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <rect x={-36} y={-80} width={72} height={14} rx={5} fill="#2f5c38" stroke={INK} strokeWidth={4} />
              </g>
            );
          default:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y + 10}) scale(${d.s})`}>
                <path d="M-30 0 L-10 -24 L14 -10 L36 -22 L40 0 Z" fill="#9a9285" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              </g>
            );
        }
      })}
    </g>
  );
};

export const Foreground: React.FC<{ c: Cam }> = ({ c }) => {
  const cx = c.x * 1.6;
  return (
    <g>
      {FG.filter((d) => visible(cx, d.x - 150, 300, c.zoom)).map((d) => {
        const y = 1990;
        switch (d.kind) {
          case 0:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y}) scale(${d.s * 1.5})`}>
                <path d="M-40 0 L-20 -90 L20 -90 L40 0 Z" fill="#ff7a1a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <path d="M-30 -40 L30 -40 L26 -60 L-26 -60 Z" fill="#fff" />
                <rect x={-56} y={-10} width={112} height={14} rx={4} fill="#ff7a1a" stroke={INK} strokeWidth={6} />
              </g>
            );
          case 1:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y}) scale(${d.s * 1.6})`} fill="#4f7a2e" stroke={INK} strokeWidth={5} strokeLinejoin="round">
                <path d="M-60 0 L-40 -90 L-24 -10 L-6 -120 L10 -8 L30 -100 L44 -6 L70 -70 L66 0 Z" />
              </g>
            );
          case 2:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y}) scale(${d.s * 1.5})`}>
                <rect x={-50} y={-130} width={100} height={130} rx={10} fill="#3a6aa0" stroke={INK} strokeWidth={6} />
                <rect x={-50} y={-100} width={100} height={12} fill="#2a4a70" />
                <rect x={-50} y={-50} width={100} height={12} fill="#2a4a70" />
              </g>
            );
          default:
            return (
              <g key={d.seed} transform={`translate(${d.x} ${y}) scale(${d.s * 1.4})`} fill="#a89a88" stroke={INK} strokeWidth={5} strokeLinejoin="round">
                <path d="M-70 0 L-50 -50 L-10 -36 L10 -70 L50 -40 L74 0 Z" />
              </g>
            );
        }
      })}
    </g>
  );
};

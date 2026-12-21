import React from "react";
import { INK } from "./Characters";
import { clamp, easeInOut, easeOutBack, inv, lerp, rand, sceneStart, spring } from "./math";
import { lampOff } from "./scenes";
import { sun } from "./tod";

type P = [number, number];
const polyLen = (pts: P[]) => {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
};
const pointAt = (pts: P[], d: number): P => {
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg) {
      const k = d / seg;
      return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
    }
    d -= seg;
  }
  return pts[pts.length - 1];
};
const toD = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");

const S: P = [-320, 250];
const GOAL: P = [300, -250];
const ROUTE: P[] = [S, [-385, 120], [-390, -60], [-330, -220], [-190, -300], [0, -318], [170, -300], GOAL];
const ROUTE_LEN = polyLen(ROUTE);
const STRAIGHT: P[] = [S, GOAL];
const STRAIGHT_LEN = polyLen(STRAIGHT);

const ZDOTS = Array.from({ length: 34 }).map((_, i) => {
  const a = rand(i * 1.7) * Math.PI * 2;
  const r = Math.sqrt(rand(i * 3.9)) * 170;
  return [Math.cos(a) * r * 1.15 + 10, Math.sin(a) * r * 0.85 + 10] as P;
});

export const MapOverlay: React.FC<{ L: number }> = ({ L }) => {
  const open = spring(L, 1.15, 1.8, 0.42) * (1 - easeInOut(inv(4.9, 5.35, L)));
  if (open <= 0.01) return null;
  const sx = lerp(0.12, 1, clamp(open)) * (open > 1 ? open : 1);
  const sy = lerp(0.35, 1, clamp(open));
  const line1 = easeInOut(inv(1.8, 2.2, L));
  const cross = spring(L, 2.2, 3, 0.35);
  const route = easeInOut(inv(2.6, 4.3, L));
  const [mx, my] = pointAt(ROUTE, route * ROUTE_LEN);
  const spread = easeInOut(inv(3.5, 4.9, L));
  return (
    <g transform={`translate(540 1235) rotate(${-3 + (1 - clamp(open)) * 8}) scale(${sx} ${sy})`}>
      <defs>
        <mask id="m1">
          <path d={toD(STRAIGHT)} stroke="#fff" strokeWidth={30} fill="none" strokeDasharray={`${line1 * STRAIGHT_LEN} 9999`} />
        </mask>
        <mask id="m2">
          <path d={toD(ROUTE)} stroke="#fff" strokeWidth={34} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${route * ROUTE_LEN} 9999`} />
        </mask>
      </defs>
      <rect x={-462} y={-372} width={924} height={760} rx={10} fill="#000" opacity={0.3} transform="translate(16 18)" />
      <path d="M-462 -380 L462 -380 L470 380 L-470 380 Z" fill="#f1e2b8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[-154, 154].map((x) => (
        <rect key={x} x={x - 2} y={-380} width={4} height={760} fill="#000" opacity={0.08} />
      ))}
      <rect x={-466} y={-2} width={932} height={4} fill="#000" opacity={0.08} />
      {/* river */}
      <path d="M-470 -330 C -200 -200, -260 120, 40 210 S 360 260, 470 360" stroke="#5fb0e8" strokeWidth={34} fill="none" strokeLinecap="round" />
      {/* forest near goal */}
      {Array.from({ length: 11 }).map((_, i) => (
        <g key={i} transform={`translate(${250 + rand(i * 2.1) * 180} ${-320 + rand(i * 4.7) * 150})`}>
          <path d="M0 -40 L28 10 L-28 10 Z" fill="#4f9a4a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}
      {/* city */}
      <path d="M-170 -120 Q -40 -210 120 -150 Q 240 -60 190 90 Q 120 210 -40 190 Q -220 160 -230 20 Q -240 -70 -170 -120 Z" fill="#b5b0a8" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={-150 + (i % 3) * 100 + rand(i) * 20} y={-100 + Math.floor(i / 3) * 90 + rand(i * 2) * 15} width={56} height={44} fill="#8a857c" stroke={INK} strokeWidth={3} />
      ))}
      {/* infection spreads beyond the city and chases the route */}
      <circle cx={10} cy={10} r={180 + spread * 260} fill="#ff2a2a" opacity={0.12 * spread} />
      {ZDOTS.map(([x, y], i) => {
        const k = 1 + spread * (0.8 + rand(i * 9) * 1.4);
        return <circle key={i} cx={x * k + Math.sin(L * 3 + i) * 6} cy={y * k + Math.cos(L * 2.6 + i) * 6} r={10 + 3 * Math.sin(L * 6 + i)} fill="#ff2a2a" stroke={INK} strokeWidth={3} />;
      })}
      {spread > 0 &&
        [-80, -10, 70].map((dx, k) => (
          <rect key={k} x={dx - 9} y={20} width={18} height={30 + spread * (140 + k * 60)} rx={9} fill="#b0101a" opacity={0.9} />
        ))}
      <g transform="translate(0 -6)">
        <rect x={-120} y={-44} width={240} height={70} rx={14} fill="#1d1a26" />
        <text x={0} y={8} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={48} fill="#ff4d4d">
          ГОРОД
        </text>
      </g>
      {/* straight route — crossed out */}
      <g mask="url(#m1)">
        <path d={toD(STRAIGHT)} stroke="#ff2a2a" strokeWidth={12} strokeDasharray="26 18" fill="none" strokeLinecap="round" />
      </g>
      {cross > 0.01 && (
        <g transform={`translate(-10 0) scale(${cross})`}>
          <path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke="#ff2a2a" strokeWidth={34} strokeLinecap="round" />
          <path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke={INK} strokeWidth={34} strokeLinecap="round" opacity={0.15} transform="translate(5 6)" />
        </g>
      )}
      {/* safe route */}
      <g mask="url(#m2)">
        <path d={toD(ROUTE)} stroke="#1f9e4f" strokeWidth={16} strokeDasharray="30 16" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* start + goal */}
      <g transform={`translate(${S[0]} ${S[1]})`}>
        <circle r={26} fill="#ff7a1a" stroke={INK} strokeWidth={6} />
        <text x={0} y={82} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={42} fill={INK}>
          ТЫ
        </text>
      </g>
      <g transform={`translate(${GOAL[0]} ${GOAL[1]})`}>
        <rect x={-4} y={-90} width={8} height={90} fill={INK} />
        <path d="M4 -90 L70 -72 L4 -52 Z" fill="#33d17a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <text x={40} y={50} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={40} fill={INK}>
          ЛЕС
        </text>
      </g>
      {route > 0 && (
        <g transform={`translate(${mx} ${my}) scale(${easeOutBack(clamp((L - 2.6) * 4))})`}>
          <circle r={30} fill="#f2c29b" stroke={INK} strokeWidth={6} />
          <path d="M-30 -6 Q -28 -40 2 -40 Q 30 -38 30 -8 Z" fill="#e0352f" stroke={INK} strokeWidth={5} />
          <path d="M18 -14 L52 -10" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Lonely spotlight vignette (rule 5). */
export const Lonely: React.FC<{ L: number; heroScreenX: number }> = ({ L, heroScreenX }) => {
  const a = inv(0.2, 0.9, L) * (1 - easeInOut(inv(1.5, 2.3, L)));
  if (a <= 0.01) return null;
  return (
    <g opacity={a}>
      <defs>
        <radialGradient id="lonely" gradientUnits="userSpaceOnUse" cx={heroScreenX} cy={1330} r={720}>
          <stop offset="0.35" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.82} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#lonely)" />
    </g>
  );
};

/** Time-lapse sun trail (rule 6). */
export const SunTrail: React.FC<{ t: number }> = ({ t }) => {
  const L = t - sceneStart(6);
  if (L < 0.4 || L > 6) return null;
  const a = inv(0.4, 0.9, L) * (1 - inv(5.0, 5.6, L));
  return (
    <g opacity={a}>
      {Array.from({ length: 7 }).map((_, k) => {
        const s = sun(t - (k + 1) * 0.16);
        return <circle key={k} cx={s.x} cy={s.y} r={s.r * (1 - k * 0.08)} fill={s.color} opacity={0.32 - k * 0.04} />;
      })}
    </g>
  );
};

export const Darkness: React.FC<{ amount: number }> = ({ amount }) =>
  amount > 0.001 ? <rect x={0} y={0} width={1080} height={1920} fill="#020414" opacity={amount} /> : null;

export const Vignette: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="vig" cx="0.5" cy="0.55" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.42} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" />
  </g>
);

export const Flash: React.FC<{ amount: number; color?: string }> = ({ amount, color = "#ffffff" }) =>
  amount > 0.001 ? <rect x={0} y={0} width={1080} height={1920} fill={color} opacity={amount} /> : null;

export const darkAt = (t: number) => {
  const L8 = t - sceneStart(8);
  const d8 = L8 > 1.5 && L8 < 6.4 ? 0.2 * clamp((L8 - 1.5) * 6) * (1 - inv(5.55, 6.15, L8)) : 0;
  const L9 = t - sceneStart(9);
  const d9 = L9 > 3 && L9 < 3.7 ? lampOff(L9) * 0.55 : 0;
  return d8 + d9;
};

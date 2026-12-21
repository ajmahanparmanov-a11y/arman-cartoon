import React from "react";
import { INK } from "./Characters";
import { clamp, easeIn, easeInOut, easeOutBack, inv, lerp, rand, wobble } from "./math";

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/** Big zombie face for jump scares. Origin = centre of the face, ~900px wide. */
export const ZombieFace: React.FC<{ open: number; t: number; glow?: number }> = ({ open, t, glow = 1 }) => {
  const twitch = Math.sin(t * 37) * 3 + wobble(t % 1, 0.4, 13, 8) * 6;
  const mh = lerp(60, 320, clamp(open));
  return (
    <g>
      <defs>
        <radialGradient id="facefill" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#a8d47a" />
          <stop offset="0.7" stopColor="#6e9a4a" />
          <stop offset="1" stopColor="#3e5a2a" />
        </radialGradient>
        <radialGradient id="eyeglow">
          <stop offset="0" stopColor="#f4ff9a" stopOpacity={1} />
          <stop offset="0.35" stopColor="#c8ff3a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#c8ff3a" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* hair */}
      <path d="M-380 -330 L-330 -520 L-250 -380 L-170 -560 L-90 -410 L0 -580 L80 -400 L170 -540 L230 -380 L330 -500 L360 -300 Z" fill="#1f2a18" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      {/* head */}
      <path
        d="M-400 -260 Q -440 60 -360 260 Q -260 470 0 490 Q 270 480 370 250 Q 440 40 400 -260 Q 300 -460 0 -470 Q -300 -460 -400 -260 Z"
        fill="url(#facefill)"
        stroke={INK}
        strokeWidth={14}
      />
      {/* rotten patch + cracks */}
      <path d="M180 -320 Q 300 -300 290 -180 Q 230 -150 170 -200 Z" fill="#5b2a2a" stroke={INK} strokeWidth={8} />
      <path d="M-330 40 l60 30 l-20 50 l70 30 M-300 -200 l40 60 l-30 40" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M-260 160 l70 -10 M-246 140 l6 40 M-220 138 l6 40 M-196 136 l6 40" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {/* sockets */}
      <ellipse cx={-160} cy={-120} rx={130} ry={110} fill="#1a1020" stroke={INK} strokeWidth={10} />
      <ellipse cx={170} cy={-110} rx={110} ry={95} fill="#1a1020" stroke={INK} strokeWidth={10} />
      <g opacity={glow}>
        <circle cx={-160 + twitch} cy={-118} r={150} fill="url(#eyeglow)" />
        <circle cx={170 - twitch} cy={-108} r={120} fill="url(#eyeglow)" />
      </g>
      <circle cx={-160 + twitch} cy={-118} r={46} fill="#e8ff5a" />
      <circle cx={-160 + twitch} cy={-118} r={14} fill="#1a1020" />
      <circle cx={170 - twitch} cy={-108} r={30} fill="#e8ff5a" />
      <circle cx={170 - twitch} cy={-108} r={10} fill="#1a1020" />
      {/* brows */}
      <path d="M-300 -250 L-50 -190" stroke={INK} strokeWidth={34} strokeLinecap="round" />
      <path d="M40 -190 L290 -240" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      {/* nose */}
      <path d="M-20 -10 L-60 70 L30 70 Z" fill="#2a1a1a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* mouth */}
      <g transform="translate(0 200)">
        <path d={`M-250 -40 Q 0 -80 250 -40 Q 240 ${mh} 0 ${mh + 40} Q -240 ${mh} -250 -40 Z`} fill="#2a0508" stroke={INK} strokeWidth={12} />
        <path
          d={`M-230 -40 ${Array.from({ length: 9 })
            .map((_, i) => `L${-230 + i * 51 + 25} ${10 + (i % 2) * 18} L${-230 + (i + 1) * 51} -46`)
            .join(" ")} Z`}
          fill="#efe6c0"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path
          d={`M-200 ${mh} ${Array.from({ length: 8 })
            .map((_, i) => `L${-200 + i * 50 + 25} ${mh - 50 - (i % 2) * 16} L${-200 + (i + 1) * 50} ${mh + 4}`)
            .join(" ")} Z`}
          fill="#efe6c0"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d={`M-120 0 Q -110 ${mh * 0.5} -126 ${mh * 0.8}`} stroke="#9fd06a" strokeWidth={8} fill="none" opacity={0.7} />
        <path d={`M90 -10 Q 96 ${mh * 0.4} 84 ${mh * 0.7}`} stroke="#9fd06a" strokeWidth={6} fill="none" opacity={0.6} />
      </g>
    </g>
  );
};

/** Face with RGB-split glitch copies. */
export const GlitchFace: React.FC<{ open: number; t: number; split: number; s: number; x?: number; y?: number; opacity?: number }> = ({
  open,
  t,
  split,
  s,
  x = 540,
  y = 980,
  opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    {split > 0.5 && (
      <>
        <g transform={`translate(${-split} 0)`} opacity={0.55} filter="url(#tintRed)">
          <ZombieFace open={open} t={t} />
        </g>
        <g transform={`translate(${split} ${split * 0.3})`} opacity={0.55} filter="url(#tintCyan)">
          <ZombieFace open={open} t={t} />
        </g>
      </>
    )}
    <ZombieFace open={open} t={t} />
  </g>
);

export const HorrorDefs: React.FC<{ seed: number }> = ({ seed }) => (
  <defs>
    <filter id="tintRed" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1 0 0 0 0.2  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
    </filter>
    <filter id="tintCyan" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0.1  0 0 1 0 0.2  0 0 0 1 0" />
    </filter>
    <filter id="tvnoise" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8 0.35" numOctaves={1} seed={seed} />
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="2.2" intercept="-0.55" />
        <feFuncG type="linear" slope="2.2" intercept="-0.55" />
        <feFuncB type="linear" slope="2.2" intercept="-0.55" />
        <feFuncA type="table" tableValues="1 1" />
      </feComponentTransfer>
    </filter>
    <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="3" fill="#000" opacity={0.35} />
    </pattern>
    <filter id="sil" colorInterpolationFilters="sRGB">
      <feFlood floodColor="#160a22" floodOpacity={0.72} />
      <feComposite in2="SourceAlpha" operator="in" />
    </filter>
  </defs>
);

/** TV static over the whole screen (rendered at quarter resolution, scaled up). */
export const Static: React.FC<{ amount: number }> = ({ amount }) =>
  amount > 0.01 ? (
    <g opacity={amount}>
      <g transform="scale(4)">
        <rect x={0} y={0} width={270} height={480} filter="url(#tvnoise)" />
      </g>
    </g>
  ) : null;

/** Jagged lightning bolt from (x, y) downward. */
export const Bolt: React.FC<{ x: number; y: number; len: number; seed: number; opacity: number }> = ({ x, y, len, seed, opacity }) => {
  if (opacity <= 0.01) return null;
  const pts: [number, number][] = [[x, y]];
  let cx = x;
  let cy = y;
  const n = 11;
  for (let i = 0; i < n; i++) {
    cx += (rand(seed * 13 + i) - 0.5) * 150;
    cy += len / n;
    pts.push([cx, cy]);
  }
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const bi = 4;
  const branch = `M${pts[bi][0]} ${pts[bi][1]} l${(rand(seed) - 0.3) * 220} 120 l${(rand(seed * 2) - 0.5) * 100} 140`;
  return (
    <g opacity={opacity}>
      <path d={d} stroke="#b9c8ff" strokeWidth={34} fill="none" opacity={0.35} strokeLinejoin="round" />
      <path d={d} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinejoin="round" />
      <path d={branch} stroke="#ffffff" strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
  );
};

const RainStreaks: React.FC<{ t: number; n?: number; opacity?: number }> = ({ t, n = 110, opacity = 0.45 }) => (
  <g stroke="#9fb0d8" strokeWidth={3} opacity={opacity} strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const x = rand(i * 3.7) * 1300 - 100;
      const sp = 1600 + rand(i * 1.3) * 900;
      const y = ((rand(i * 7.1) * 2200 + t * sp) % 2200) - 200;
      return <line key={i} x1={x} y1={y} x2={x - 22} y2={y + 70} />;
    })}
  </g>
);

/* ------------------------------------------------------------------ */
/* Interlude 1: emergency broadcast that breaks into a face            */
/* ------------------------------------------------------------------ */

const Warn: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 -60 L62 50 L-62 50 Z" fill="#ffd23f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-7} y={-24} width={14} height={44} rx={5} fill={INK} />
    <circle cx={0} cy={34} r={8} fill={INK} />
  </g>
);

const Broadcast: React.FC<{ L: number; frame: number }> = ({ L, frame }) => {
  const staticAmt = Math.max(1 - inv(0.0, 0.3, L), easeIn(inv(2.55, 3.3, L)) * 0.85, inv(3.85, 4.0, L));
  const face = inv(2.7, 3.3, L);
  const lunge = easeIn(inv(3.33, 3.9, L));
  const blink = Math.floor(L * 3) % 2 === 0;
  const roll = (L * 140) % 1920;
  const tear = L > 2.5 ? (rand(frame) - 0.5) * 120 * inv(2.5, 3.3, L) : (rand(frame) > 0.92 ? 30 : 0);
  const line1 = "НЕ ВЫХОДИТЕ";
  const line2 = "ИЗ ДОМА";
  const typed = Math.floor(clamp((L - 0.45) / 1.0) * (line1.length + line2.length));
  const ticker = "• ЗАРАЖЕНИЕ РАСПРОСТРАНЯЕТСЯ • СОХРАНЯЙТЕ ТИШИНУ • НЕ ОТКРЫВАЙТЕ ДВЕРЬ НЕЗНАКОМЦАМ ";
  const content = (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#12030a" />
      <rect x={0} y={0} width={1080} height={1920} fill="url(#bcvig)" />
      {/* header */}
      <rect x={0} y={210} width={1080} height={130} fill={blink ? "#d4141e" : "#a00d15"} />
      <g transform="translate(110 276)">{blink && <Warn s={0.9} />}</g>
      <text x={590} y={300} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={58} fill="#fff">
        ЭКСТРЕННОЕ ОПОВЕЩЕНИЕ
      </text>
      {/* typed message */}
      <text x={540} y={520} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={112} fill="#ffffff">
        {line1.slice(0, Math.min(typed, line1.length))}
      </text>
      <text x={540} y={640} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={112} fill="#ffffff">
        {line2.slice(0, Math.max(0, typed - line1.length))}
      </text>
      {L > 1.6 && (
        <text x={540} y={760} textAnchor="middle" fontFamily="Rubik Wet Paint" fontSize={86} fill="#ff2a2a" opacity={0.6 + 0.4 * Math.sin(L * 20)}>
          ОНИ СЛЫШАТ ВАС
        </text>
      )}
      {/* radar with spreading infection */}
      <g transform="translate(540 1280)">
        <circle r={330} fill="#06140a" stroke="#2bff6a" strokeWidth={5} opacity={0.9} />
        {[110, 220].map((r) => (
          <circle key={r} r={r} fill="none" stroke="#2bff6a" strokeWidth={2} opacity={0.4} />
        ))}
        <path d="M-330 0 L330 0 M0 -330 L0 330" stroke="#2bff6a" strokeWidth={2} opacity={0.4} />
        <g transform={`rotate(${L * 200})`}>
          <path d="M0 0 L330 0 A330 330 0 0 0 286 -165 Z" fill="#2bff6a" opacity={0.25} />
          <path d="M0 0 L330 0" stroke="#8bffa8" strokeWidth={5} />
        </g>
        {Array.from({ length: 46 }).map((_, i) => {
          const a = rand(i * 2.3) * Math.PI * 2;
          const r0 = rand(i * 5.1) * 60;
          const r = r0 + inv(0.2 + rand(i) * 0.4, 2.4, L) * (120 + rand(i * 3) * 190);
          const appear = L > 0.2 + rand(i) * 1.6;
          return appear ? <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={9} fill="#ff2a2a" opacity={0.6 + 0.4 * Math.sin(L * 9 + i)} /> : null;
        })}
        <circle r={14} fill="#ffd23f" stroke={INK} strokeWidth={4} />
        <text x={0} y={60} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={34} fill="#ffd23f">
          ВЫ ЗДЕСЬ
        </text>
      </g>
      {/* ticker */}
      <rect x={0} y={1690} width={1080} height={90} fill="#000" opacity={0.8} />
      <text x={1080 - ((L * 420) % 2600)} y={1750} fontFamily="Rubik" fontWeight={700} fontSize={46} fill="#ffd23f">
        {ticker + ticker}
      </text>
    </g>
  );
  return (
    <g>
      <defs>
        <radialGradient id="bcvig" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.4" stopColor="#5a0010" stopOpacity={0} />
          <stop offset="1" stopColor="#5a0010" stopOpacity={0.8} />
        </radialGradient>
        <clipPath id="tearA">
          <rect x={0} y={0} width={1080} height={900} />
        </clipPath>
        <clipPath id="tearB">
          <rect x={0} y={900} width={1080} height={1020} />
        </clipPath>
      </defs>
      <g transform={`translate(0 ${-roll * 0.02})`}>
        <g clipPath="url(#tearA)" transform={`translate(${tear} 0)`}>
          {content}
        </g>
        <g clipPath="url(#tearB)" transform={`translate(${-tear * 0.6} 0)`}>
          {content}
        </g>
      </g>
      {face > 0 && lunge < 0.01 && <GlitchFace open={0.25} t={L} split={10 + rand(frame) * 20} s={0.55} opacity={face * 0.7} />}
      <rect x={0} y={0} width={1080} height={1920} fill="url(#scan)" />
      <rect x={0} y={((L * 900) % 2100) - 200} width={1080} height={120} fill="#fff" opacity={0.05} />
      <Static amount={staticAmt} />
      {lunge > 0 && <GlitchFace open={0.4 + lunge * 0.6} t={L} split={20 + lunge * 40} s={lerp(0.7, 2.0, lunge)} y={lerp(980, 1060, lunge)} />}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Interlude 2: the horde under a blood moon                           */
/* ------------------------------------------------------------------ */

const ROWS = Array.from({ length: 7 }).map((_, r) => {
  const s = 0.28 + r * 0.17;
  const count = Math.round(30 - r * 3.2);
  return {
    s,
    y: 1230 + Math.pow(r, 1.45) * 92,
    items: Array.from({ length: count }).map((__, i) => ({
      x: (i / count) * 1500 - 200 + rand(r * 50 + i) * 70,
      ph: rand(r * 77 + i) * 6.28,
      alt: rand(r * 31 + i),
      dy: (rand(r * 13 + i * 3) - 0.5) * 70 * s,
      ds: 0.85 + rand(r * 19 + i) * 0.3,
    })),
  };
});

const HordeBust: React.FC<{ s: number; col: string; eye: string; eyeOp: number; sway: number; armUp: number }> = ({ s, col, eye, eyeOp, sway, armUp }) => (
  <g transform={`scale(${s}) rotate(${sway})`}>
    <path d={`M-70 0 Q -66 -120 0 -130 Q 66 -120 70 0 Z`} fill={col} />
    <path d={`M-50 -100 L-96 ${-150 - armUp * 60} L-80 ${-162 - armUp * 60} L-30 -110 Z`} fill={col} />
    <path d={`M50 -100 L104 ${-140 - armUp * 70} L118 ${-128 - armUp * 70} L36 -90 Z`} fill={col} />
    <circle cx={4} cy={-176} r={52} fill={col} />
    <circle cx={-14} cy={-180} r={9} fill={eye} opacity={eyeOp} />
    <circle cx={20} cy={-176} r={7} fill={eye} opacity={eyeOp} />
  </g>
);

const Horde: React.FC<{ L: number }> = ({ L }) => {
  const push = 1 + 0.12 * easeInOut(clamp(L / 4));
  const moonY = lerp(720, 600, easeInOut(clamp(L / 4)));
  const stare = inv(3.2, 3.4, L);
  const title = "А ИХ ВСЁ БОЛЬШЕ…".split("");
  return (
    <g>
      <defs>
        <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0208" />
          <stop offset="0.55" stopColor="#4a0812" />
          <stop offset="0.75" stopColor="#8a1a1a" />
        </linearGradient>
        <radialGradient id="mglow">
          <stop offset="0" stopColor="#ff3a2a" stopOpacity={0.6} />
          <stop offset="1" stopColor="#ff3a2a" stopOpacity={0} />
        </radialGradient>
        <filter id="cloudblur" x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
        <linearGradient id="fogg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c45a5a" stopOpacity={0} />
          <stop offset="0.5" stopColor="#c45a5a" stopOpacity={0.28} />
          <stop offset="1" stopColor="#c45a5a" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#hsky)" />
      <g transform={`translate(540 1100) scale(${push}) translate(-540 -1100)`}>
        <circle cx={540} cy={moonY} r={900} fill="url(#mglow)" />
        <circle cx={540} cy={moonY} r={320} fill="#d8261e" />
        <circle cx={460} cy={moonY - 80} r={60} fill="#b81c18" />
        <circle cx={640} cy={moonY + 60} r={44} fill="#b81c18" />
        <circle cx={590} cy={moonY - 160} r={26} fill="#b81c18" />
        <circle cx={420} cy={moonY + 140} r={34} fill="#b81c18" />
        {/* clouds crossing the moon */}
        {[0, 1, 2].map((k) => (
          <g key={k} filter="url(#cloudblur)" opacity={0.8}>
            <ellipse cx={((L * (60 + k * 30) + k * 500) % 1700) - 300} cy={moonY - 200 + k * 170} rx={300} ry={34} fill="#1a0408" />
            <ellipse cx={((L * (60 + k * 30) + k * 500) % 1700) - 380} cy={moonY - 224 + k * 170} rx={140} ry={40} fill="#1a0408" />
          </g>
        ))}
        {/* crows */}
        {Array.from({ length: 9 }).map((_, k) => {
          const p = (L - 0.5 - k * 0.07) / 3.2;
          if (p < 0 || p > 1) return null;
          const x = lerp(1250, -200, p) + rand(k) * 160;
          const y = moonY - 260 + rand(k * 3) * 380 + Math.sin(p * 6 + k) * 20;
          const f = Math.sin(L * 22 + k * 2) * 22;
          return <path key={k} d={`M${x - 46} ${y - f} Q ${x - 20} ${y - 8} ${x} ${y} Q ${x + 20} ${y - 8} ${x + 46} ${y - f}`} stroke="#050102" strokeWidth={9} fill="none" strokeLinecap="round" />;
        })}
        {/* skyline */}
        <path
          d={`M0 1260 ${Array.from({ length: 14 })
            .map((_, i) => {
              const x = i * 80;
              const h = 120 + rand(i * 9) * 230;
              return `L${x} ${1260 - h} L${x + 70} ${1260 - h + (rand(i) > 0.6 ? 40 : 0)}`;
            })
            .join(" ")} L1080 1260 Z`}
          fill="#14040a"
        />
        {/* horde rows, back to front */}
        {ROWS.map((row, r) => {
          const col = ["#2c0a14", "#240810", "#1d060d", "#16040a", "#100307", "#0b0205", "#070103"][r];
          return (
            <g key={r}>
              {row.items.map((it, i) => {
                const x = ((it.x - L * (30 + r * 12)) % 1500 + 1500) % 1500 - 200;
                const sway = Math.sin(L * 2.2 + it.ph) * 7;
                const bob = Math.abs(Math.sin(L * 3 + it.ph)) * 10 * row.s;
                const eyeCol = stare > 0 ? "#ff3a2a" : "#d8ff4a";
                const eyeOp = (0.55 + 0.45 * Math.sin(L * 4 + it.ph)) * (r < 2 ? 0.6 : 1) + stare;
                return (
                  <g key={i} transform={`translate(${x} ${row.y - bob + it.dy})`}>
                    <HordeBust s={row.s * it.ds} col={col} eye={eyeCol} eyeOp={Math.min(1, eyeOp)} sway={sway} armUp={0.5 + 0.5 * Math.sin(L * 2 + it.ph)} />
                  </g>
                );
              })}
              <rect x={-200} y={row.y - 60 * row.s - 30} width={1480} height={120} fill="url(#fogg)" transform={`translate(${Math.sin(L * 0.7 + r) * 80} 0)`} />
            </g>
          );
        })}
      </g>
      {/* title */}
      <g transform="translate(540 270)">
        <text textAnchor="middle" fontFamily="Rubik Wet Paint" fontSize={112} fill="#ff2a2a" stroke={INK} strokeWidth={10} paintOrder="stroke">
          {title.map((ch, k) => {
            const p = inv(0.9 + k * 0.06, 1.2 + k * 0.06, L);
            const flick = p > 0 && p < 1 ? (rand(k * 17 + Math.floor(L * 20)) > 0.4 ? 1 : 0.2) : p;
            const brk = k === 5;
            return (
              <tspan key={k} opacity={flick} x={brk ? 540 - 540 : undefined} dy={brk ? 140 : undefined}>
                {ch}
              </tspan>
            );
          })}
        </text>
      </g>
      <rect x={0} y={0} width={1080} height={1920} fill="#ff0000" opacity={stare * 0.12 * (1 - inv(3.5, 4, L))} />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Interlude 3: lightning reveals them getting closer                  */
/* ------------------------------------------------------------------ */

const FLASHES = [0.5, 1.5, 2.5];
export const flashAt = (L: number, times: number[]) =>
  times.reduce((a, t0) => {
    const x = L - t0;
    if (x < 0) return a;
    return Math.max(a, Math.exp(-x * 9) + (x > 0.1 ? 0.5 * Math.exp(-(x - 0.1) * 14) : 0));
  }, 0);

const Silhouette: React.FC<{ s: number; lit: number }> = ({ s, lit }) => (
  <g transform={`scale(${s})`}>
    <path d="M-40 0 L-34 -150 L-60 -260 L-40 -300 L40 -300 L58 -250 L36 -150 L42 0 L14 0 L4 -130 L-6 -130 L-14 0 Z" fill="#06070c" />
    <path d="M-40 -290 L-150 -310 L-150 -290 L-40 -260 Z M40 -290 L150 -300 L150 -280 L40 -260 Z" fill="#06070c" />
    <circle cx={0} cy={-346} r={52} fill="#06070c" />
    <circle cx={-16} cy={-350} r={8} fill="#d8ff4a" opacity={0.4 + lit * 0.6} />
    <circle cx={18} cy={-346} r={6} fill="#d8ff4a" opacity={0.4 + lit * 0.6} />
  </g>
);

const Lightning: React.FC<{ L: number; frame: number }> = ({ L, frame }) => {
  const f = flashAt(L, FLASHES);
  const stage = L < 1.5 ? 0 : L < 2.5 ? 1 : 2;
  const bg = lerp(0, 1, clamp(f));
  const scare = inv(2.5, 2.56, L) * (1 - inv(2.95, 3.05, L));
  const textP = inv(3.1, 3.4, L) * (1 - inv(3.75, 3.98, L));
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#03040a" />
      <rect x={0} y={0} width={1080} height={1920} fill="#c6d2ff" opacity={bg * 0.85} />
      <Bolt x={300 + stage * 260} y={-40} len={1150} seed={stage + 3} opacity={f > 0.35 && stage < 2 ? 1 : 0} />
      {/* street horizon silhouette, visible in flashes */}
      <path d="M0 1350 L120 1350 L120 1150 L260 1150 L260 1240 L420 1240 L420 1080 L560 1080 L560 1300 L760 1300 L760 1180 L900 1180 L900 1350 L1080 1350 L1080 1920 L0 1920 Z" fill="#05060b" opacity={0.3 + f * 0.7} />
      {/* stage 0: many far away; stage 1: closer; eyes stay in the dark */}
      {stage === 0 &&
        Array.from({ length: 14 }).map((_, i) => (
          <g key={i} transform={`translate(${60 + i * 72 + rand(i) * 30} ${1420 + rand(i * 2) * 40})`} opacity={L > 0.5 ? 1 : 0}>
            <Silhouette s={0.32} lit={f} />
          </g>
        ))}
      {stage === 1 &&
        Array.from({ length: 6 }).map((_, i) => (
          <g key={i} transform={`translate(${120 + i * 170 + rand(i * 5) * 40} ${1700 + rand(i * 7) * 60})`}>
            <Silhouette s={0.85 + rand(i) * 0.15} lit={f} />
          </g>
        ))}
      <RainStreaks t={L} opacity={0.3 + f * 0.4} />
      {scare > 0 && (
        <g>
          <rect x={0} y={0} width={1080} height={1920} fill="#0b0c12" opacity={0.6} />
          <GlitchFace open={0.9} t={L} split={18 + rand(frame) * 24} s={lerp(1.35, 1.7, inv(2.5, 3.0, L))} y={960 + (rand(frame * 3) - 0.5) * 30} x={540 + (rand(frame * 5) - 0.5) * 30} />
        </g>
      )}
      {textP > 0 && (
        <text x={540} y={960} textAnchor="middle" fontFamily="Rubik Wet Paint" fontSize={104} fill="#e8e8f0" opacity={textP} stroke={INK} strokeWidth={8} paintOrder="stroke">
          <tspan x={540} dy={0}>
            НЕ
          </tspan>
          <tspan x={540} dy={120}>
            ОБОРАЧИВАЙСЯ…
          </tspan>
        </text>
      )}
    </g>
  );
};

export const Interlude: React.FC<{ id: string; L: number; frame: number }> = ({ id, L, frame }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <HorrorDefs seed={frame % 97} />
    {id === "broadcast" && <Broadcast L={L} frame={frame} />}
    {id === "horde" && <Horde L={L} />}
    {id === "lightning" && <Lightning L={L} frame={frame} />}
    <rect x={0} y={0} width={1080} height={1920} fill="url(#ivig)" />
    <defs>
      <radialGradient id="ivig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.5" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.55} />
      </radialGradient>
    </defs>
  </svg>
);

export const easeScare = (k: number) => easeOutBack(clamp(k), 2);

import React from "react";
import { INK } from "../reel/Characters";
import { clamp, easeIn, easeOut, inv, mix, rand, wobble } from "../reel/math";
import { EV, LS, S } from "./time";

/* World layout (floor at y = 0, ceiling at y = -CEIL). */
export const CEIL = 660;
export const X_FRONT = -1560; // front door wall
export const X_BACK = 1560; // back door wall
export const X_HALL = -760; // hallway | living room
export const X_KITCH = 760; // living room | kitchen
export const HATCH = { x0: -1420, x1: -980 };
export const CELLAR = 430;
export const FUSE_X = -900;
export const WIN_X = 60;
export const CLOCK_X = -470;
export const TABLE_X = -250;
export const SOFA_X = 420;
export const KTABLE_X = 1310;
export const STOVE_X = 1010;

const SW = 6;

/* --------------------------------------------------------------------- sky */
export const skyCols = (t: number) => {
  const k = inv(EV.sunrise - 0.5, EV.sunrise + 6, t);
  return {
    top: mix("#070a22", "#3a6fd0", k),
    mid: mix("#1a1a4a", "#f59a6a", k),
    bot: mix("#2c2454", "#ffd88a", k),
  };
};

export const Sky: React.FC<{ t: number }> = ({ t }) => {
  const c = skyCols(t);
  const sun = inv(EV.sunrise, EV.sunrise + 8, t);
  const starA = 1 - inv(EV.sunrise, EV.sunrise + 4, t);
  return (
    <g>
      <defs>
        <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.top} />
          <stop offset="0.6" stopColor={c.mid} />
          <stop offset="1" stopColor={c.bot} />
        </linearGradient>
        <radialGradient id="nmoon">
          <stop offset="0.55" stopColor="#fff6d8" stopOpacity={0.5} />
          <stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="nsun">
          <stop offset="0.3" stopColor="#fff0b0" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-6000} y={-5200} width={12000} height={5400} fill="url(#nsky)" />
      <g opacity={starA}>
        {Array.from({ length: 90 }, (_, i) => (
          <circle
            key={i}
            cx={-4200 + rand(i) * 8400}
            cy={-4600 + rand(i + 50) * 3300}
            r={3 + rand(i + 9) * 5}
            fill="#fff"
            opacity={0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + rand(i + 3)) + i))}
          />
        ))}
        <circle cx={900} cy={-2500} r={420} fill="url(#nmoon)" />
        <circle cx={900} cy={-2500} r={190} fill="#fff4cc" stroke={INK} strokeWidth={8} />
        <circle cx={840} cy={-2550} r={34} fill="#e8dcae" />
        <circle cx={960} cy={-2420} r={24} fill="#e8dcae" />
      </g>
      {sun > 0 && (
        <g transform={`translate(-1600 ${-700 - easeOut(sun) * 900})`}>
          <circle r={700} fill="url(#nsun)" />
          <circle r={230} fill="#ffe27a" stroke={INK} strokeWidth={8} />
        </g>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------- city */
const BUILDINGS = Array.from({ length: 22 }, (_, i) => {
  const w = 260 + rand(i + 1) * 260;
  return { x: -4300 + i * 400 + rand(i + 7) * 60, w, h: 700 + rand(i + 3) * 1500 };
});

export const City: React.FC<{ t: number }> = ({ t }) => {
  const day = inv(EV.sunrise + 1, EV.sunrise + 6, t);
  const body = mix("#161a38", "#6a6a9a", day);
  return (
    <g>
      {BUILDINGS.map((b, i) => {
        if (b.x + b.w > -1700 && b.x < 1700) return null; // hidden by the house anyway
        const rows = Math.floor(b.h / 150);
        const cols = Math.max(2, Math.floor(b.w / 90));
        return (
          <g key={i}>
            <rect x={b.x} y={-b.h} width={b.w} height={b.h} fill={body} stroke={INK} strokeWidth={6} />
            {Array.from({ length: rows * cols }, (_, j) => {
              const r = Math.floor(j / cols);
              const c = j % cols;
              const seed = i * 100 + j;
              const off = EV.cityOff + rand(seed) * 1.1;
              const back = EV.sunrise + 2 + rand(seed + 5) * 3;
              const lit = rand(seed + 2) > 0.35 && (t < off || t > back);
              return (
                <rect
                  key={j}
                  x={b.x + 30 + c * ((b.w - 60) / cols)}
                  y={-b.h + 50 + r * 150}
                  width={(b.w - 60) / cols - 26}
                  height={70}
                  fill={lit ? "#ffd36a" : mix("#0d1028", "#8aa0c8", day)}
                  opacity={lit ? 1 : 0.9}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/* --------------------------------------------------------------- street */
const Lamp: React.FC<{ x: number; t: number }> = ({ x, t }) => {
  const on = t < EV.cityOff + 0.4 || t > EV.sunrise + 3;
  const flick = t > EV.cityOff && t < EV.cityOff + 0.4 ? (Math.sin(t * 90) > 0 ? 1 : 0) : 1;
  return (
    <g>
      <rect x={x - 12} y={-760} width={24} height={760} fill="#2a2a3a" stroke={INK} strokeWidth={5} />
      <path d={`M${x} -750 q 0 -60 70 -60 l 40 0`} fill="none" stroke="#2a2a3a" strokeWidth={22} />
      <path d={`M${x} -750 q 0 -60 70 -60 l 40 0`} fill="none" stroke={INK} strokeWidth={4} />
      <path d={`M${x + 80} -810 l 60 0 l 14 34 l -88 0 z`} fill={on && flick ? "#ffe9a0" : "#4a4a5a"} stroke={INK} strokeWidth={5} />
    </g>
  );
};

export const Street: React.FC<{ t: number }> = ({ t }) => {
  const day = inv(EV.sunrise + 1, EV.sunrise + 6, t);
  return (
    <g>
      <rect x={-6000} y={0} width={12000} height={3000} fill={mix("#1a1f2a", "#5a4a3a", day)} />
      <rect x={-6000} y={0} width={12000} height={40} fill={mix("#263a2a", "#4f8a3a", day)} stroke={INK} strokeWidth={5} />
      {[-3800, -2700, 2700, 3800].map((x) => (
        <Lamp key={x} x={x} t={t} />
      ))}
      {/* fences */}
      {[1, -1].map((sd) => (
        <g key={sd}>
          {Array.from({ length: 9 }, (_, i) => {
            const x = sd * (1700 + i * 70);
            return <rect key={i} x={x - 18} y={-200} width={36} height={200} fill={mix("#4a3a2a", "#a07a4a", day)} stroke={INK} strokeWidth={4} />;
          })}
          <rect x={sd > 0 ? 1680 : -2300} y={-150} width={620} height={24} fill={mix("#4a3a2a", "#a07a4a", day)} stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- police */
export const Police: React.FC<{ t: number }> = ({ t }) => {
  const k = easeOut(inv(EV.sunrise + 1.2, EV.sunrise + 3.2, t));
  if (k <= 0) return null;
  const x = -3600 + k * 1250;
  const blink = Math.sin(t * 14) > 0;
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-300 -60 L-300 -180 Q -280 -200 -200 -210 L -120 -300 L 150 -300 L 230 -210 Q 300 -200 310 -170 L 310 -60 Z" fill="#f4f4f8" stroke={INK} strokeWidth={SW} />
      <rect x={-300} y={-150} width={610} height={46} fill="#2f5fd0" />
      <path d="M-100 -280 L -50 -215 L 60 -215 L 60 -280 Z M80 -280 L 80 -215 L 190 -215 L 140 -280 Z" fill="#9ad0ff" stroke={INK} strokeWidth={4} />
      <rect x={-40} y={-330} width={50} height={30} rx={8} fill={blink ? "#ff3030" : "#601010"} stroke={INK} strokeWidth={4} />
      <rect x={10} y={-330} width={50} height={30} rx={8} fill={blink ? "#102060" : "#3060ff"} stroke={INK} strokeWidth={4} />
      <circle cx={-180} cy={-50} r={58} fill="#22222a" stroke={INK} strokeWidth={SW} />
      <circle cx={190} cy={-50} r={58} fill="#22222a" stroke={INK} strokeWidth={SW} />
      <circle cx={-180} cy={-50} r={22} fill="#999" />
      <circle cx={190} cy={-50} r={22} fill="#999" />
      <circle cx={-15} cy={-315} r={240} fill={blink ? "#ff3030" : "#3060ff"} opacity={0.14} />
    </g>
  );
};

/* ------------------------------------------------------------------ house */
export const Plank: React.FC<{ x: number; y: number; w: number; r: number }> = ({ x, y, w, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-w / 2} y={-22} width={w} height={44} rx={6} fill="#b07a44" stroke={INK} strokeWidth={5} />
    <circle cx={-w / 2 + 22} cy={0} r={5} fill={INK} />
    <circle cx={w / 2 - 22} cy={0} r={5} fill={INK} />
  </g>
);

export const Wallpaper: React.FC<{ x0: number; x1: number; col: string; pat: "stripe" | "dots" | "tile" }> = ({ x0, x1, col, pat }) => {
  const w = x1 - x0;
  const dark = mix(col, "#000000", 0.12);
  return (
    <g>
      <rect x={x0} y={-CEIL} width={w} height={CEIL} fill={col} />
      {pat === "stripe" &&
        Array.from({ length: Math.ceil(w / 80) }, (_, i) => <rect key={i} x={x0 + i * 80} y={-CEIL} width={34} height={CEIL} fill={dark} />)}
      {pat === "dots" &&
        Array.from({ length: Math.ceil(w / 90) * 7 }, (_, i) => {
          const c = i % Math.ceil(w / 90);
          const r = Math.floor(i / Math.ceil(w / 90));
          return <circle key={i} cx={x0 + 45 + c * 90 + (r % 2) * 45} cy={-CEIL + 60 + r * 90} r={9} fill={dark} />;
        })}
      {pat === "tile" &&
        Array.from({ length: Math.ceil(w / 70) * 5 }, (_, i) => {
          const c = i % Math.ceil(w / 70);
          const r = Math.floor(i / Math.ceil(w / 70));
          return <rect key={i} x={x0 + c * 70 + 3} y={-330 + r * 70 + 3} width={64} height={64} fill={mix(col, "#ffffff", 0.18)} stroke={dark} strokeWidth={3} />;
        })}
      <rect x={x0} y={-110} width={w} height={110} fill={mix(col, "#3a2010", 0.35)} />
      <path d={`M${x0} -110 L${x1} -110`} stroke={INK} strokeWidth={4} opacity={0.5} />
    </g>
  );
};

export const WallClock: React.FC<{ x: number; t: number; hhmm: string }> = ({ x, t, hhmm }) => {
  const [h, m] = hhmm.split(":").map(Number);
  const sec = (t * 6) % 60;
  return (
    <g transform={`translate(${x} -500)`}>
      <circle r={70} fill="#fffaf0" stroke={INK} strokeWidth={SW} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 -58 L0 -48" stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />
      ))}
      <path d="M0 0 L0 -32" stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
      <path d="M0 0 L0 -50" stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${m * 6})`} />
      <path d="M0 6 L0 -54" stroke="#e0352f" strokeWidth={3} transform={`rotate(${sec * 6})`} />
      <circle r={7} fill={INK} />
    </g>
  );
};

export const Door: React.FC<{ x: number; open: number; side: 1 | -1; bolt: number; col: string }> = ({ x, open, side, bolt, col }) => {
  // door hinged at wall line, opens towards the inside (side = direction of the room)
  const w = 190;
  const vis = w * Math.cos((open * Math.PI) / 2.2);
  return (
    <g>
      <rect x={x - 16} y={-430} width={32} height={430} fill="#2a1c14" />
      <g transform={`translate(${x} 0)`}>
        <rect x={side > 0 ? 0 : -Math.max(8, vis * 0.16)} y={-430} width={Math.max(8, vis * 0.16)} height={430} fill={col} stroke={INK} strokeWidth={5} />
      </g>
      {open > 0.05 && (
        <g transform={`translate(${x} 0) scale(${side} 1)`}>
          <path d={`M0 -430 L${(1 - Math.cos((open * Math.PI) / 2.2)) * w * 0.9} -470 L${(1 - Math.cos((open * Math.PI) / 2.2)) * w * 0.9} 40 L0 0 Z`} fill={mix(col, "#000000", 0.15)} stroke={INK} strokeWidth={5} />
        </g>
      )}
      {/* bolt on the inner face */}
      <g transform={`translate(${x + side * 22} -230)`}>
        <rect x={-6} y={-40} width={12} height={80} fill="#888" stroke={INK} strokeWidth={3} />
        <rect x={side > 0 ? 0 : -40} y={-12 + (1 - bolt) * 0} width={40} height={24} rx={6} fill={bolt > 0.5 ? "#d0a040" : "#777"} stroke={INK} strokeWidth={3} transform={`translate(${side * (1 - bolt) * 34} 0)`} />
      </g>
    </g>
  );
};

export const Sofa: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-210} y={-250} width={420} height={140} rx={40} fill="#4a6ab0" stroke={INK} strokeWidth={SW} />
    <rect x={-230} y={-140} width={460} height={110} rx={30} fill="#5a7ac8" stroke={INK} strokeWidth={SW} />
    <rect x={-250} y={-200} width={60} height={170} rx={26} fill="#4a6ab0" stroke={INK} strokeWidth={SW} />
    <rect x={190} y={-200} width={60} height={170} rx={26} fill="#4a6ab0" stroke={INK} strokeWidth={SW} />
    <rect x={-200} y={-30} width={24} height={30} fill={INK} />
    <rect x={176} y={-30} width={24} height={30} fill={INK} />
  </g>
);

export const Table: React.FC<{ x: number; w?: number; col?: string }> = ({ x, w = 300, col = "#9a5a30" }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-w / 2} y={-170} width={w} height={28} rx={8} fill={col} stroke={INK} strokeWidth={SW} />
    <rect x={-w / 2 + 20} y={-142} width={22} height={142} fill={mix(col, "#000000", 0.2)} stroke={INK} strokeWidth={4} />
    <rect x={w / 2 - 42} y={-142} width={22} height={142} fill={mix(col, "#000000", 0.2)} stroke={INK} strokeWidth={4} />
  </g>
);

export const Pie: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 0 Q -30 -30 0 -32 Q 30 -30 34 0 Z" fill="#e0a050" stroke={INK} strokeWidth={4} />
    <path d="M-16 -14 l8 -6 M4 -18 l8 -6" stroke="#a06020" strokeWidth={3} />
  </g>
);

const Radio: React.FC<{ x: number; y: number; t: number; on: boolean }> = ({ x, y, t, on }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M30 -70 L70 -150" stroke={INK} strokeWidth={5} />
    <rect x={-70} y={-80} width={140} height={80} rx={14} fill="#6a4a3a" stroke={INK} strokeWidth={5} />
    <circle cx={-30} cy={-40} r={24} fill="#3a2a22" stroke={INK} strokeWidth={4} />
    <rect x={8} y={-60} width={50} height={22} rx={4} fill={on ? (Math.sin(t * 20) > -0.3 ? "#ffd36a" : "#c8a040") : "#3a3020"} stroke={INK} strokeWidth={3} />
  </g>
);

const Generator: React.FC<{ x: number; t: number }> = ({ x, t }) => {
  const on = t < EV.genOff || t >= EV.genOn;
  const jig = on ? Math.sin(t * 70) * 1.5 : 0;
  return (
    <g transform={`translate(${x} ${jig})`}>
      <rect x={-90} y={-130} width={180} height={120} rx={14} fill="#e0b020" stroke={INK} strokeWidth={SW} />
      <rect x={-70} y={-110} width={90} height={60} rx={8} fill="#3a3a3a" stroke={INK} strokeWidth={4} />
      <circle cx={52} cy={-80} r={10} fill={on ? "#40ff60" : "#5a1010"} stroke={INK} strokeWidth={3} />
      <rect x={-90} y={-14} width={180} height={14} fill={INK} />
    </g>
  );
};

const FuseBox: React.FC<{ x: number; t: number }> = ({ x, t }) => {
  const open = t > EV.genOff - 0.6 && t < EV.genOn + 4;
  return (
    <g transform={`translate(${x} -420)`}>
      <rect x={-60} y={-80} width={120} height={160} rx={8} fill="#9aa0a8" stroke={INK} strokeWidth={SW} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-36 + i * 26} y={-30} width={18} height={40} fill={open && i === 1 && t < EV.genOn ? "#e0352f" : "#2a2a2a"} />
      ))}
      <path d="M-34 -56 L 34 -56" stroke="#ffd23f" strokeWidth={10} />
      <path d="M-20 -60 l10 -14 l-4 12 l12 0 l-14 16 l4 -12 z" fill={INK} />
      <path d="M0 80 L0 300 Q 0 340 40 340" fill="none" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const Kitchen: React.FC<{ t: number }> = ({ t }) => {
  const steam = t > S.tea - 1 && t < S.tea + 6;
  return (
    <g>
      {/* fridge */}
      <rect x={810} y={-470} width={150} height={470} rx={20} fill="#e8eef0" stroke={INK} strokeWidth={SW} />
      <path d="M810 -300 L960 -300 M935 -440 L935 -340 M935 -270 L935 -160" stroke={INK} strokeWidth={5} />
      {/* stove */}
      <rect x={STOVE_X - 100} y={-180} width={200} height={180} fill="#d8d8e0" stroke={INK} strokeWidth={SW} />
      <rect x={STOVE_X - 80} y={-140} width={160} height={110} rx={8} fill="#2a2a30" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${STOVE_X} -180)`}>
        <path d="M-50 0 Q -56 -70 0 -76 Q 56 -70 50 0 Z" fill="#e0352f" stroke={INK} strokeWidth={5} />
        <path d="M44 -40 q 40 -10 50 -40" fill="none" stroke={INK} strokeWidth={8} />
        <rect x={-14} y={-92} width={28} height={16} rx={6} fill={INK} />
        {steam &&
          [0, 1, 2].map((i) => {
            const k = ((t * 0.7 + i / 3) % 1 + 1) % 1;
            return <circle key={i} cx={95 + Math.sin(k * 6 + i) * 14} cy={-90 - k * 160} r={14 + k * 26} fill="#fff" opacity={0.5 * (1 - k)} />;
          })}
      </g>
      {/* shelf with pill bottle */}
      <rect x={1080} y={-430} width={220} height={18} fill="#8a5a30" stroke={INK} strokeWidth={4} />
      <rect x={1100} y={-500} width={44} height={70} rx={10} fill="#ffffff" stroke={INK} strokeWidth={4} />
      <rect x={1100} y={-480} width={44} height={22} fill="#4ab0ff" />
      <rect x={1160} y={-520} width={50} height={90} rx={8} fill="#c8803a" stroke={INK} strokeWidth={4} />
      {/* kitchen table + stools */}
      <Table x={KTABLE_X} w={300} col="#c88a50" />
      {[KTABLE_X - 150, KTABLE_X + 150].map((x) => (
        <g key={x}>
          <rect x={x - 50} y={-120} width={100} height={20} rx={8} fill="#7a4a2a" stroke={INK} strokeWidth={4} />
          <rect x={x - 40} y={-100} width={14} height={100} fill="#5a3a20" />
          <rect x={x + 26} y={-100} width={14} height={100} fill="#5a3a20" />
        </g>
      ))}
      {/* back-door window */}
      <rect x={1380} y={-520} width={120} height={150} fill="#202650" stroke={INK} strokeWidth={5} />
      <path d="M1440 -520 L1440 -370 M1380 -445 L1500 -445" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export const Cups: React.FC<{ t: number; drunk: number }> = ({ t, drunk }) => {
  if (t < S.tea - 0.5) return null;
  return (
    <g>
      {[KTABLE_X - 90, KTABLE_X + 60].map((x, i) => (
        <g key={i} transform={`translate(${x} -170)`}>
          <path d="M-26 0 L-22 -46 L22 -46 L26 0 Z" fill="#fff" stroke={INK} strokeWidth={4} />
          <path d="M24 -36 q 20 4 2 24" fill="none" stroke={INK} strokeWidth={4} />
          <rect x={-20} y={-44} width={40} height={10 * (1 - drunk)} fill="#a05a20" />
        </g>
      ))}
    </g>
  );
};

export const Hatch: React.FC<{ t: number }> = ({ t }) => {
  const open = t < EV.rope ? 0 : t < EV.hatchShut ? easeOut(inv(EV.rope, EV.rope + 0.25, t)) : 1 - easeIn(inv(EV.hatchShut, EV.hatchShut + 0.18, t));
  const w = HATCH.x1 - HATCH.x0;
  const rug = t < EV.rope;
  return (
    <g>
      {/* hatch leaf hinged at x0 */}
      <g transform={`translate(${HATCH.x0} 0) rotate(${open * 100})`}>
        <rect x={0} y={-10} width={w} height={22} fill="#7a4a2a" stroke={INK} strokeWidth={5} />
        {rug && <rect x={-20} y={-18} width={w + 40} height={12} rx={6} fill="#c43c5a" stroke={INK} strokeWidth={4} />}
      </g>
      {t > EV.hatchShut + 0.2 && (
        <g transform={`translate(${(HATCH.x0 + HATCH.x1) / 2} -8)`}>
          <rect x={-30} y={-30} width={60} height={40} rx={8} fill="#d0a040" stroke={INK} strokeWidth={4} />
          <path d="M-18 -30 Q -18 -60 0 -60 Q 18 -60 18 -30" fill="none" stroke={INK} strokeWidth={6} />
        </g>
      )}
      {/* rope from the hatch to the living-room doorway */}
      <path d={`M${HATCH.x1 - 20} -6 Q ${-900} ${-20 + (t > EV.rope ? -60 : 0)} ${X_HALL - 30} -40`} fill="none" stroke="#c8a060" strokeWidth={5} strokeDasharray={t < S.trap ? "0" : "0"} opacity={t > S.tea ? 1 : 0} />
    </g>
  );
};

export const HouseBack: React.FC<{ t: number; hhmm: string; winScare: React.ReactNode }> = ({ t, hhmm, winScare }) => {
  const frontOpen = t < EV.zinaRun ? 0 : t < EV.doorBurst ? 0 : easeOut(inv(EV.doorBurst, EV.doorBurst + 0.25, t)) - 0 * wobble(t, EV.doorBurst + 0.25);
  const frontBolt = t < EV.zinaRun + 0.3 ? 1 : 0;
  const backAjar = t > S.backdoor - 2 && t < EV.doorSlam ? 0.35 + 0.08 * Math.sin(t * 3) : 0;
  const backBolt = t < S.backdoor - 2 ? 1 : t > EV.doorSlam + 0.4 ? 1 : 0;
  const shake = t > EV.knock && t < EV.knock + 0.9 ? wobble(t, EV.knock, 9, 2) * 6 : 0;
  return (
    <g>
      {/* roof + outer shell */}
      <path d={`M${X_FRONT - 140} ${-CEIL - 30} L0 ${-CEIL - 760} L${X_BACK + 140} ${-CEIL - 30} Z`} fill="#4a2a3a" stroke={INK} strokeWidth={SW + 2} strokeLinejoin="round" />
      <path d={`M${X_FRONT - 60} ${-CEIL - 70} L0 ${-CEIL - 680} L${X_BACK + 60} ${-CEIL - 70}`} fill="none" stroke="#6a3a4a" strokeWidth={14} />
      <rect x={760} y={-CEIL - 640} width={120} height={300} fill="#7a3a2a" stroke={INK} strokeWidth={SW} />
      {/* attic */}
      <rect x={X_FRONT - 30} y={-CEIL - 40} width={X_BACK - X_FRONT + 60} height={40} fill="#5a3a2a" stroke={INK} strokeWidth={SW} />
      {/* rooms */}
      <Wallpaper x0={X_FRONT} x1={X_HALL} col="#c9a77a" pat="stripe" />
      <Wallpaper x0={X_HALL} x1={X_KITCH} col="#c97a6a" pat="dots" />
      <Wallpaper x0={X_KITCH} x1={X_BACK} col="#8fb3a0" pat="tile" />
      {/* living-room window with boards */}
      <g>
        <rect x={WIN_X - 170} y={-500} width={340} height={280} fill={skyCols(t).mid} stroke={INK} strokeWidth={SW} />
        <clipPath id="winclip">
          <rect x={WIN_X - 164} y={-494} width={328} height={268} />
        </clipPath>
        <g clipPath="url(#winclip)">
          <rect x={WIN_X - 170} y={-500} width={340} height={280} fill="#141838" opacity={1 - inv(EV.sunrise, EV.sunrise + 5, t) * 0.8} />
          <circle cx={WIN_X + 90} cy={-440} r={30} fill="#fff4cc" opacity={1 - inv(EV.sunrise, EV.sunrise + 4, t)} />
          {winScare}
        </g>
        <Plank x={WIN_X} y={-440} w={400} r={-8} />
        <Plank x={WIN_X} y={-350} w={390} r={6} />
        <Plank x={WIN_X} y={-262} w={400} r={-4} />
      </g>
      <WallClock x={CLOCK_X} t={t} hhmm={hhmm} />
      {/* picture */}
      <rect x={-700} y={-560} width={150} height={110} fill="#f0e0b0" stroke={INK} strokeWidth={5} transform="rotate(-3 -625 -505)" />
      <path d="M-690 -470 l40 -40 l30 26 l30 -40 l40 50" fill="none" stroke="#4a8a4a" strokeWidth={6} transform="rotate(-3 -625 -505)" />
      {/* hallway props */}
      <g>
        <rect x={-1500} y={-560} width={20} height={300} fill="#5a3a2a" />
        <path d="M-1510 -520 q 40 -10 60 30" fill="none" stroke="#5a3a2a" strokeWidth={10} />
        <path d="M-1460 -500 l40 0 l20 140 l-80 0 z" fill="#3a5a8a" stroke={INK} strokeWidth={4} />
      </g>
      <FuseBox x={FUSE_X} t={t} />
      <Generator x={FUSE_X + 30} t={t} />
      {/* living room */}
      <Sofa x={SOFA_X} />
      <Table x={TABLE_X} w={320} />
      {t < S.dark && [TABLE_X - 90, TABLE_X - 40, TABLE_X - 65].map((x, i) => <Pie key={i} x={x} y={-170 - (i === 2 ? 24 : 0)} s={0.9} />)}
      <Radio x={TABLE_X + 80} y={-170} t={t} on={t > LS("b3") - 0.4 && t < LS("b3") + 5} />
      {/* armchair for Gosha later */}
      <g transform={`translate(-560 0)`}>
        <rect x={-90} y={-240} width={180} height={140} rx={30} fill="#7a8a3a" stroke={INK} strokeWidth={SW} />
        <rect x={-110} y={-120} width={220} height={90} rx={24} fill="#8a9a4a" stroke={INK} strokeWidth={SW} />
        <rect x={-80} y={-30} width={20} height={30} fill={INK} />
        <rect x={60} y={-30} width={20} height={30} fill={INK} />
      </g>
      {/* floor lamp */}
      <g transform="translate(660 0)">
        <rect x={-6} y={-470} width={12} height={470} fill="#3a3a3a" />
        <path d="M-60 -470 L60 -470 L40 -560 L-40 -560 Z" fill="#ffe08a" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={0} rx={60} ry={12} fill="#3a3a3a" />
      </g>
      <Kitchen t={t} />
      {/* partitions with doorways (top beams) */}
      {[X_HALL, X_KITCH].map((x) => (
        <rect key={x} x={x - 22} y={-CEIL} width={44} height={CEIL - 470} fill="#e8d8c0" stroke={INK} strokeWidth={5} />
      ))}
      {/* floors */}
      <rect x={X_FRONT - 30} y={0} width={X_BACK - X_FRONT + 60} height={34} fill="#7a4a2a" stroke={INK} strokeWidth={SW} />
      {/* cellar */}
      <rect x={X_FRONT} y={34} width={X_HALL - X_FRONT} height={CELLAR - 34} fill="#3a3030" stroke={INK} strokeWidth={SW} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={X_FRONT + 10 + i * 80} y={60 + (i % 2) * 60} width={70} height={40} fill="#4a3c3a" stroke={INK} strokeWidth={3} />
      ))}
      <rect x={X_FRONT + 560} y={CELLAR - 180} width={140} height={180} fill="#6a4a2a" stroke={INK} strokeWidth={4} />
      <rect x={X_FRONT + 600} y={CELLAR - 240} width={60} height={60} rx={10} fill="#a03a3a" stroke={INK} strokeWidth={4} />
      {/* outer walls with doors */}
      <rect x={X_FRONT - 34} y={-CEIL - 10} width={40} height={CEIL - 420} fill="#8a4a3a" stroke={INK} strokeWidth={SW} />
      <rect x={X_BACK - 6} y={-CEIL - 10} width={40} height={CEIL - 420} fill="#8a4a3a" stroke={INK} strokeWidth={SW} />
      <g transform={`translate(${shake} 0)`}>
        <Door x={X_FRONT - 14} open={frontOpen} side={1} bolt={frontBolt} col="#6a3a2a" />
      </g>
      <Door x={X_BACK + 14} open={backAjar} side={-1} bolt={backBolt} col="#4a6a5a" />
      {/* door boards before the trap scene */}
      {t < S.trap && (
        <g transform={`translate(${shake} 0)`}>
          <Plank x={X_FRONT + 4} y={-330} w={150} r={-12} />
        </g>
      )}
      <Hatch t={t} />
      {/* earth under the floor outside the cellar */}
      <rect x={X_HALL} y={34} width={X_BACK - X_HALL + 30} height={600} fill="#2a2320" />
      <rect x={X_FRONT - 34} y={CELLAR} width={X_HALL - X_FRONT + 34} height={300} fill="#2a2320" />
      <path d={`M${X_FRONT} ${CELLAR} L${X_HALL} ${CELLAR}`} stroke={INK} strokeWidth={SW} />
    </g>
  );
};


/** Interior darkness overlay with holes for light sources (world coordinates). */
export type Light = { x: number; y: number; r: number; a?: number; cone?: { dir: number; len: number; spread: number } };
export const Darkness: React.FC<{ d: number; lights: Light[]; tint?: string; box?: { x0: number; x1: number; y0: number; y1: number }; id?: string }> = ({
  d,
  lights,
  tint = "#04061a",
  box = { x0: X_FRONT - 40, x1: X_BACK + 40, y0: -CEIL - 40, y1: CELLAR },
  id = "dmask",
}) => {
  if (d <= 0.01) return null;
  return (
    <g>
      <defs>
        <radialGradient id="lhole">
          <stop offset="0" stopColor="#000" stopOpacity={1} />
          <stop offset="0.55" stopColor="#000" stopOpacity={0.75} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="lcone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={1} />
          <stop offset="0.7" stopColor="#000" stopOpacity={0.85} />
          <stop offset="1" stopColor="#000" stopOpacity={0.3} />
        </linearGradient>
        <mask id={id} maskUnits="userSpaceOnUse" x={box.x0 - 20} y={box.y0 - 20} width={box.x1 - box.x0 + 40} height={box.y1 - box.y0 + 40}>
          <rect x={box.x0 - 20} y={box.y0 - 20} width={box.x1 - box.x0 + 40} height={box.y1 - box.y0 + 40} fill="#fff" />
          {lights.map((l, i) =>
            l.cone ? (
              <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.cone.dir})`} opacity={l.a ?? 1}>
                <path d={`M0 -14 L${l.cone.len} ${-l.cone.spread} L${l.cone.len} ${l.cone.spread} L0 14 Z`} fill="url(#lcone)" />
                <circle r={l.r} fill="url(#lhole)" />
              </g>
            ) : (
              <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="url(#lhole)" opacity={l.a ?? 1} />
            ),
          )}
        </mask>
      </defs>
      <rect x={box.x0} y={box.y0} width={box.x1 - box.x0} height={box.y1 - box.y0} fill={tint} opacity={clamp(d)} mask={`url(#${id})`} />
    </g>
  );
};

export const Beam: React.FC<{ x: number; y: number; dir: number; len: number; spread: number; a?: number; col?: string }> = ({
  x,
  y,
  dir,
  len,
  spread,
  a = 0.35,
  col = "#fff6c8",
}) => (
  <g transform={`translate(${x} ${y}) rotate(${dir})`} opacity={a}>
    <defs>
      <linearGradient id={`bm${Math.round(x)}${Math.round(y)}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={col} stopOpacity={0.9} />
        <stop offset="1" stopColor={col} stopOpacity={0} />
      </linearGradient>
    </defs>
    <path d={`M0 -12 L${len} ${-spread} L${len} ${spread} L0 12 Z`} fill={`url(#bm${Math.round(x)}${Math.round(y)})`} />
  </g>
);


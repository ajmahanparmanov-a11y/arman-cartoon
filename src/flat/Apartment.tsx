import React from "react";
import { INK } from "../reel/Characters";
import { easeOut, inv, mix, rand, wobble } from "../reel/math";
import { Door, Sofa, Table, WallClock, Wallpaper } from "../night/House";
import { EV, S } from "./time";

/* Layout: our flat is on the 5th floor, its floor at y = 0. */
export const CEIL = 660;
export const FH = 760; // floor-to-floor height
export const GROUND = 4 * FH; // yard level
export const TOP = -CEIL - 4 * FH - 100; // roof
export const X_L = -2330; // building left edge (stairwell side)
export const X_DOOR = -1230; // entry door
export const X_P1 = -560; // hallway | living room
export const X_P2 = 760; // living room | kitchen
export const X_R = 1460; // building right edge
export const WIN_X = 0;
export const KWIN_X = 1250;
export const SWITCH_X = -500;
export const LAMP_X = 120;
export const SOFA_X = 340;
export const ARM_X = -330;
export const DOOR42_X = -2050;
export const STAIR_LAMP = { x: -1520, y: -560 };

const SW = 6;
const day = (t: number) => inv(EV.sunrise + 0.5, EV.sunrise + 5, t);

/* --------------------------------------------------------------------- sky */
export const Sky: React.FC<{ t: number }> = ({ t }) => {
  const k = inv(EV.sunrise - 0.5, EV.sunrise + 6, t);
  const top = mix("#060920", "#3a6fd0", k);
  const mid = mix("#16163e", "#f59a6a", k);
  const bot = mix("#2a2250", "#ffd88a", k);
  const sun = inv(EV.sunrise, EV.sunrise + 8, t);
  const starA = 1 - inv(EV.sunrise, EV.sunrise + 4, t);
  return (
    <g>
      <defs>
        <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.65" stopColor={mid} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
        <radialGradient id="fmoon">
          <stop offset="0.5" stopColor="#fff6d8" stopOpacity={0.5} />
          <stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="fsun">
          <stop offset="0.3" stopColor="#fff0b0" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-9000} y={-9000} width={18000} height={9000 + GROUND + 200} fill="url(#fsky)" />
      <g opacity={starA}>
        {Array.from({ length: 120 }, (_, i) => (
          <circle
            key={i}
            cx={-7000 + rand(i) * 14000}
            cy={-8000 + rand(i + 50) * 7500}
            r={5 + rand(i + 9) * 8}
            fill="#fff"
            opacity={0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + rand(i + 3)) + i))}
          />
        ))}
        <circle cx={2600} cy={-4600} r={700} fill="url(#fmoon)" />
        <circle cx={2600} cy={-4600} r={320} fill="#fff4cc" stroke={INK} strokeWidth={12} />
        <circle cx={2500} cy={-4680} r={60} fill="#e8dcae" />
        <circle cx={2700} cy={-4480} r={40} fill="#e8dcae" />
      </g>
      {sun > 0 && (
        <g transform={`translate(3200 ${GROUND - 600 - easeOut(sun) * 2600})`}>
          <circle r={1200} fill="url(#fsun)" />
          <circle r={400} fill="#ffe27a" stroke={INK} strokeWidth={12} />
        </g>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------ city */
const TOWERS = Array.from({ length: 26 }, (_, i) => ({ x: -9000 + i * 700 + rand(i + 7) * 120, w: 420 + rand(i + 1) * 300, h: 2500 + rand(i + 3) * 5000 }));

export const City: React.FC<{ t: number }> = ({ t }) => {
  const d = day(t);
  const body = mix("#141834", "#6a6a9a", d);
  return (
    <g>
      {TOWERS.map((b, i) => {
        if (b.x + b.w > X_L - 50 && b.x < X_R + 50) return null;
        const rows = Math.floor(b.h / 260);
        const cols = Math.max(2, Math.floor(b.w / 130));
        return (
          <g key={i}>
            <rect x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill={body} stroke={INK} strokeWidth={10} />
            {Array.from({ length: rows * cols }, (_, j) => {
              const r = Math.floor(j / cols);
              const c = j % cols;
              const seed = i * 300 + j;
              const off = EV.cityOff + rand(seed) * 1.1;
              const back = EV.sunrise + 1.5 + rand(seed + 5) * 3;
              const lit = rand(seed + 2) > 0.4 && (t < off || t > back);
              return (
                <rect
                  key={j}
                  x={b.x + 40 + c * ((b.w - 80) / cols)}
                  y={GROUND - b.h + 80 + r * 260}
                  width={(b.w - 80) / cols - 40}
                  height={120}
                  fill={lit ? "#ffd36a" : mix("#0c0f26", "#8aa0c8", d)}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/* -------------------------------------------------------------- the block */
const FloorFacade: React.FC<{ y0: number; t: number; idx: number }> = ({ y0, t, idx }) => {
  // y0 = floor level of that storey
  const d = day(t);
  const wall = mix("#3a3550", "#b08a78", d);
  const wins = [-1800, -900, WIN_X, KWIN_X];
  return (
    <g>
      <rect x={X_L} y={y0 - CEIL} width={X_R - X_L} height={FH} fill={wall} stroke={INK} strokeWidth={8} />
      {wins.map((x, i) => {
        const seed = idx * 10 + i;
        const off = EV.cityOff + 0.2 + rand(seed) * 0.9;
        const back = EV.sunrise + 2 + rand(seed + 3) * 3;
        const lit = rand(seed + 1) > 0.25 && (t < off || t > back);
        return (
          <g key={i}>
            <rect x={x - 150} y={y0 - 500} width={300} height={280} fill={lit ? "#ffd36a" : mix("#151a36", "#9ab0d8", d)} stroke={INK} strokeWidth={8} />
            <path d={`M${x} ${y0 - 500} L${x} ${y0 - 220}`} stroke={INK} strokeWidth={6} />
            <rect x={x - 170} y={y0 - 230} width={340} height={22} fill={mix(wall, "#000000", 0.25)} />
          </g>
        );
      })}
    </g>
  );
};

export const Block: React.FC<{ t: number }> = ({ t }) => {
  const d = day(t);
  return (
    <g>
      {/* yard */}
      <rect x={-9000} y={GROUND} width={18000} height={3000} fill={mix("#1c2028", "#5a5a60", d)} />
      <rect x={-9000} y={GROUND} width={18000} height={50} fill={mix("#263a2a", "#4f8a3a", d)} stroke={INK} strokeWidth={8} />
      {/* bench + swing */}
      <g transform={`translate(${X_R + 700} ${GROUND})`}>
        <rect x={-160} y={-110} width={320} height={26} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
        <rect x={-140} y={-84} width={20} height={84} fill={INK} />
        <rect x={120} y={-84} width={20} height={84} fill={INK} />
      </g>
      <g transform={`translate(${X_L - 900} ${GROUND})`}>
        <path d="M-200 0 L-120 -520 L120 -520 L200 0" fill="none" stroke="#c43c5a" strokeWidth={22} />
        <path d="M-40 -520 L-40 -200 M40 -520 L40 -200" stroke={INK} strokeWidth={6} />
        <rect x={-70} y={-210} width={140} height={24} fill="#ffd23f" stroke={INK} strokeWidth={5} />
      </g>
      {/* roof */}
      <rect x={X_L - 40} y={TOP} width={X_R - X_L + 80} height={100} fill="#2a2638" stroke={INK} strokeWidth={10} />
      {/* storeys above and below */}
      {[1, 2, 3, 4].map((k) => (
        <FloorFacade key={`a${k}`} y0={-k * FH} t={t} idx={k} />
      ))}
      {[1, 2, 3, 4].map((k) => (
        <FloorFacade key={`b${k}`} y0={k * FH} t={t} idx={k + 10} />
      ))}
      {/* entrance */}
      <rect x={-1900} y={GROUND - 420} width={260} height={420} fill="#4a3a2a" stroke={INK} strokeWidth={8} />
      <rect x={-1960} y={GROUND - 470} width={380} height={50} fill="#5a5a70" stroke={INK} strokeWidth={6} />
    </g>
  );
};

/* ------------------------------------------------------------- stairwell */
const Stairwell: React.FC<{ t: number }> = ({ t }) => {
  const flick = Math.sin(t * 13) * Math.sin(t * 3.1) > 0.85 ? 0.4 : 1;
  return (
    <g>
      <rect x={X_L} y={-CEIL} width={X_DOOR - X_L} height={CEIL} fill="#c8c4b0" />
      <rect x={X_L} y={-300} width={X_DOOR - X_L} height={300} fill="#3f6a58" />
      <path d={`M${X_L} -300 L${X_DOOR} -300`} stroke={INK} strokeWidth={5} />
      {/* stairs going up on the left */}
      <path d={`M${X_L} 0 ${Array.from({ length: 8 }, (_, i) => `L${X_L + 30 + i * 40} ${-i * 70} L${X_L + 70 + i * 40} ${-i * 70}`).join(" ")} L${X_L + 360} -560 L${X_L} -560 Z`} fill="#8a8a8a" stroke={INK} strokeWidth={6} />
      <path d={`M${X_L + 20} -60 L${X_L + 380} -620`} stroke="#5a3a2a" strokeWidth={12} />
      {/* neighbour's door 42 */}
      <rect x={DOOR42_X - 100} y={-430} width={200} height={430} fill="#6a4a3a" stroke={INK} strokeWidth={SW} />
      <circle cx={DOOR42_X + 70} cy={-220} r={10} fill="#d0a040" stroke={INK} strokeWidth={3} />
      <rect x={DOOR42_X - 34} y={-500} width={68} height={44} rx={6} fill="#e8e0c0" stroke={INK} strokeWidth={4} />
      <text x={DOOR42_X} y={-468} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={30} fill={INK}>
        42
      </text>
      {/* elevator */}
      <rect x={-1830} y={-460} width={240} height={460} fill="#9aa0a8" stroke={INK} strokeWidth={SW} />
      <path d="M-1710 -460 L-1710 0" stroke={INK} strokeWidth={5} />
      <circle cx={-1560} cy={-250} r={12} fill="#e0352f" stroke={INK} strokeWidth={3} />
      {/* our door number */}
      <rect x={X_DOOR - 150} y={-500} width={68} height={44} rx={6} fill="#e8e0c0" stroke={INK} strokeWidth={4} />
      <text x={X_DOOR - 116} y={-468} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={30} fill={INK}>
        43
      </text>
      {/* wall lamp */}
      <g transform={`translate(${STAIR_LAMP.x} ${STAIR_LAMP.y})`}>
        <circle r={110} fill="#fff2b0" opacity={0.25 * flick} />
        <path d="M-40 -20 L40 -20 L28 30 L-28 30 Z" fill={flick > 0.5 ? "#fff2b0" : "#8a8460"} stroke={INK} strokeWidth={5} />
      </g>
      <rect x={X_L} y={0} width={X_DOOR - X_L} height={34} fill="#6a6a6a" stroke={INK} strokeWidth={SW} />
    </g>
  );
};

/* ------------------------------------------------------------- interior */
const Window: React.FC<{ x: number; t: number; blanket: number }> = ({ x, t, blanket }) => {
  const d = day(t);
  return (
    <g>
      <rect x={x - 170} y={-500} width={340} height={290} fill={mix("#101538", "#f5b27a", d)} stroke={INK} strokeWidth={SW} />
      <clipPath id={`wc${x}`}>
        <rect x={x - 164} y={-494} width={328} height={278} />
      </clipPath>
      <g clipPath={`url(#wc${x})`}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={x - 170 + i * 95} y={-380 + rand(i + x) * 90} width={70} height={300} fill={mix("#1a1e40", "#7a7aa8", d)} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={`w${i}`} x={x - 155 + i * 95} y={-340 + rand(i + x) * 90} width={16} height={16} fill={t < EV.cityOff + 0.5 || t > EV.sunrise + 2 ? "#ffd36a" : "#22264a"} />
        ))}
      </g>
      <path d={`M${x} -500 L${x} -210 M${x - 170} -360 L${x + 170} -360`} stroke={INK} strokeWidth={6} />
      <rect x={x - 190} y={-214} width={380} height={24} fill="#e8e0d0" stroke={INK} strokeWidth={5} />
      {/* curtains */}
      <path d={`M${x - 230} -540 Q ${x - 200} -360 ${x - 220} -200 L${x - 170} -200 Q ${x - 160} -380 ${x - 170} -540 Z`} fill="#b84a5a" stroke={INK} strokeWidth={5} />
      <path d={`M${x + 230} -540 Q ${x + 200} -360 ${x + 220} -200 L${x + 170} -200 Q ${x + 160} -380 ${x + 170} -540 Z`} fill="#b84a5a" stroke={INK} strokeWidth={5} />
      <rect x={x - 250} y={-556} width={500} height={16} rx={8} fill="#6a4a2a" stroke={INK} strokeWidth={4} />
      {blanket > 0 && (
        <g>
          <path
            d={`M${x - 200} -540 L${x + 200} -540 L${x + 200} ${-540 + 340 * blanket} Q ${x + 100} ${-520 + 340 * blanket} ${x} ${-540 + 340 * blanket} Q ${x - 100} ${-520 + 340 * blanket} ${x - 200} ${-540 + 340 * blanket} Z`}
            fill="#3a5a8a"
            stroke={INK}
            strokeWidth={5}
          />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${x - 120 + i * 120} -530 L${x - 120 + i * 120} ${-560 + 340 * blanket}`} stroke="#2a4a70" strokeWidth={6} />
          ))}
        </g>
      )}
    </g>
  );
};

export const Chair: React.FC<{ x: number; y?: number; rot?: number; col?: string }> = ({ x, y = 0, rot = 0, col = "#8a5a30" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-60} y={-150} width={120} height={20} rx={6} fill={col} stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-330} width={20} height={200} fill={col} stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-330} width={110} height={24} rx={6} fill={col} stroke={INK} strokeWidth={5} />
    <rect x={-56} y={-130} width={16} height={130} fill={col} stroke={INK} strokeWidth={4} />
    <rect x={40} y={-130} width={16} height={130} fill={col} stroke={INK} strokeWidth={4} />
  </g>
);

export const lightsOn = (t: number) => t < EV.lightOff || (t >= EV.valeraOn && t < EV.lightOff2) || t > S.dawn + 1;

const Chandelier: React.FC<{ t: number }> = ({ t }) => {
  const on = lightsOn(t);
  return (
    <g transform={`translate(${LAMP_X} ${-CEIL})`}>
      <path d="M0 0 L0 70" stroke={INK} strokeWidth={5} />
      <path d="M-90 70 L90 70 L60 140 L-60 140 Z" fill={on ? "#ffe9a0" : "#8a7a5a"} stroke={INK} strokeWidth={5} />
      {on && <circle cx={0} cy={150} r={60} fill="#fff6c8" opacity={0.6} />}
    </g>
  );
};

export const Candle: React.FC<{ x: number; y: number; t: number; lit: boolean }> = ({ x, y, t, lit }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-12} y={-60} width={24} height={60} rx={4} fill="#f4f0e0" stroke={INK} strokeWidth={4} />
    {lit && (
      <g transform={`scale(${1 + 0.08 * Math.sin(t * 23)} ${1 + 0.12 * Math.sin(t * 17)})`}>
        <path d="M0 -100 Q 14 -76 0 -62 Q -14 -76 0 -100 Z" fill="#ffb02a" stroke={INK} strokeWidth={3} />
        <path d="M0 -88 Q 6 -76 0 -68 Q -6 -76 0 -88 Z" fill="#fff2a0" />
      </g>
    )}
  </g>
);
export const CANDLES = [
  { x: -250, y: -190 },
  { x: 1310, y: -170 },
];

export const Flat: React.FC<{ t: number; hhmm: string }> = ({ t, hhmm }) => {
  const doorOpen =
    t < EV.mikhDoor ? 0 : t < EV.mikhDoor + 2.6 ? Math.min(1, inv(EV.mikhDoor, EV.mikhDoor + 0.3, t)) * (1 - inv(EV.mikhDoor + 2.3, EV.mikhDoor + 2.6, t)) : 0;
  const doorOpen2 = t > EV.doorOpen2 && t < EV.doorOpen2 + 2.0 ? Math.min(1, inv(EV.doorOpen2, EV.doorOpen2 + 0.3, t)) * (1 - inv(EV.doorOpen2 + 1.7, EV.doorOpen2 + 2.0, t)) : 0;
  const open = Math.max(doorOpen, doorOpen2) * 0.8;
  const bangs = [S.reveal + 0.4, S.reveal + 1.2, S.reveal + 2.0, S.reveal + 3.1, S.reveal + 4.0, S.reveal + 5.3, S.reveal + 6.5, S.reveal + 8.0, S.reveal + 9.6];
  let shake = 0;
  if (t > S.reveal && t < S.rule6) for (const b of bangs) shake += wobble(t, b, 10, 6) * 10;
  for (const k of [EV.knock2, EV.knock2 + 0.3, EV.knock2 + 0.6]) shake += wobble(t, k, 10, 7) * 6;
  const blanket = t < EV.blanket ? 0 : easeOut(inv(EV.blanket, EV.blanket + 1.0, t)) * (t > S.dawn + 3 ? 1 - inv(S.dawn + 3, S.dawn + 4, t) : 1);
  const chairUp = t > EV.chair && !(t > EV.chairOff && t < EV.chairBack);
  const chairDown = t > EV.chairOff && t < EV.chairBack;
  const locked = t > EV.locks + 0.8 && !(t > EV.unlock + 0.6 && t < EV.tackle + 0.5);
  return (
    <g>
      <Stairwell t={t} />
      {/* ceiling slab */}
      <rect x={X_DOOR} y={-CEIL - 40} width={X_R - X_DOOR} height={40} fill="#5a5560" stroke={INK} strokeWidth={SW} />
      <rect x={X_L} y={-CEIL - 40} width={X_DOOR - X_L} height={40} fill="#5a5560" stroke={INK} strokeWidth={SW} />
      <Wallpaper x0={X_DOOR} x1={X_P1} col="#c9b07a" pat="stripe" />
      <Wallpaper x0={X_P1} x1={X_P2} col="#7a9ac8" pat="dots" />
      <Wallpaper x0={X_P2} x1={X_R} col="#e0c890" pat="tile" />
      {/* hallway */}
      <g>
        <rect x={-1100} y={-560} width={20} height={300} fill="#5a3a2a" />
        <path d="M-1110 -520 q 40 -10 60 30" fill="none" stroke="#5a3a2a" strokeWidth={10} />
        <path d="M-1060 -500 l40 0 l20 140 l-80 0 z" fill="#8a3a3a" stroke={INK} strokeWidth={4} />
        <rect x={-900} y={-560} width={140} height={220} rx={60} fill="#cfe6ff" stroke={INK} strokeWidth={6} />
        <path d="M-870 -500 l40 -30" stroke="#fff" strokeWidth={8} />
        <rect x={-1000} y={-90} width={260} height={90} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
        <rect x={-980} y={-60} width={60} height={30} rx={10} fill="#2a2a35" />
        <rect x={-900} y={-60} width={60} height={30} rx={10} fill="#c43c5a" />
      </g>
      {/* living room */}
      <Window x={WIN_X} t={t} blanket={blanket} />
      <WallClock x={-330} t={t} hhmm={hhmm} />
      <g>
        <rect x={SWITCH_X - 20} y={-360} width={40} height={60} rx={6} fill="#f4f4f4" stroke={INK} strokeWidth={4} />
        <rect x={SWITCH_X - 8} y={lightsOn(t) ? -350 : -330} width={16} height={22} rx={3} fill="#999" />
      </g>
      <Sofa x={SOFA_X} />
      <g transform={`translate(${ARM_X} 0)`}>
        <rect x={-90} y={-240} width={180} height={140} rx={30} fill="#a05a3a" stroke={INK} strokeWidth={SW} />
        <rect x={-110} y={-120} width={220} height={90} rx={24} fill="#b86a4a" stroke={INK} strokeWidth={SW} />
        <rect x={-80} y={-30} width={20} height={30} fill={INK} />
        <rect x={60} y={-30} width={20} height={30} fill={INK} />
      </g>
      {/* TV on a stand */}
      <g transform="translate(-140 0)">
        <rect x={-80} y={-120} width={160} height={120} fill="#5a3a2a" stroke={INK} strokeWidth={5} />
      </g>
      <Table x={-140} w={200} col="#6a4a2a" />
      <g transform="translate(600 0)">
        <rect x={-6} y={-470} width={12} height={470} fill="#3a3a3a" />
        <path d="M-60 -470 L60 -470 L40 -560 L-40 -560 Z" fill="#ffe08a" stroke={INK} strokeWidth={5} />
      </g>
      <Chandelier t={t} />
      {/* kitchen */}
      <g>
        <rect x={810} y={-470} width={150} height={470} rx={20} fill="#e8eef0" stroke={INK} strokeWidth={SW} />
        <path d="M810 -300 L960 -300 M935 -440 L935 -340 M935 -270 L935 -160" stroke={INK} strokeWidth={5} />
        <rect x={980} y={-180} width={200} height={180} fill="#d8d8e0" stroke={INK} strokeWidth={SW} />
        <rect x={1000} y={-140} width={160} height={110} rx={8} fill="#2a2a30" stroke={INK} strokeWidth={4} />
        <Window x={KWIN_X} t={t} blanket={blanket} />
        <Table x={1310} w={240} col="#c88a50" />
      </g>
      {CANDLES.map((c, i) => (
        <Candle key={i} x={c.x} y={c.y} t={t} lit={t > EV.lightOff - 0.2 && t < S.dawn + 1} />
      ))}
      {/* partitions */}
      {[X_P1, X_P2].map((x) => (
        <rect key={x} x={x - 22} y={-CEIL} width={44} height={CEIL - 470} fill="#e8d8c0" stroke={INK} strokeWidth={5} />
      ))}
      {/* floor */}
      <rect x={X_DOOR} y={0} width={X_R - X_DOOR} height={34} fill="#7a4a2a" stroke={INK} strokeWidth={SW} />
      {/* outer walls */}
      <rect x={X_R - 6} y={-CEIL - 40} width={40} height={CEIL + 74} fill="#3a3550" stroke={INK} strokeWidth={SW} />
      <rect x={X_L - 34} y={-CEIL - 40} width={40} height={CEIL + 74} fill="#3a3550" stroke={INK} strokeWidth={SW} />
      {/* entry door wall + door */}
      <rect x={X_DOOR - 20} y={-CEIL - 10} width={40} height={CEIL - 420} fill="#8a8478" stroke={INK} strokeWidth={SW} />
      <g transform={`translate(${shake} 0)`}>
        <Door x={X_DOOR} open={open} side={1} bolt={locked ? 1 : 0} col="#7a3a2a" />
        {/* peephole + chain */}
        <circle cx={X_DOOR + 6} cy={-320} r={7} fill="#d0d0d0" stroke={INK} strokeWidth={3} />
        {locked && <path d={`M${X_DOOR + 16} -300 q 30 30 60 6`} fill="none" stroke="#c0c0c0" strokeWidth={6} strokeDasharray="8 4" />}
      </g>
      {chairUp && <Chair x={X_DOOR + 120} rot={-18} />}
      {chairDown && <Chair x={X_DOOR + 380} y={-40} rot={-82} />}
      {t > EV.phonesOff && t < S.dawn + 8 && (
        <g>
          {[-200, -140, -80].map((x, i) => (
            <g key={i} transform={`translate(${x} -176) rotate(${i * 7 - 7})`}>
              <rect x={-14} y={-6} width={28} height={12} rx={3} fill={INK} />
            </g>
          ))}
        </g>
      )}
    </g>
  );
};


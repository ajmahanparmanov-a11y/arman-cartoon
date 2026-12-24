import React from "react";
import { INK } from "../reel/Characters";
import { mix } from "../reel/math";
import { SEG, WHEEL } from "./time";

const R = 440;

const polar = (a: number, r: number): [number, number] => {
  const rad = (a * Math.PI) / 180;
  return [Math.sin(rad) * r, -Math.cos(rad) * r];
};

const sector = (a0: number, a1: number, r: number) => {
  const [x0, y0] = polar(a0, r);
  const [x1, y1] = polar(a1, r);
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`;
};

const Disc: React.FC<{ highlight: number; hi: number }> = ({ highlight, hi }) => (
  <g>
    {WHEEL.map((s, i) => {
      const lit = i === highlight ? hi : 0;
      const base = i % 2 ? mix(s.color, "#000000", 0.08) : s.color;
      return (
        <path
          key={i}
          d={sector(i * SEG, (i + 1) * SEG, R)}
          fill={mix(base, "#fff6c0", lit * 0.55)}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      );
    })}
    {WHEEL.map((s, i) => {
      const a = (i + 0.5) * SEG;
      const dark = s.color === "#d6c23a" || s.color === "#f2a33a";
      const fill = dark ? INK : "#ffffff";
      return (
        <g key={`t${i}`} transform={`rotate(${a})`}>
          <g transform="rotate(-90)">
            <text
              x={R - 34}
              y={s.year ? -4 : 14}
              textAnchor="end"
              fontFamily="Rubik"
              fontWeight={900}
              fontSize={s.name.length > 8 ? 38 : 44}
              fill={fill}
              stroke={dark ? "none" : INK}
              strokeWidth={dark ? 0 : 8}
              paintOrder="stroke"
            >
              {s.name}
            </text>
            {s.year && (
              <text x={R - 34} y={30} textAnchor="end" fontFamily="Rubik" fontWeight={700} fontSize={30} fill={fill} opacity={0.85}>
                {s.year}
              </text>
            )}
          </g>
        </g>
      );
    })}
  </g>
);

/** The wheel of disasters. `angle` in degrees (clockwise), pointer at the top. */
export const Wheel: React.FC<{ angle: number; speed: number; highlight?: number; hi?: number }> = ({
  angle,
  speed,
  highlight = -1,
  hi = 0,
}) => {
  // ghost copies fake rotational motion blur
  const ghosts = Math.min(4, Math.floor(Math.abs(speed) / 120));
  const frac = (((angle % SEG) + SEG) % SEG) / SEG;
  const flick = Math.min(1, Math.abs(speed) / 200) * Math.max(0, 1 - frac / 0.35) * 28;
  return (
    <g>
      <circle cx={0} cy={14} r={R + 46} fill="#000" opacity={0.35} />
      <circle cx={0} cy={0} r={R + 40} fill="#c9963a" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={0} r={R + 22} fill="#ffd36a" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${angle})`}>
        <Disc highlight={highlight} hi={hi} />
      </g>
      {Array.from({ length: ghosts }, (_, g) => (
        <g key={g} transform={`rotate(${angle - (g + 1) * Math.sign(speed) * Math.min(9, Math.abs(speed) / 160)})`} opacity={0.22}>
          <Disc highlight={-1} hi={0} />
        </g>
      ))}
      <g transform={`rotate(${angle})`}>
        {WHEEL.map((_, i) => {
          const [x, y] = polar(i * SEG, R + 8);
          return <circle key={i} cx={x} cy={y} r={11} fill="#fff4d0" stroke={INK} strokeWidth={4} />;
        })}
      </g>
      {/* hub */}
      <circle cx={0} cy={0} r={92} fill="#2a2a35" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={0} r={70} fill="#e0352f" stroke="#ffd36a" strokeWidth={6} />
      <text x={0} y={-6} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={34} fill="#fff">
        24
      </text>
      <text x={0} y={26} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={22} fill="#ffd36a">
        ЧАСА
      </text>
      {/* pointer */}
      <g transform={`translate(0 ${-R - 30}) rotate(${-flick})`}>
        <path d="M-40 -46 L40 -46 L0 46 Z" fill="#e0352f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={0} cy={-46} r={16} fill="#ffd36a" stroke={INK} strokeWidth={6} />
      </g>
    </g>
  );
};

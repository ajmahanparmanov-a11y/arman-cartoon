import React from "react";
import { INK } from "./Characters";

const SW = 6;

export const Bottle: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-22} y={-110} width={44} height={110} rx={14} fill="#5fc4ff" stroke={INK} strokeWidth={SW} />
    <rect x={-12} y={-130} width={24} height={24} rx={4} fill="#2a7fd0" stroke={INK} strokeWidth={5} />
    <rect x={-22} y={-74} width={44} height={30} fill="#ffffff" stroke={INK} strokeWidth={4} />
    <path d="M-12 -98 L-12 -86" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
  </g>
);

export const CanFood: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-34} y={-70} width={68} height={70} rx={8} fill="#c9ccd4" stroke={INK} strokeWidth={SW} />
    <rect x={-34} y={-56} width={68} height={40} fill="#e2463f" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-36} r={11} fill="#ffd23f" stroke={INK} strokeWidth={3} />
  </g>
);

export const FirstAid: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-48} y={-72} width={96} height={72} rx={12} fill="#ffffff" stroke={INK} strokeWidth={SW} />
    <path d="M-12 -60 h24 v14 h14 v24 h-14 v14 h-24 v-14 h-14 v-24 h14 z" fill="#e2463f" stroke={INK} strokeWidth={3} />
    <rect x={-16} y={-86} width={32} height={16} rx={6} fill="none" stroke={INK} strokeWidth={SW} />
  </g>
);

export const Flashlight: React.FC<{ s?: number; on?: number }> = ({ s = 1, on = 0 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-50} y={-16} width={78} height={32} rx={10} fill="#ffd23f" stroke={INK} strokeWidth={SW} />
    <path d="M26 -24 L52 -30 L52 30 L26 24 Z" fill="#ffd23f" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={48} y={-28} width={8} height={56} fill={on > 0.5 ? "#fffbe0" : "#8a8a8a"} stroke={INK} strokeWidth={3} />
    <rect x={-20} y={-20} width={14} height={10} rx={3} fill="#e2463f" stroke={INK} strokeWidth={3} />
  </g>
);

export const OpenPack: React.FC<{ s?: number; fill?: number }> = ({ s = 1, fill = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={4} rx={90} ry={14} fill="#000" opacity={0.2} />
    <path d="M-78 0 L-70 -120 Q 0 -140 70 -120 L78 0 Z" fill="#5b6b2f" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <ellipse cx={0} cy={-124} rx={72} ry={18} fill="#2a3214" stroke={INK} strokeWidth={SW} />
    {fill > 0 && <ellipse cx={0} cy={-124} rx={60 * Math.min(1, fill)} ry={12} fill="#6f8238" />}
    <rect x={-50} y={-80} width={100} height={60} rx={12} fill="#6f8238" stroke={INK} strokeWidth={4} />
    <path d="M-62 -138 Q -100 -200 -40 -190" fill="none" stroke={INK} strokeWidth={6} />
  </g>
);

export const SodaCan: React.FC = () => (
  <g>
    <rect x={-17} y={-44} width={34} height={44} rx={6} fill="#e2463f" stroke={INK} strokeWidth={5} />
    <path d="M-17 -26 Q 0 -16 17 -30" stroke="#fff" strokeWidth={5} fill="none" />
    <rect x={-14} y={-48} width={28} height={6} rx={2} fill="#c9ccd4" stroke={INK} strokeWidth={3} />
  </g>
);

export const Burger: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 -40 Q -60 -96 0 -96 Q 60 -96 60 -40 Z" fill="#e0a04a" stroke={INK} strokeWidth={SW} />
    <circle cx={-20} cy={-74} r={4} fill="#fff6d0" />
    <circle cx={14} cy={-82} r={4} fill="#fff6d0" />
    <circle cx={30} cy={-64} r={4} fill="#fff6d0" />
    <path d="M-66 -40 L66 -40 L60 -28 L40 -36 L20 -26 L0 -36 L-20 -26 L-40 -36 L-60 -28 Z" fill="#5fbf4a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-62} y={-34} width={124} height={20} rx={10} fill="#6b3a24" stroke={INK} strokeWidth={5} />
    <path d="M-60 -14 Q -60 0 0 0 Q 60 0 60 -14 Z" fill="#e0a04a" stroke={INK} strokeWidth={SW} />
  </g>
);

export const Scale: React.FC<{ angle: number; left: React.ReactNode; right: React.ReactNode }> = ({ angle, left, right }) => {
  const L = 230;
  const rad = (angle * Math.PI) / 180;
  const lx = -L * Math.cos(rad);
  const ly = -L * Math.sin(rad);
  const rx = L * Math.cos(rad);
  const ry = L * Math.sin(rad);
  const pan = (x: number, y: number, item: React.ReactNode) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 L-70 110 M0 0 L70 110" stroke={INK} strokeWidth={4} />
      <path d="M-90 110 L90 110 Q 70 140 0 140 Q -70 140 -90 110 Z" fill="#d9b35a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <g transform="translate(0 112)">{item}</g>
    </g>
  );
  return (
    <g>
      <path d="M-90 0 L90 0 L60 -30 L-60 -30 Z" fill="#8a5a3a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={-14} y={-280} width={28} height={252} fill="#a8743f" stroke={INK} strokeWidth={SW} />
      <g transform="translate(0 -290)">
        <g transform={`rotate(${angle})`}>
          <rect x={-L - 10} y={-12} width={2 * L + 20} height={24} rx={12} fill="#d9b35a" stroke={INK} strokeWidth={SW} />
        </g>
        <circle cx={0} cy={0} r={22} fill="#ffd23f" stroke={INK} strokeWidth={SW} />
        {pan(lx, ly, left)}
        {pan(rx, ry, right)}
      </g>
    </g>
  );
};

export const Ladder: React.FC<{ len: number }> = ({ len }) => {
  const rungs = Math.floor(len / 70);
  return (
    <g>
      <rect x={-40} y={-len} width={14} height={len} rx={6} fill="#c28a4f" stroke={INK} strokeWidth={5} />
      <rect x={26} y={-len} width={14} height={len} rx={6} fill="#c28a4f" stroke={INK} strokeWidth={5} />
      {Array.from({ length: rungs }).map((_, i) => (
        <rect key={i} x={-28} y={-40 - i * 70} width={56} height={12} rx={5} fill="#a8743f" stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};

/** Two-storey house with a flat roof, origin bottom-left. */
export const House: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g>
    <rect x={0} y={-h} width={w} height={h} fill="#c9a27a" stroke={INK} strokeWidth={SW} />
    <rect x={-14} y={-h - 26} width={w + 28} height={30} fill="#7a5038" stroke={INK} strokeWidth={SW} />
    {[0, 1].map((f) =>
      [0, 1, 2].map((k) => (
        <g key={`${f}${k}`}>
          <rect x={40 + k * ((w - 80) / 3) + 10} y={-h + 60 + f * 200} width={(w - 80) / 3 - 20} height={90} fill="#3b4a63" stroke={INK} strokeWidth={5} />
          <rect x={40 + k * ((w - 80) / 3) + 4} y={-h + 60 + f * 200 + 18} width={(w - 80) / 3 - 8} height={14} rx={4} fill="#a9774a" stroke={INK} strokeWidth={3} transform={`rotate(${k % 2 ? 8 : -8} ${40 + k * ((w - 80) / 3) + (w - 80) / 6} ${-h + 85 + f * 200})`} />
        </g>
      )),
    )}
    <rect x={w / 2 - 50} y={-150} width={100} height={150} fill="#6b3a24" stroke={INK} strokeWidth={SW} />
    <path d={`M${w / 2 - 50} -150 L${w / 2 + 50} 0 M${w / 2 + 50} -150 L${w / 2 - 50} 0`} stroke="#a9774a" strokeWidth={14} />
  </g>
);

export const Car: React.FC<{ color?: string }> = ({ color = "#4f86c6" }) => (
  <g>
    <ellipse cx={0} cy={6} rx={240} ry={20} fill="#000" opacity={0.25} />
    <path d="M-220 -40 L-210 -110 Q -200 -130 -170 -132 L-120 -134 L-70 -210 Q -60 -222 -40 -222 L 90 -222 Q 110 -222 124 -206 L 180 -136 L 210 -130 Q 236 -124 236 -96 L 236 -40 Z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-100 -140 L-56 -202 L20 -202 L20 -140 Z" fill="#9fd0f0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M36 -140 L36 -202 L100 -202 L150 -140 Z" fill="#9fd0f0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-40 -190 L-10 -160 L-30 -150 L0 -130" stroke={INK} strokeWidth={3} fill="none" />
    <rect x={-230} y={-60} width={470} height={20} rx={8} fill="#3a3f4a" stroke={INK} strokeWidth={5} />
    <circle cx={-130} cy={-30} r={44} fill="#2b2b30" stroke={INK} strokeWidth={SW} />
    <circle cx={-130} cy={-30} r={18} fill="#8a8a90" />
    <circle cx={140} cy={-30} r={44} fill="#2b2b30" stroke={INK} strokeWidth={SW} />
    <circle cx={140} cy={-30} r={18} fill="#8a8a90" />
    <circle cx={224} cy={-104} r={12} fill="#fff3b0" stroke={INK} strokeWidth={4} />
  </g>
);

/** Interior cross-section of a shelter, origin bottom-left. */
export const Room: React.FC<{ w: number; h: number; doorShake: number }> = ({ w, h, doorShake }) => (
  <g>
    <rect x={0} y={-h} width={w} height={h} fill="#e0b98a" stroke={INK} strokeWidth={SW} />
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M${(i + 1) * (w / 7)} ${-h} L${(i + 1) * (w / 7)} 0`} stroke="#c99a68" strokeWidth={4} />
    ))}
    <rect x={-20} y={-h - 30} width={w + 40} height={34} fill="#3a2a30" stroke={INK} strokeWidth={SW} />
    <rect x={0} y={-24} width={w} height={24} fill="#7a5038" stroke={INK} strokeWidth={5} />
    {/* door (left) */}
    <g transform={`translate(${20 + doorShake * 6} 0) rotate(${doorShake * 2} 0 -100)`}>
      <rect x={0} y={-220} width={110} height={220} fill="#8a5a3a" stroke={INK} strokeWidth={SW} />
      <rect x={14} y={-200} width={82} height={80} fill="#6b3a24" stroke={INK} strokeWidth={4} />
      <rect x={14} y={-104} width={82} height={80} fill="#6b3a24" stroke={INK} strokeWidth={4} />
      <circle cx={92} cy={-110} r={8} fill="#ffd23f" stroke={INK} strokeWidth={3} />
    </g>
    {/* window (right) */}
    <g transform={`translate(${w - 200} ${-h + 110})`}>
      <rect x={0} y={0} width={160} height={150} fill="#1a2452" stroke={INK} strokeWidth={SW} />
      <circle cx={110} cy={40} r={18} fill="#f2efd8" opacity={0.9} />
      <path d="M80 0 L80 150 M0 75 L160 75" stroke={INK} strokeWidth={6} />
      <rect x={-12} y={146} width={184} height={16} rx={6} fill="#7a5038" stroke={INK} strokeWidth={5} />
    </g>
    {/* lamp */}
    <path d={`M${w / 2} ${-h} L${w / 2} ${-h + 60}`} stroke={INK} strokeWidth={4} />
    <path d={`M${w / 2 - 30} ${-h + 84} L${w / 2 + 30} ${-h + 84} L${w / 2 + 16} ${-h + 58} L${w / 2 - 16} ${-h + 58} Z`} fill="#3a3f4a" stroke={INK} strokeWidth={4} />
  </g>
);

export const SignPost: React.FC<{ label: string }> = ({ label }) => (
  <g>
    <rect x={-10} y={-300} width={20} height={300} fill="#8a5a3a" stroke={INK} strokeWidth={SW} />
    <path d="M-110 -300 L120 -300 L160 -262 L120 -224 L-110 -224 Z" fill="#33d17a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <text x={4} y={-249} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={36} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">
      {label}
    </text>
  </g>
);

/** Comic burst with text. */
export const Burst: React.FC<{ text: string; color: string; s: number; rot?: number; size?: number }> = ({ text, color, s, rot = 0, size = 64 }) => {
  const pts = Array.from({ length: 24 })
    .map((_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const r = i % 2 ? 120 : 160;
      return `${Math.cos(a) * r * 1.35},${Math.sin(a) * r * 0.8}`;
    })
    .join(" ");
  return (
    <g transform={`rotate(${rot}) scale(${s})`}>
      <polygon points={pts} fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={size} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
        {text}
      </text>
    </g>
  );
};

export const Bubble: React.FC<{ text: string; s: number; color?: string; size?: number }> = ({ text, s, color = "#ffffff", size = 54 }) => {
  const w = Math.max(90, text.length * size * 0.62 + 50);
  return (
    <g transform={`scale(${s})`}>
      <path d={`M${-w / 2} -110 h${w} a24 24 0 0 1 24 24 v52 a24 24 0 0 1 -24 24 h${-w / 2 + 30} l-30 34 l-4 -34 h${-w / 2 + 4} a24 24 0 0 1 -24 -24 v-52 a24 24 0 0 1 24 -24 z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <text x={0} y={-52 + size * 0.36} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={size} fill={INK}>
        {text}
      </text>
    </g>
  );
};

export const Arrow: React.FC<{ label: string; color: string; s: number; flip?: boolean }> = ({ label, color, s, flip }) => (
  <g transform={`scale(${s})`}>
    <g transform={flip ? "scale(-1 1)" : undefined}>
      <path d="M-120 -34 L40 -34 L40 -70 L130 0 L40 70 L40 34 L-120 34 Z" fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </g>
    <text x={flip ? 10 : -20} y={-92} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={46} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">
      {label}
    </text>
  </g>
);

export const ZombieHand: React.FC<{ grab: number }> = ({ grab }) => (
  <g>
    <rect x={-34} y={-10} width={68} height={210} rx={30} fill="#93c46c" stroke={INK} strokeWidth={SW} />
    <path d="M-34 120 l20 -12 l14 14 l20 -14 l14 12" stroke="#6d5c8f" strokeWidth={0} fill="none" />
    <rect x={-40} y={110} width={80} height={60} rx={10} fill="#6d5c8f" stroke={INK} strokeWidth={SW} />
    <ellipse cx={0} cy={-30} rx={62} ry={52} fill="#93c46c" stroke={INK} strokeWidth={SW} />
    {[-44, -16, 14, 42].map((fx, i) => (
      <g key={i} transform={`translate(${fx} -60) rotate(${(i - 1.5) * 10 + grab * (i - 1.5) * -6})`}>
        <rect x={-13} y={-80 + grab * 34} width={26} height={86 - grab * 34} rx={13} fill="#93c46c" stroke={INK} strokeWidth={SW} />
      </g>
    ))}
    <g transform={`translate(-62 -30) rotate(${-40 + grab * 30})`}>
      <rect x={-12} y={-56} width={24} height={60} rx={12} fill="#93c46c" stroke={INK} strokeWidth={SW} />
    </g>
    <path d="M-20 0 l10 8 M10 -6 l8 10" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
);

import React from "react";
import { mix } from "./math";

export const INK = "#1d1a26";
const SW = 6;

export type Pose = {
  walk?: number; // gait phase in radians
  walkAmp?: number; // 0..1
  run?: number; // 0..1 blends walk into run
  armF?: [number, number]; // shoulder fwd deg, elbow bend deg
  armB?: [number, number];
  legF?: [number, number]; // hip fwd deg, knee bend deg
  legB?: [number, number];
  lean?: number;
  bob?: number;
  headTilt?: number;
  mouth?: "smile" | "o" | "shh" | "flat" | "grin" | "worried" | "zombie";
  look?: number;
  lookY?: number;
  blink?: number;
  brows?: "normal" | "worried" | "angry" | "up";
  pack?: boolean;
  squash?: number;
  eyesGlow?: number;
  cloth?: boolean; // wet cloth over mouth and nose
  clothColor?: string; // bandana colour (defaults to wet blue cloth)
  antenna?: boolean; // walkie-talkie peeking out of the front pocket
  tied?: boolean; // duct tape around the torso
};

export type Style =
  | "cap"
  | "ponytail"
  | "beanie"
  | "zombieA"
  | "zombieB"
  | "zombieC"
  | "tricorn"
  | "bonnet"
  | "hood"
  | "old"
  | "granny"
  | "thug"
  | "boss"
  | "tracksuit";

type Palette = {
  skin: string;
  top: string;
  pants: string;
  shoes: string;
  hair: string;
  hat: string;
};

const PAL: Record<Style, Palette> = {
  cap: { skin: "#f2c29b", top: "#ff7a1a", pants: "#2f4b8f", shoes: "#2a2a35", hair: "#3a2416", hat: "#e0352f" },
  ponytail: { skin: "#d39a6f", top: "#19b3a6", pants: "#3b3b5c", shoes: "#f0f0f0", hair: "#5a2f1c", hat: "#5a2f1c" },
  beanie: { skin: "#9a643f", top: "#6f8f38", pants: "#4a3b2a", shoes: "#3a2a20", hair: "#2a1a10", hat: "#c43c5a" },
  zombieA: { skin: "#93c46c", top: "#6d5c8f", pants: "#4d4a63", shoes: "#3a3340", hair: "#2f3a24", hat: "#000" },
  zombieB: { skin: "#7fb59a", top: "#a0574a", pants: "#3d4a5c", shoes: "#2e2e2e", hair: "#46352a", hat: "#000" },
  zombieC: { skin: "#a7c25a", top: "#4f7a8f", pants: "#5b4a3a", shoes: "#2e2e2e", hair: "#1f1f1f", hat: "#000" },
  tricorn: { skin: "#f0c8a0", top: "#7a4a2a", pants: "#d8c8a0", shoes: "#2a2a35", hair: "#e8e4dc", hat: "#2a2a35" },
  bonnet: { skin: "#e8b48c", top: "#b8323c", pants: "#5a3a5a", shoes: "#3a2a20", hair: "#5a2f1c", hat: "#fbf6ea" },
  hood: { skin: "#c49070", top: "#3a3440", pants: "#2e2a30", shoes: "#1e1e22", hair: "#1e1e22", hat: "#2a2630" },
  old: { skin: "#efc4a0", top: "#8a5a3a", pants: "#4a4a5a", shoes: "#2a2a35", hair: "#e8e6e0", hat: "#e8e6e0" },
  granny: { skin: "#f0c4a4", top: "#8a4aa8", pants: "#5a3a6a", shoes: "#3a2a30", hair: "#b8b0b8", hat: "#e0457a" },
  thug: { skin: "#c49070", top: "#2a2a34", pants: "#22222a", shoes: "#141418", hair: "#141418", hat: "#1e1e26" },
  tracksuit: { skin: "#e8b898", top: "#2f5fd0", pants: "#24408f", shoes: "#f0f0f0", hair: "#3a2a1a", hat: "#3a2a1a" },
  boss: { skin: "#d8a07a", top: "#3a1a1a", pants: "#22222a", shoes: "#141418", hair: "#141418", hat: "#2a1212" },
};

const isZ = (s: Style) => s.startsWith("zombie");

/** Standard gait for a phase. */
export const gait = (phase: number, amp = 1, run = 0): Pose => {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const hip = (26 + run * 18) * amp;
  const arm = (26 + run * 30) * amp;
  return {
    legF: [hip * s, Math.max(0, (20 + run * 55) * amp * Math.sin(phase + 1.2))],
    legB: [-hip * s, Math.max(0, (20 + run * 55) * amp * Math.sin(phase + Math.PI + 1.2))],
    armF: [-arm * s, (12 + run * 70) * amp],
    armB: [arm * s, (12 + run * 70) * amp],
    bob: -Math.abs(c) * (7 + run * 8) * amp,
    lean: run * 9 * amp,
  };
};

/** Zombie shamble. */
export const shamble = (phase: number, amp = 1): Pose => {
  const s = Math.sin(phase);
  return {
    legF: [16 * s * amp, Math.max(0, 14 * Math.sin(phase + 1) * amp)],
    legB: [-16 * s * amp, Math.max(0, 14 * Math.sin(phase + Math.PI + 1) * amp)],
    armF: [82 + 8 * Math.sin(phase * 0.5), 8],
    armB: [74 + 8 * Math.sin(phase * 0.5 + 1), 14],
    bob: -Math.abs(Math.cos(phase)) * 5 * amp,
    lean: 8,
    headTilt: 10 + 6 * Math.sin(phase * 0.5),
    mouth: "zombie",
  };
};

const Limb: React.FC<{
  x: number;
  y: number;
  a1: number;
  a2: number;
  l1: number;
  l2: number;
  w: number;
  color: string;
  color2?: string;
  end: React.ReactNode;
  forward?: 1 | -1;
}> = ({ x, y, a1, a2, l1, l2, w, color, color2, end, forward = -1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-a1})`}>
    <rect x={-w / 2} y={-w / 2} width={w} height={l1 + w} rx={w / 2} fill={color} stroke={INK} strokeWidth={SW} />
    <g transform={`translate(0 ${l1}) rotate(${a2 * forward})`}>
      <rect
        x={-w / 2 + 1}
        y={-w / 2}
        width={w - 2}
        height={l2 + w / 2}
        rx={(w - 2) / 2}
        fill={color2 ?? color}
        stroke={INK}
        strokeWidth={SW}
      />
      <g transform={`translate(0 ${l2})`}>{end}</g>
    </g>
  </g>
);

const Mouth: React.FC<{ m: Pose["mouth"]; skin: string }> = ({ m, skin }) => {
  const cx = 40;
  const cy = -352;
  switch (m) {
    case "o":
      return (
        <g>
          <ellipse cx={cx} cy={cy + 4} rx={15} ry={20} fill="#5a1620" stroke={INK} strokeWidth={5} />
          <ellipse cx={cx} cy={cy + 14} rx={9} ry={6} fill="#ff7a8a" />
        </g>
      );
    case "shh":
      return <ellipse cx={cx} cy={cy} rx={9} ry={8} fill="#5a1620" stroke={INK} strokeWidth={4} />;
    case "flat":
      return <path d={`M${cx - 16} ${cy} L${cx + 16} ${cy}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "worried":
      return (
        <path
          d={`M${cx - 18} ${cy + 4} q 9 -10 18 0 q 9 10 18 0`}
          fill="none"
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
        />
      );
    case "grin":
      return (
        <g>
          <path d={`M${cx - 26} ${cy - 8} Q ${cx} ${cy + 34} ${cx + 26} ${cy - 8} Z`} fill="#5a1620" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M${cx - 22} ${cy - 6} L${cx + 22} ${cy - 6} L${cx + 18} ${cy + 3} L${cx - 18} ${cy + 3} Z`} fill="#fff" />
        </g>
      );
    case "zombie":
      return (
        <g>
          <path
            d={`M${cx - 26} ${cy - 4} L${cx + 24} ${cy - 10} L${cx + 20} ${cy + 18} Q ${cx} ${cy + 26} ${cx - 22} ${cy + 16} Z`}
            fill="#3a0d14"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path d={`M${cx - 18} ${cy - 3} l6 9 l5 -10 l6 9 l5 -10 l6 8 l5 -9`} fill="#f4f0d0" stroke={INK} strokeWidth={2} />
          <rect x={cx - 6} y={cy + 12} width={9} height={9} fill={skin} opacity={0.0} />
        </g>
      );
    default:
      return (
        <path
          d={`M${cx - 18} ${cy - 4} Q ${cx} ${cy + 16} ${cx + 18} ${cy - 4}`}
          fill="none"
          stroke={INK}
          strokeWidth={6}
          strokeLinecap="round"
        />
      );
  }
};

const Eyes: React.FC<{ p: Pose; zombie: boolean; glowOnly?: boolean }> = ({ p, zombie, glowOnly }) => {
  const look = (p.look ?? 0.6) * 6;
  const lookY = (p.lookY ?? 0) * 5;
  const blink = p.blink ?? 0;
  const ry = 21 * (1 - blink * 0.92);
  const glow = p.eyesGlow ?? 0;
  if (zombie) {
    const eyeCol = glow > 0 ? mix("#f6f2d0", "#d8ff4a", glow) : "#f6f2d0";
    return (
      <g>
        {glow > 0 && (
          <g opacity={glow}>
            <circle cx={2} cy={-400} r={46} fill="url(#zglow)" />
            <circle cx={46} cy={-396} r={36} fill="url(#zglow)" />
          </g>
        )}
        <ellipse cx={2} cy={-400} rx={22} ry={24 * (1 - blink * 0.9)} fill={eyeCol} stroke={glowOnly ? "none" : INK} strokeWidth={5} />
        <circle cx={6 + look * 0.5} cy={-398 + lookY} r={5} fill={glow > 0.5 ? "#4a6a00" : INK} />
        <ellipse cx={46} cy={-394} rx={14} ry={11 * (1 - blink * 0.9)} fill={eyeCol} stroke={glowOnly ? "none" : INK} strokeWidth={5} />
        <circle cx={48 + look * 0.4} cy={-393 + lookY} r={4} fill={glow > 0.5 ? "#4a6a00" : INK} />
        {!glowOnly && (
          <path d="M30 -408 L62 -404" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        )}
      </g>
    );
  }
  const white = glow > 0 ? mix("#ffffff", "#ffffff", 1) : "#ffffff";
  return (
    <g>
      <ellipse cx={2} cy={-398} rx={16} ry={ry} fill={white} stroke={glowOnly ? "none" : INK} strokeWidth={5} />
      <ellipse cx={46} cy={-398} rx={16} ry={ry} fill={white} stroke={glowOnly ? "none" : INK} strokeWidth={5} />
      {blink < 0.7 && (
        <g>
          <circle cx={4 + look} cy={-396 + lookY} r={8} fill={INK} />
          <circle cx={48 + look} cy={-396 + lookY} r={8} fill={INK} />
          <circle cx={7 + look} cy={-400 + lookY} r={2.6} fill="#fff" />
          <circle cx={51 + look} cy={-400 + lookY} r={2.6} fill="#fff" />
        </g>
      )}
    </g>
  );
};

const Brows: React.FC<{ b: Pose["brows"] }> = ({ b }) => {
  const y = -428;
  let d1 = `M-12 ${y} L14 ${y - 2}`;
  let d2 = `M34 ${y - 2} L60 ${y}`;
  if (b === "worried") {
    d1 = `M-12 ${y + 2} L14 ${y - 8}`;
    d2 = `M34 ${y - 8} L60 ${y + 2}`;
  } else if (b === "angry") {
    d1 = `M-12 ${y - 8} L14 ${y + 4}`;
    d2 = `M34 ${y + 4} L60 ${y - 8}`;
  } else if (b === "up") {
    d1 = `M-12 ${y - 10} L14 ${y - 14}`;
    d2 = `M34 ${y - 14} L60 ${y - 10}`;
  }
  return (
    <g stroke={INK} strokeWidth={7} strokeLinecap="round">
      <path d={d1} />
      <path d={d2} />
    </g>
  );
};

const HairBack: React.FC<{ style: Style; pal: Palette; t: number }> = ({ style, pal, t }) => {
  if (style === "ponytail") {
    const sw = Math.sin(t * 6) * 8;
    return (
      <g transform={`rotate(${sw} -70 -410)`}>
        <ellipse cx={-102} cy={-392} rx={34} ry={48} fill={pal.hair} stroke={INK} strokeWidth={SW} transform="rotate(-25 -102 -392)" />
        <rect x={-82} y={-420} width={20} height={26} rx={6} fill="#ffd23f" stroke={INK} strokeWidth={4} />
      </g>
    );
  }
  return null;
};

const HairTop: React.FC<{ style: Style; pal: Palette }> = ({ style, pal }) => {
  if (style === "cap") {
    return (
      <g>
        <path d="M-82 -404 Q -80 -486 6 -488 Q 88 -486 90 -412 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M60 -418 Q 120 -424 150 -408 Q 120 -398 70 -402 Z" fill={mix(pal.hat, "#000000", 0.25)} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={22} cy={-448} r={17} fill="#fff" stroke={INK} strokeWidth={4} />
        <path d="M14 -448 l8 -8 l8 8 l-8 8 z" fill={pal.hat} />
        <path d="M-82 -404 Q -84 -376 -70 -362 L-62 -398 Z" fill={pal.hair} stroke={INK} strokeWidth={4} />
      </g>
    );
  }
  if (style === "ponytail") {
    return (
      <path
        d="M-84 -380 Q -96 -482 8 -484 Q 92 -480 88 -410 Q 50 -446 -6 -440 Q -40 -420 -60 -360 Z"
        fill={pal.hair}
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
    );
  }
  if (style === "beanie") {
    return (
      <g>
        <path d="M-84 -410 Q -84 -500 4 -502 Q 92 -500 90 -414 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <rect x={-90} y={-428} width={184} height={34} rx={14} fill={mix(pal.hat, "#000000", 0.18)} stroke={INK} strokeWidth={SW} />
        <circle cx={4} cy={-506} r={20} fill="#f4e6d0" stroke={INK} strokeWidth={SW} />
        <path d="M-40 -428 L-40 -394 M-10 -428 L-10 -394 M20 -428 L20 -394 M50 -428 L50 -394" stroke={INK} strokeWidth={3} opacity={0.4} />
      </g>
    );
  }
  if (style === "tricorn") {
    return (
      <g>
        <path d="M-86 -392 Q -90 -440 -60 -456 L 70 -456 Q 96 -440 92 -396 Q 60 -430 4 -432 Q -50 -430 -86 -392 Z" fill={pal.hair} stroke={INK} strokeWidth={5} />
        <path d="M-104 -436 Q -60 -470 6 -500 Q 70 -470 112 -436 Q 60 -448 6 -446 Q -50 -448 -104 -436 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-60 -452 Q 6 -560 72 -452 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-96 -438 Q 6 -470 104 -438" fill="none" stroke="#c9a640" strokeWidth={5} />
      </g>
    );
  }
  if (style === "bonnet") {
    return (
      <g>
        <path d="M-84 -380 Q -96 -470 8 -476 Q 92 -470 88 -410 Q 50 -440 -6 -436 Q -40 -416 -60 -360 Z" fill={pal.hair} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-96 -396 Q -100 -500 6 -506 Q 104 -500 96 -420 Q 60 -460 4 -458 Q -50 -452 -96 -396 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-90 -410 q 10 -12 20 0 q 10 -12 20 0 q 10 -12 20 0" fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
      </g>
    );
  }
  if (style === "old") {
    return (
      <g>
        <path d="M-84 -376 Q -96 -440 -56 -452 Q -66 -420 -58 -392 Z" fill={pal.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-60 -462 Q 0 -486 60 -466" fill="none" stroke={INK} strokeWidth={3} opacity={0.35} />
        <path d="M-30 -332 Q 30 -300 96 -340 Q 96 -290 40 -276 Q -10 -280 -30 -332 Z" fill={pal.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M18 -366 Q 46 -378 76 -364" fill="none" stroke={pal.hair} strokeWidth={10} strokeLinecap="round" />
        <circle cx={2} cy={-398} r={22} fill="none" stroke={INK} strokeWidth={5} />
        <circle cx={48} cy={-398} r={20} fill="none" stroke={INK} strokeWidth={5} />
        <path d="M24 -400 L26 -400 M-20 -402 L-70 -410" stroke={INK} strokeWidth={5} />
      </g>
    );
  }
  if (style === "granny") {
    return (
      <g>
        <path d="M-96 -360 Q -110 -490 8 -496 Q 110 -490 98 -410 Q 70 -446 10 -448 Q -46 -446 -70 -396 L -70 -330 Q -84 -330 -96 -360 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={-40} cy={-460} r={7} fill="#fff" opacity={0.8} />
        <circle cx={20} cy={-476} r={7} fill="#fff" opacity={0.8} />
        <circle cx={66} cy={-450} r={6} fill="#fff" opacity={0.8} />
        <circle cx={-76} cy={-410} r={6} fill="#fff" opacity={0.8} />
        <path d="M-70 -334 l-18 34 l26 -8 z" fill={pal.hat} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-60 -440 Q -20 -452 30 -444" fill="none" stroke={pal.hair} strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  }
  if (style === "tracksuit") {
    return (
      <g>
        <path d="M-86 -392 Q -96 -480 6 -484 Q 90 -480 90 -420 Q 60 -448 10 -446 Q -40 -440 -66 -396 Z" fill={pal.hair} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M14 -366 Q 46 -380 80 -364 Q 60 -356 46 -362 Q 32 -356 14 -366 Z" fill={pal.hair} stroke={INK} strokeWidth={3} />
      </g>
    );
  }
  if (style === "thug" || style === "boss") {
    return (
      <g>
        <path d="M-108 -320 Q -122 -510 8 -512 Q 120 -504 104 -416 Q 96 -450 40 -460 Q -40 -460 -70 -390 L -64 -310 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {style === "boss" && <path d="M-40 -500 l12 -30 l14 24 l14 -30 l12 30" fill="none" stroke="#ff3b3b" strokeWidth={6} strokeLinejoin="round" />}
      </g>
    );
  }
  if (style === "hood") {
    return (
      <path d="M-104 -330 Q -116 -500 8 -504 Q 116 -496 100 -420 Q 92 -446 40 -456 Q -40 -456 -66 -390 L -60 -320 Z" fill={pal.hat} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    );
  }
  // zombie: messy tufts
  return (
    <g fill={pal.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round">
      <path d="M-70 -430 L-50 -478 L-30 -444 L-8 -490 L8 -448 L36 -484 L44 -446 L74 -462 L62 -420 Q 0 -452 -70 -430 Z" />
    </g>
  );
};

export type FigureProps = {
  x: number;
  y: number;
  s?: number;
  facing?: 1 | -1;
  style?: Style;
  pose?: Pose;
  t?: number;
  emissiveOnly?: boolean;
  handItem?: React.ReactNode;
  backItem?: React.ReactNode;
  shadow?: boolean;
  rot?: number;
};

export const Figure: React.FC<FigureProps> = ({
  x,
  y,
  s = 1,
  facing = 1,
  style = "cap",
  pose = {},
  t = 0,
  emissiveOnly,
  handItem,
  backItem,
  shadow = true,
  rot = 0,
}) => {
  const pal = PAL[style];
  const z = isZ(style);
  const bob = pose.bob ?? 0;
  const lean = pose.lean ?? 0;
  const sq = pose.squash ?? 1;
  const armF = pose.armF ?? [6, 10];
  const armB = pose.armB ?? [-6, 10];
  const legF = pose.legF ?? [0, 0];
  const legB = pose.legB ?? [0, 0];
  const tilt = pose.headTilt ?? 0;
  const backCol = mix(pal.top, "#000000", 0.22);
  const backPants = mix(pal.pants, "#000000", 0.22);
  const skinB = mix(pal.skin, "#000000", 0.15);
  const hand = (c: string) => <circle cx={0} cy={4} r={17} fill={c} stroke={INK} strokeWidth={SW} />;
  const shoe = (c: string) => (
    <g>
      <rect x={-20} y={-8} width={58} height={28} rx={13} fill={c} stroke={INK} strokeWidth={SW} />
      <path d="M-18 14 L36 14" stroke="#ffffff" strokeWidth={4} opacity={0.7} />
    </g>
  );

  const head = (
    <g transform={`translate(10 -312) rotate(${tilt}) translate(-10 312)`}>
      <HairBack style={style} pal={pal} t={t} />
      {!emissiveOnly && (
        <g>
          <rect x={-8} y={-330} width={36} height={34} fill={pal.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={-40} cy={-388} r={17} fill={pal.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={10} cy={-392} r={82} fill={pal.skin} stroke={INK} strokeWidth={SW} />
          {z && (
            <g>
              <path d="M-40 -360 l20 6 M-34 -368 l4 14 M-26 -366 l4 14" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              <circle cx={-6} cy={-440} r={10} fill={mix(pal.skin, "#3d5a20", 0.4)} opacity={0.6} />
              <circle cx={56} cy={-350} r={7} fill={mix(pal.skin, "#3d5a20", 0.4)} opacity={0.6} />
            </g>
          )}
          {!z && <ellipse cx={58} cy={-364} rx={12} ry={8} fill="#ff8f8f" opacity={0.45} />}
          <path d="M66 -386 Q 80 -378 66 -370" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <Mouth m={pose.mouth ?? (z ? "zombie" : "smile")} skin={pal.skin} />
          {pose.cloth && (
            <g>
              <path d="M-30 -382 Q 30 -392 92 -374 L 86 -326 Q 30 -306 -24 -330 Z" fill={pose.clothColor ?? "#7fb8d8"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M-14 -366 Q 30 -372 80 -360 M-10 -348 Q 30 -350 76 -342" stroke={mix(pose.clothColor ?? "#7fb8d8", "#000000", 0.3)} strokeWidth={3} fill="none" />
            </g>
          )}
          {!z && <Brows b={pose.brows ?? "normal"} />}
          <HairTop style={style} pal={pal} />
        </g>
      )}
      <Eyes p={pose} zombie={z} glowOnly={emissiveOnly} />
    </g>
  );

  if (emissiveOnly) {
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * facing} ${s})`}>
        <g transform={`translate(0 ${bob}) rotate(${lean} 0 -165) scale(${1 / Math.sqrt(sq)} ${sq})`}>{head}</g>
      </g>
    );
  }

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * facing} ${s})`}>
      {shadow && <ellipse cx={8} cy={8} rx={92} ry={16} fill="#000" opacity={0.22} />}
      <g transform={`scale(${1 / Math.sqrt(sq)} ${sq})`}>
        <g transform={`translate(0 ${bob})`}>
          {/* back leg */}
          <Limb x={-14} y={-170} a1={legB[0]} a2={legB[1]} l1={78} l2={70} w={36} color={backPants} end={shoe(mix(pal.shoes, "#000000", 0.2))} forward={1} />
          <g transform={`rotate(${lean} 0 -165)`}>
            {/* back arm */}
            <Limb x={-14} y={-282} a1={armB[0]} a2={armB[1]} l1={70} l2={62} w={32} color={backCol} end={hand(skinB)} />
            {backItem}
            {pose.pack && (
              <g>
                <rect x={-104} y={-296} width={70} height={118} rx={20} fill="#5b6b2f" stroke={INK} strokeWidth={SW} />
                <rect x={-98} y={-236} width={52} height={40} rx={10} fill="#6f8238" stroke={INK} strokeWidth={4} />
                <path d="M-90 -296 Q -70 -320 -46 -298" fill="none" stroke={INK} strokeWidth={5} />
              </g>
            )}
            {/* torso */}
            <path
              d="M-58 -300 Q 0 -318 60 -300 L 56 -176 Q 0 -160 -54 -176 Z"
              fill={pal.top}
              stroke={INK}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
            {z ? (
              <g>
                <path d="M-54 -176 l12 -20 l10 18 l14 -24 l12 22 l14 -16 l12 20 l14 -18 l10 16" fill="none" stroke={INK} strokeWidth={4} />
                <path d="M10 -270 l18 30 M-30 -250 l10 22" stroke={mix(pal.top, "#000000", 0.4)} strokeWidth={6} strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <path d="M20 -298 L18 -176" stroke={INK} strokeWidth={3} opacity={0.5} />
                <path d="M-30 -214 Q 20 -206 52 -214 L50 -186 Q 10 -178 -28 -186 Z" fill={mix(pal.top, "#000000", 0.12)} stroke={INK} strokeWidth={4} />
                {pose.pack && <path d="M-40 -298 Q -30 -240 -44 -190" fill="none" stroke="#3e4a1c" strokeWidth={12} strokeLinecap="round" />}
              </g>
            )}
            {style === "tracksuit" && (
              <path d="M-50 -292 L-46 -180 M-38 -294 L-34 -178" stroke="#ffffff" strokeWidth={6} />
            )}
            {pose.antenna && (
              <g>
                <path d="M26 -232 L30 -300" stroke={INK} strokeWidth={7} strokeLinecap="round" />
                <circle cx={30} cy={-302} r={7} fill="#ff3b3b" stroke={INK} strokeWidth={3} />
                <rect x={4} y={-246} width={50} height={40} rx={8} fill={mix(pal.top, "#ffffff", 0.25)} stroke={INK} strokeWidth={4} />
              </g>
            )}
            {head}
          </g>
          {/* front leg */}
          <Limb x={14} y={-170} a1={legF[0]} a2={legF[1]} l1={78} l2={70} w={38} color={pal.pants} end={shoe(pal.shoes)} forward={1} />
          <g transform={`rotate(${lean} 0 -165)`}>
            {/* belt line covering hips */}
            <path d="M-50 -180 Q 0 -168 52 -180 L 50 -150 Q 0 -140 -48 -150 Z" fill={pal.pants} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            {pose.tied && (
              <g>
                <path d="M-64 -262 Q 0 -246 66 -262 L 66 -238 Q 0 -222 -64 -238 Z" fill="#c8c8d0" stroke={INK} strokeWidth={4} />
                <path d="M-64 -214 Q 0 -198 66 -214 L 66 -190 Q 0 -174 -64 -190 Z" fill="#c8c8d0" stroke={INK} strokeWidth={4} />
              </g>
            )}
            {/* front arm */}
            <Limb
              x={18}
              y={-282}
              a1={armF[0]}
              a2={armF[1]}
              l1={70}
              l2={62}
              w={34}
              color={pal.top}
              end={
                <g>
                  {handItem}
                  {hand(pal.skin)}
                </g>
              }
            />
          </g>
        </g>
      </g>
    </g>
  );
};

export const GlowDefs: React.FC = () => (
  <defs>
    <radialGradient id="zglow">
      <stop offset="0%" stopColor="#e4ff6a" stopOpacity={0.9} />
      <stop offset="45%" stopColor="#b6ff2a" stopOpacity={0.35} />
      <stop offset="100%" stopColor="#b6ff2a" stopOpacity={0} />
    </radialGradient>
  </defs>
);

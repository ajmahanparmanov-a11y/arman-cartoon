import React, { createContext, useContext } from "react";
import { C } from "./lib";

export type Style = "flat" | "pixel" | "paper" | "neon" | "clay" | "wire";
export const StyleCtx = createContext<{ st: Style; bare?: boolean }>({ st: "flat" });
const OUT = 11;
export const NEON_BG = "#0C0524";
export const WIRE_BG = "#160D29";
const neonMap: Record<string, string> = {
  [C.ink]: "#38F2FF", [C.orange]: "#FF8420", [C.dark]: "#FF4A1C", [C.cream]: "#FFD98A", [C.red]: "#FF2E78", [C.white]: "#FFFFFF", [C.pink]: "#FF6FD0",
};
export const tint = (st: Style, f: string) => (st === "neon" ? neonMap[f] ?? f : st === "wire" ? "#8DF0C8" : f);

/** Все SVG-фильтры материалов. Подключать один раз на кадр. */
export const Defs: React.FC<{ seed: number }> = ({ seed }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <filter id="paper" x="-25%" y="-25%" width="150%" height="170%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed={seed % 5} result="edge" />
        <feDisplacementMap in="SourceGraphic" in2="edge" scale="5" result="cut" />
        <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="3" seed="8" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .35 .35 0 0 -.27" result="grain" />
        <feComposite in="grain" in2="cut" operator="in" result="g" />
        <feMerge result="m"><feMergeNode in="cut" /><feMergeNode in="g" /></feMerge>
        <feDropShadow in="m" dx="5" dy="10" stdDeviation="5" floodColor="#2a1430" floodOpacity=".5" />
      </filter>
      <filter id="clay" x="-25%" y="-25%" width="150%" height="170%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed={seed % 7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="6" result="src" />
        <feGaussianBlur in="src" stdDeviation="11" result="b" />
        <feColorMatrix in="b" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="h0" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .12 0 0 0" result="nh" />
        <feComposite in="h0" in2="nh" operator="arithmetic" k2="1" k3=".55" result="h" />
        <feDiffuseLighting in="h" surfaceScale="16" diffuseConstant="1.15" lightingColor="#fff6ea" result="dl"><feDistantLight azimuth="238" elevation="50" /></feDiffuseLighting>
        <feComposite in="src" in2="dl" operator="arithmetic" k1="1.12" k2=".1" result="lit" />
        <feSpecularLighting in="h" surfaceScale="12" specularConstant=".55" specularExponent="22" lightingColor="#fff" result="sp"><feDistantLight azimuth="238" elevation="52" /></feSpecularLighting>
        <feComposite in="sp" in2="src" operator="in" result="sp2" />
        <feComposite in="lit" in2="sp2" operator="arithmetic" k2="1" k3=".55" result="l2" />
        <feComposite in="l2" in2="src" operator="in" result="fin" />
        <feDropShadow in="fin" dx="4" dy="9" stdDeviation="7" floodColor="#3a1226" floodOpacity=".45" />
      </filter>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="a" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
        <feMerge><feMergeNode in="a" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="pixel" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood x="6" y="6" width="2" height="2" floodColor="#000" />
        <feComposite width="12" height="12" />
        <feTile result="grid" />
        <feComposite in="SourceGraphic" in2="grid" operator="in" />
        <feMorphology operator="dilate" radius="6" />
      </filter>
    </defs>
  </svg>
);

/** Материал: на группу целиком накладывает фактуру текущего стиля */
export const Mat: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { st, bare } = useContext(StyleCtx);
  if (bare || (st !== "paper" && st !== "clay")) return <>{children}</>;
  return <StyleCtx.Provider value={{ st, bare: true }}><g filter={`url(#${st})`}>{children}</g></StyleCtx.Provider>;
};

/** Деталь: фигура или трубка (w) с контуром по правилам стиля */
export const S: React.FC<{ d: string; fill: string; w?: number; o?: number; plain?: boolean }> = ({ d, fill, w, o = OUT, plain }) => {
  const { st } = useContext(StyleCtx);
  const j = { strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const c = tint(st, fill);
  const bg = st === "wire" ? WIRE_BG : NEON_BG;
  if (st === "neon" || st === "wire") {
    const sw = st === "wire" ? 4 : 8;
    if (w) return <g fill="none" {...j}><path d={d} stroke={c} strokeWidth={w} /><path d={d} stroke={bg} strokeWidth={Math.max(2, w - sw * 2)} /></g>;
    return <path d={d} fill={plain ? c : bg} stroke={c} strokeWidth={plain ? 0 : sw} {...j} />;
  }
  if (st === "paper") return <Mat>{w ? <g fill="none" {...j}>{!plain && <path d={d} stroke="#FFFDF7" strokeWidth={w + 12} />}<path d={d} stroke={fill} strokeWidth={w} /></g> : <path d={d} fill={fill} stroke="#FFFDF7" strokeWidth={plain ? 0 : 11} paintOrder="stroke" {...j} />}</Mat>;
  if (st === "clay") return <Mat>{w ? <path d={d} fill="none" stroke={fill} strokeWidth={w + 6} {...j} /> : <path d={d} fill={fill} stroke={fill} strokeWidth={plain ? 0 : 8} {...j} />}</Mat>;
  const oo = st === "pixel" ? o + 4 : o;
  if (w) return <g fill="none" {...j}>{!plain && <path d={d} stroke={C.ink} strokeWidth={w + oo * 2} />}<path d={d} stroke={fill} strokeWidth={w} /></g>;
  return <path d={d} fill={fill} stroke={C.ink} strokeWidth={plain ? 0 : oo * 2} paintOrder="stroke" {...j} />;
};
/** Тонкая линия (рот, усы) */
export const Ln: React.FC<{ d: string; w?: number; c?: string }> = ({ d, w = 9, c = C.ink }) => {
  const { st } = useContext(StyleCtx);
  return <path d={d} fill="none" stroke={tint(st, c)} strokeWidth={st === "wire" ? 4 : st === "pixel" ? w + 5 : w} strokeLinecap="round" strokeLinejoin="round" />;
};
export const ell = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
export const rrect = (x: number, y: number, w: number, h: number, r = 14) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

import React, { useContext } from "react";
import { C, rnd } from "./lib";
import { ell, Mat, NEON_BG, rrect, S, Style, StyleCtx } from "./material";

const PAL: Record<Style, { sky: string; sun: string; cloud: string; far: string[]; near: string[]; win: string; ground: string; road: string; bush: string }> = {
  flat: { sky: "#6FD3FF", sun: "#FFE36B", cloud: "#FFFFFF", far: ["#5BA8F5", "#6E95F0", "#549BEA"], near: ["#FF9EC0", "#FFCB1F", "#9A6BFF", "#FF6B57"], win: "#FFF4C2", ground: "#4ED08A", road: "#3B2C5E", bush: "#1FAF72" },
  pixel: { sky: "#7BD8FF", sun: "#FFF27A", cloud: "#FFFFFF", far: ["#5D8BF4", "#6E7BF0", "#4F7AE0"], near: ["#FF77A8", "#FFA300", "#83769C", "#FF004D"], win: "#FFF1A8", ground: "#00C853", road: "#5F3B1E", bush: "#008751" },
  paper: { sky: "#F7D9A4", sun: "#F2684A", cloud: "#FFF8EA", far: ["#8FC1B5", "#A7CFC0", "#7FB3A8"], near: ["#EFA18A", "#5D8AA8", "#E7B84B", "#C76B6B"], win: "#FFF3D6", ground: "#6E9F5B", road: "#3F5E46", bush: "#4F8450" },
  neon: { sky: NEON_BG, sun: "#FF2E9A", cloud: "#5B4BFF", far: ["#3D2BFF", "#5A35FF", "#3D2BFF"], near: ["#FF2E9A", "#28E0FF", "#A24BFF", "#38FFB0"], win: "#FFE45C", ground: "#28E0FF", road: NEON_BG, bush: "#38FFB0" },
  clay: { sky: "#9FD8F2", sun: "#FFD23F", cloud: "#FFFFFF", far: ["#7FA7E8", "#8FB4EE", "#7299DC"], near: ["#F58FB0", "#F7B733", "#8D79E0", "#EE6352"], win: "#FFF2C4", ground: "#67C26B", road: "#8A5A3C", bush: "#3FA35B" },
  wire: { sky: "#160D29", sun: "#fff", cloud: "#fff", far: ["#fff"], near: ["#fff"], win: "#fff", ground: "#fff", road: "#160D29", bush: "#fff" },
};
const W = 1080;
/** Бесконечная улица: n объектов с периодом, сдвиг с параллаксом */
const strip = (scroll: number, period: number, draw: (i: number, x: number) => React.ReactNode) => {
  const i0 = Math.floor((scroll - 420) / period), n = Math.ceil((W + 840) / period);
  return Array.from({ length: n + 1 }, (_, j) => i0 + j).map((i) => <g key={i}>{draw(i, i * period - scroll)}</g>);
};
export const World: React.FC<{ scroll: number; t: number; ground?: number }> = ({ scroll, t, ground = 1010 }) => {
  const { st } = useContext(StyleCtx);
  const p = PAL[st], cl = p.cloud, noOut = st === "flat" || st === "pixel";
  return (
    <g>
      <rect x="-100" y="-100" width={W + 200} height="2120" fill={p.sky} />
      <g transform={`translate(${820 - scroll * 0.01} 560) rotate(${t * 14})`}>
        <Mat><g>{st === "neon"
          ? <g transform={`rotate(${-t * 14})`}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-130 + i * i * 3} y={-90 + i * 36} width={260 - i * i * 6} height={20 - i * 2} rx="6" fill={p.sun} />)}</g>
          : <><S d={Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 108 : 160; return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join("") + "Z"} fill={p.sun} plain={noOut} /><S d={ell(0, 0, 92)} fill={st === "paper" ? "#F9A03F" : "#FFF3A6"} plain={noOut} /></>}</g></Mat>
      </g>
      {strip(scroll * 0.12, 460, (i, x) => <g transform={`translate(${x} ${430 + rnd(i) * 150})`}><Mat><S d="M0 60a44 44 0 0 1 20 -84a66 66 0 0 1 124 -14a50 50 0 0 1 66 46a30 30 0 0 1 0 54Z" fill={cl} plain={noOut} /></Mat></g>)}
      <Mat><g>{strip(scroll * 0.3, 190, (i, x) => { const h = 260 + rnd(i + 9) * 260; return <S d={rrect(x, ground - h, 176, h + 60, 8)} fill={p.far[((i % p.far.length) + p.far.length) % p.far.length]} plain={noOut} />; })}</g></Mat>
      {strip(scroll * 0.62, 330, (i, x) => {
        const h = 200 + rnd(i) * 230, w = 236, f = p.near[((i % 4) + 4) % 4], roof = rnd(i + 3) > 0.45;
        return <g>
          <Mat><g><S d={rrect(x, ground - h, w, h + 60, 8)} fill={f} />{roof ? <S d={`M${x - 24} ${ground - h + 6}L${x + w / 2} ${ground - h - 110}L${x + w + 24} ${ground - h + 6}Z`} fill={p.near[(((i + 2) % 4) + 4) % 4]} /> : <S d={rrect(x - 14, ground - h - 26, w + 28, 40, 10)} fill={p.near[(((i + 1) % 4) + 4) % 4]} />}</g></Mat>
          <Mat><g>{[0, 1, 2, 3].map((q) => ground - h + 44 + Math.floor(q / 2) * 104 < ground - 90 && <S key={q} d={rrect(x + 34 + (q % 2) * 94, ground - h + 40 + Math.floor(q / 2) * 104, 70, 70, 10)} fill={p.win} o={6} />)}</g></Mat>
        </g>;
      })}
      <Mat><g><S d={`M-60 ${ground}H1140V1980H-60Z`} fill={p.ground} /></g></Mat>
      <S d={`M-60 ${ground + 62}H1140V1980H-60Z`} fill={p.road} />
      <Mat><g>{strip(scroll, 260, (i, x) => <S d={rrect(x, ground + 98, 130, 16, 8)} fill={st === "neon" ? "#FFE45C" : "#FFF4C2"} plain />)}</g></Mat>
      {strip(scroll, 700, (i, x) => <Mat><S d={`M${x} ${ground + 14}a44 44 0 0 1 24 -76a56 56 0 0 1 104 -10a48 48 0 0 1 60 86Z`} fill={p.bush} /></Mat>)}
    </g>
  );
};
export const Rays: React.FC<{ a: string; b: string; rot: number; n?: number; cx?: number; cy?: number }> = ({ a, b, rot, n = 14, cx = 540, cy = 860 }) => (
  <g><rect x="-300" y="-300" width="1680" height="2520" fill={a} /><g transform={`translate(${cx} ${cy}) rotate(${rot})`}>{Array.from({ length: n }, (_, i) => <path key={i} d="M0 0L1700 -190L1700 190Z" fill={b} transform={`rotate(${(i * 360) / n})`} />)}</g></g>
);
/** Растровые точки, растущие к низу кадра */
export const Dots: React.FC<{ c: string; t: number; o?: number }> = ({ c, t, o = 1 }) => (
  <g fill={c} opacity={o}>{Array.from({ length: 13 * 12 }, (_, i) => { const r = Math.floor(i / 13), x = (i % 13) * 92 + (r % 2) * 46 - 12, y = 1000 + r * 80 - ((t * 24) % 160); return <circle key={i} cx={x} cy={y} r={Math.max(0, (y - 860) / 36)} />; })}</g>
);
export const Floor: React.FC<{ y: number; c: string }> = ({ y, c }) => <g><path d={`M-600 ${y + 30}Q540 ${y - 70} 1680 ${y + 30}V2300H-600Z`} fill={c} stroke={C.ink} strokeWidth="14" /></g>;

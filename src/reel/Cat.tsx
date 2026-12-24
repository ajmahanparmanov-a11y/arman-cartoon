import React, { useContext } from "react";
import { C, clamp, lerp, mix } from "./lib";
import { ell, Ln, Mat, S, StyleCtx, tint } from "./material";

export type Pose = {
  x?: number; y?: number; k?: number; sq?: number; rot?: number; lean?: number;
  look?: [number, number]; blink?: number; eye?: number; pupil?: number; mouth?: "flat" | "smile" | "open" | "o" | "teeth" | "tongue" | "dizzy"; open?: number;
  run?: number | null; stride?: number; crouch?: number; armL?: [number, number]; armR?: [number, number]; tail?: number; tieA?: number; headDy?: number; headR?: number; headK?: number;
  /** Сборка героя из серого шарика: 0 — ещё нет, 1 — на месте */
  parts?: Partial<Record<"morph" | "body" | "ears" | "fur" | "glasses" | "tie" | "tail", number>>;
  flip?: boolean; dizzy?: number;
};
const pt = (a: number[], b: number[], m: number) => a.map((v, i) => lerp(v, b[i], m).toFixed(1)).join(" ");
const K = 0.5523 * 130;
const circ = [[0, -130], [K, -130, 130, -K, 130, 0], [130, K, K, 130, 0, 130], [-K, 130, -130, K, -130, 0], [-130, -K, -K, -130, 0, -130]];
const head = [[0, -132], [96, -134, 164, -82, 166, 6], [168, 88, 92, 128, 0, 128], [-92, 128, -168, 88, -166, 6], [-164, -82, -96, -134, 0, -132]];
const headPath = (m: number) => `M${pt(circ[0], head[0], m)}` + [1, 2, 3, 4].map((i) => `C${pt(circ[i], head[i], m)}`).join("") + "Z";
const rubber = (x0: number, y0: number, x1: number, y1: number, bend: number) => {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
  return `M${x0} ${y0}Q${mx - (dy / l) * bend} ${my + (dx / l) * bend} ${x1} ${y1}`;
};

export const Cat: React.FC<Pose> = (p) => {
  const { st } = useContext(StyleCtx);
  const P = { morph: 1, body: 1, ears: 1, fur: 1, glasses: 1, tie: 1, tail: 1, ...p.parts };
  const sq = p.sq ?? 1, k = p.k ?? 1, [lx, ly] = p.look ?? [0, 0];
  const fur = mix(C.grey, C.orange, P.fur), dark = mix("#8E8E9A", C.dark, P.fur), cream = mix("#D8D8DF", C.cream, P.fur);
  const run = p.run ?? null, cr = p.crouch ?? 0, stride = p.stride ?? 1;
  const bob = run === null ? 0 : -Math.abs(Math.sin(run)) * 26 * stride;
  const B = clamp(P.body);
  const hipY = -92 + cr * 48 + bob, bodyC = hipY - 72 + cr * 8;
  const headC = lerp(-130, bodyC - 176 + cr * 30, B) + (p.headDy ?? 0);
  const foot = (side: number) => {
    if (run === null) return [side * (44 + cr * 22), -10];
    const a = run + (side > 0 ? 0 : Math.PI);
    return [Math.cos(a) * 105 * stride, -10 - Math.max(0, Math.sin(a)) * 82 * stride];
  };
  const arm = (side: number): [number, number] => {
    const g = side > 0 ? p.armR : p.armL;
    if (g) return g;
    if (run === null) return [side * 112, bodyC + 48];
    const a = run + (side > 0 ? Math.PI : 0);
    return [Math.cos(a) * 128 * stride + 10, bodyC + 10 - Math.max(0, Math.sin(a)) * 62];
  };
  const [fl, fr] = [foot(-1), foot(1)], [al, ar] = [arm(-1), arm(1)];
  const tw = p.tail ?? 0;
  const legs = (side: number, f: number[]) => <Mat key={side}><g>
    <S d={rubber(side * 36, hipY, f[0], f[1] - 6, side * (run === null ? 6 + cr * 26 : -26))} w={36} fill={fur} />
    <S d={ell(f[0] + (run === null ? side * 10 : 16), f[1] - 6, 36, 20)} fill={cream} />
  </g></Mat>;
  const hand = (side: number, h: number[]) => <Mat><g>
    <S d={rubber(side * 62, bodyC - 34, h[0], h[1], side * -30)} w={30} fill={fur} />
    <S d={ell(h[0], h[1], 25)} fill={cream} />
  </g></Mat>;
  const eye = p.eye ?? 1, pup = p.pupil ?? 1, bl = p.blink ?? 0, G = P.glasses, dz = p.dizzy ?? 0;
  const ex = 68, ey = -8, R = 60;
  const lensG = clamp(G * 1.6);
  const mouth = p.mouth ?? "smile", op = p.open ?? 1;
  return (
    <g transform={`translate(${p.x ?? 0} ${p.y ?? 0}) rotate(${p.rot ?? 0}) scale(${k * (p.flip ? -1 : 1) * Math.pow(sq, -0.4)} ${k * sq}) skewX(${-(p.lean ?? 0)})`}>
      {P.tail > 0.02 && <g transform={`translate(-40 ${bodyC + 40}) scale(${P.tail})`}>
        <Mat><g>
          <S d={`M0 0C-90 ${20 + tw * 20} -150 ${-20 + tw * 40} -138 ${-110 + tw * 30}S-170 ${-190 - tw * 20} -215 ${-170 + tw * 40}`} w={34} fill={fur} />
          <path d={`M-150 ${-150 + tw * 14}Q-172 ${-190 - tw * 10} -215 ${-170 + tw * 40}`} stroke={st === "neon" || st === "wire" ? tint(st, dark) : dark} strokeWidth={st === "neon" || st === "wire" ? 8 : 34} fill="none" strokeLinecap="round" />
        </g></Mat>
      </g>}
      {B > 0.02 && <g transform={`translate(0 ${-10}) scale(${B}) translate(0 10)`}>
        {al[1] > headC + 60 && hand(-1, al)}
        {legs(-1, fl)}{legs(1, fr)}
        <S d={`M0 ${bodyC - 84}C70 ${bodyC - 84} 96 ${bodyC - 10} 92 ${bodyC + 36}C88 ${bodyC + 92} -88 ${bodyC + 92} -92 ${bodyC + 36}C-96 ${bodyC - 10} -70 ${bodyC - 84} 0 ${bodyC - 84}Z`} fill={fur} />
        <S d={ell(lx * 14, bodyC + 24, 54, 50)} fill={cream} plain={st !== "neon" && st !== "wire"} />
      </g>}
      {P.tie > 0.02 && <g transform={`translate(${lx * 12} ${bodyC - 56}) rotate(${p.tieA ?? 0}) scale(${P.tie})`}>
        <Mat><g><S d="M-17 8L17 8L32 96L0 128L-32 96Z" fill={C.red} /><S d="M-24 -14L24 -14L15 16L-15 16Z" fill={C.red} /></g></Mat>
      </g>}
      {B > 0.02 && ar[1] > headC + 60 && <g transform={`scale(${B})`}>{hand(1, ar)}</g>}
      {/* голова */}
      <g transform={`translate(0 ${headC}) rotate(${p.headR ?? 0}) scale(${p.headK ?? 1})`}>
        {P.ears > 0.02 && [-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 92 - lx * 10} ${-84 - ly * 6}) scale(${P.ears})`}>
            <Mat><g><S d={`M${-52 * s} 14L${30 * s} -112Q${42 * s} -124 ${50 * s} -108L${66 * s} 60Z`} fill={fur} /><S d={`M${-8 * s} 0L${32 * s} -70L${44 * s} 34Z`} fill={C.pink} plain={st !== "neon" && st !== "wire"} /></g></Mat>
          </g>))}
        {P.morph > 0.4 && <g>{[-1, 1].map((s) => <S key={s} d={`M${s * 140} 0L${s * 200} 22L${s * 160} 44L${s * 188} 76L${s * 120} 96Z`} fill={fur} />)}</g>}
        <S d={headPath(P.morph)} fill={fur} />
        {P.morph > 0.4 && <g transform={`translate(${lx * 16} ${ly * 6})`}><Mat><g>
          {[[0, 46], [-38, 34], [38, 34]].map(([x, h]) => <path key={x} d={`M${x - 11} -127L${x * 0.8} ${-127 + h}L${x + 11} -127Z`} fill={tint(st, dark)} stroke={tint(st, dark)} strokeWidth="6" strokeLinejoin="round" />)}
        </g></Mat></g>}
        <g transform={`translate(${lx * 30} ${ly * 20})`}>
          {P.morph > 0.4 && <g>
            <S d={`M0 38C42 30 78 48 74 78C70 112 24 116 0 104C-24 116 -70 112 -74 78C-78 48 -42 30 0 38Z`} fill={cream} plain={st !== "neon" && st !== "wire"} />
          </g>}
          {/* рот */}
          <g transform="translate(0 74)">
            {mouth === "flat" && <Ln d="M-26 6L26 6" />}
            {mouth === "smile" && <Ln d="M-34 4Q-17 26 0 6Q17 26 34 4" />}
            {mouth === "o" && <S d={ell(0, 14, 15 * op, 19 * op)} fill={C.ink} plain />}
            {mouth === "open" && <g><S d={`M-40 0Q0 14 40 0Q38 ${64 * op} 0 ${66 * op}Q-38 ${64 * op} -40 0Z`} fill={st === "neon" ? C.red : C.ink} plain /><path d={`M-20 ${46 * op}Q0 ${28 * op} 20 ${46 * op}Q0 ${68 * op} -20 ${46 * op}Z`} fill={C.red} /></g>}
            {mouth === "teeth" && <g><S d="M-48 -4L48 -4Q46 34 0 34T-48 -4Z" fill={C.white} o={5} /><Ln w={5} d="M-24 -2L-23 27M0 -2L0 32M24 -2L23 27M-44 13L44 13" /></g>}
            {mouth === "tongue" && <g><Ln d="M-44 0Q0 34 44 0" /><S d="M-4 16L36 10Q48 74 20 78Q-4 78 -4 16Z" fill={C.red} o={5} /></g>}
            {mouth === "dizzy" && <Ln d="M-40 10Q-28 -6 -16 10T8 10T32 10L42 4" />}
          </g>
          {P.morph > 0.4 && <g><S d="M-17 32Q0 24 17 32Q14 52 0 54Q-14 52 -17 32Z" fill={C.pink} o={5} />
            {[-1, 1].map((s) => <Ln key={s} w={5} d={`M${s * 84} 66L${s * 168} 50M${s * 84} 80L${s * 166} 86`} />)}</g>}
          {/* глаза: точки -> огромные линзы */}
          {[-1, 1].map((s) => {
            const r = lerp(17, R * eye, lensG);
            const px = s * ex + lx * 24 * lensG, py = ey + ly * 22 * lensG;
            return <g key={s}>
              {lensG > 0 && <S d={ell(s * ex, ey, r)} fill={C.white} plain={st !== "neon" && st !== "wire"} />}
              {dz > 0 ? <g transform={`rotate(${s * dz * 400} ${s * ex} ${ey})`}><Ln w={8} d={`M${s * ex} ${ey}m-4 0a8 8 0 1 1 14 6a20 20 0 1 1 -30 -14a32 32 0 1 1 46 34`} /></g>
                : <g transform={`translate(${px} ${py}) scale(1 ${1 - bl * 0.92})`}>
                  <ellipse rx={lerp(17, 25 * pup, lensG)} ry={lerp(17, 29 * pup, lensG)} fill={tint(st, C.ink)} />
                  {lensG > 0.5 && <circle cx={8} cy={-11} r={8 * Math.min(1, pup)} fill={st === "neon" ? "#0C0524" : "#fff"} />}
                </g>}
            </g>;
          })}
          {G > 0.02 && <g transform={`translate(0 ${lerp(-420, 0, Math.min(1, G)) + (G > 1 ? (G - 1) * 60 : 0)})`} opacity={clamp(G * 4)}>
            <Mat><g>
              <Ln c={C.ink} w={17} d={`M${-ex - R * eye} ${ey}L-172 ${ey - 22}M${ex + R * eye} ${ey}L172 ${ey - 22}M-12 ${ey - 12}Q0 ${ey - 24} 12 ${ey - 12}`} />
              {[-1, 1].map((s) => <path key={s} d={ell(s * ex, ey, R * eye)} fill="none" stroke={tint(st, C.ink)} strokeWidth={st === "wire" ? 6 : st === "neon" ? 11 : 19} />)}
            </g></Mat>
            {st !== "wire" && [-1, 1].map((s) => <path key={s} d={`M${s * ex - 34 * eye} ${ey - 22 * eye}L${s * ex - 14 * eye} ${ey - 42 * eye}`} stroke={C.teal} strokeWidth="9" strokeLinecap="round" />)}
          </g>}
        </g>
      </g>
      {B > 0.5 && al[1] <= headC + 60 && hand(-1, al)}
      {B > 0.5 && ar[1] <= headC + 60 && hand(1, ar)}
    </g>
  );
};

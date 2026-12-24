import React from "react";
import { Cat, Pose } from "../reel/Cat";
import { C, clamp, hit, keys, lerp, outC, pop, rnd, wob } from "../reel/lib";
import { ell, Ln, rrect, S } from "../reel/material";
import { DELA, GOLOS } from "../reel/ui";

/** Кот из 1347 года: берет с пером. Преобразования на обёртке, чтобы берет не отставал от головы */
export const MCat: React.FC<Pose & { hat?: boolean; over?: React.ReactNode }> = ({ x = 0, y = 0, k = 1, sq = 1, rot = 0, lean = 0, flip, hat = true, over, ...p }) => {
  const [lx, ly] = p.look ?? [0, 0], cr = p.crouch ?? 0, bob = p.run === null || p.run === undefined ? 0 : -Math.abs(Math.sin(p.run)) * 26 * (p.stride ?? 1), hy = -340 + cr * 86 + bob + (p.headDy ?? 0);
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * (flip ? -1 : 1) * Math.pow(sq, -0.4)} ${k * sq}) skewX(${-lean})`}>
    <Cat {...p} />
    <g transform={`translate(${lx * 14} ${hy + ly * 5}) rotate(${p.headR ?? 0})`}>
      {hat && <g transform="translate(0 -132)"><path d="M44 -30C70 -120 150 -140 176 -96C140 -96 100 -70 74 -16Z" fill={C.red} stroke={C.ink} strokeWidth="11" strokeLinejoin="round" /><S d="M-74 8C-96 -58 60 -84 82 -20Q86 2 74 10Q0 -14 -74 8Z" fill="#2FA36B" /><Ln w={7} d="M-60 -12Q4 -40 68 -16" /></g>}
      {over}
    </g>
  </g>;
};
/** Клюв чумного доктора поверх морды */
export const Beak: React.FC = () => <g>
  <S d="M-150 -96C-110 -150 110 -150 150 -96L170 96C90 150 -90 150 -170 96Z" fill="#6B4A34" />
  {[-1, 1].map((s) => <g key={s}><S d={ell(s * 72, -12, 50)} fill="#F2D27A" /><path d={ell(s * 72 - 14, -28, 12)} fill="#fff" opacity=".8" /></g>)}
  <S d="M-46 20C-30 -6 30 -6 46 20C52 110 30 190 -34 236C-22 170 -56 110 -46 20Z" fill="#D9C3A0" /><Ln w={6} d="M-6 40Q10 110 -14 180" />
  <S d="M-196 -92Q0 -160 196 -92Q0 -118 -196 -92Z" fill="#2B2140" /><S d="M-104 -112L-84 -224Q0 -246 84 -224L104 -112Q0 -144 -104 -112Z" fill="#2B2140" />
</g>;
export const Flea: React.FC<{ x: number; y: number; k?: number; t: number; i?: number; mad?: boolean }> = ({ x, y, k = 1, t, i = 0, mad }) => <g transform={`translate(${x} ${y}) scale(${k}) rotate(${Math.sin(t * 9 + i) * 12})`}>
  {[-1, 1].map((s) => [0, 1, 2].map((q) => <path key={s + "" + q} d={`M${s * 14} ${4 + q * 6}l${s * (24 + q * 6)} ${-10 + q * 12}l${s * 8} ${18 + Math.sin(t * 24 + q) * 5}`} stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />))}
  <S d={ell(0, 0, 36, 30)} fill="#A5432A" o={6} /><path d="M-26 12Q0 26 26 12M-22 -4Q0 8 22 -4" stroke="#6E2413" strokeWidth="5" fill="none" />
  {[-1, 1].map((s) => <g key={s}><circle cx={s * 13} cy="-12" r="12" fill="#fff" stroke={C.ink} strokeWidth="4" /><circle cx={s * 13 + 2} cy="-11" r="5" fill={C.ink} /></g>)}
  {mad && <path d="M-28 -28L-6 -20M28 -28L6 -20" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />}<path d="M-9 10Q0 18 9 10" stroke={C.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
</g>;
export const Rat: React.FC<{ x: number; y: number; k?: number; t: number; i?: number; flip?: boolean; rot?: number }> = ({ x, y, k = 1, t, i = 0, flip, rot = 0 }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -k : k} ${k})`}>
  <path d={`M-88 -20C-150 -10 -150 ${-70 + Math.sin(t * 12 + i) * 26} -206 -50`} stroke={C.ink} strokeWidth="26" fill="none" strokeLinecap="round" /><path d={`M-88 -20C-150 -10 -150 ${-70 + Math.sin(t * 12 + i) * 26} -206 -50`} stroke="#F49AB5" strokeWidth="11" fill="none" strokeLinecap="round" />
  {[-50, 34].map((q, j) => <S key={q} d={`M${q} -14l${Math.sin(t * 26 + j * 3 + i) * 22} 18`} w={17} fill="#F49AB5" o={7} />)}
  <S d="M-104 -12C-104 -100 10 -120 62 -70L118 -28Q122 -8 96 -6H-80Q-104 -4 -104 -12Z" fill={["#7C7892", "#8F8AA6", "#6B6782"][i % 3]} />
  <S d={ell(34, -88, 27)} fill="#F49AB5" o={9} /><circle cx="70" cy="-48" r="15" fill="#fff" stroke={C.ink} strokeWidth="5" /><circle cx="74" cy="-47" r="7" fill={C.ink} /><circle cx="118" cy="-24" r="10" fill={C.red} stroke={C.ink} strokeWidth="5" /><path d="M94 -8v15h12v-15" fill="#fff" stroke={C.ink} strokeWidth="5" />
</g>;
/** Больной: кот без очков, зелёные щёки, платок */
export const Sick: React.FC<Pose & { t: number; cough?: number }> = ({ t, cough = 0, x = 0, y = 0, k = 1, flip, ...p }) => <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k * (1 - cough * 0.08)})`}>
  <Cat parts={{ fur: 0, glasses: 0, tie: 0 }} mouth={cough > 0.25 ? "o" : "dizzy"} open={1 + cough} blink={0.35 + cough * 0.65} headDy={cough * 24} headR={-6 + cough * 14 + Math.sin(t * 2) * 2} tail={-0.4} {...p} />
  <g transform={`translate(0 ${-340 + cough * 24})`}>{[-1, 1].map((s) => <ellipse key={s} cx={s * 96} cy="52" rx="30" ry="20" fill="#7FCB5B" opacity=".9" />)}<S d="M-116 -86Q0 -170 116 -86Q0 -118 -116 -86Z" fill="#8E6BD1" /></g>
</g>;
export const Cough: React.FC<{ t: number; at: number; x: number; y: number; dir: number; up?: number; d?: number }> = ({ t, at, x, y, dir, up = 0, d = 260 }) => { const u = (t - at) / 0.8; if (u < 0 || u > 1) return null;
  return <g>{Array.from({ length: 7 }, (_, i) => { const e = outC(u), a = (rnd(i + at) - 0.5) * 1.1; return <circle key={i} cx={x + dir * e * d * (0.4 + rnd(i + 5) * 0.6) * Math.cos(a)} cy={y + e * d * Math.sin(a) * 0.7 - e * up} r={(16 + rnd(i + 9) * 22) * (1 - u * u)} fill="#A6E36F" stroke={C.ink} strokeWidth="7" />; })}</g>; };
export const House: React.FC<{ x: number; y: number; w: number; h: number; c: string; roof: string; lit?: boolean; beams?: string }> = ({ x, y, w, h, c, roof, lit, beams = "#7A4B2A" }) => <g>
  <S d={`M${x} ${y}V${y - h}H${x + w}V${y}Z`} fill={c} /><path d={`M${x} ${y - h * 0.52}H${x + w}M${x + w / 2} ${y - h}V${y - h * 0.52}M${x} ${y - h * 0.52}L${x + w / 2} ${y - h}M${x + w} ${y - h * 0.52}L${x + w / 2} ${y - h}`} stroke={beams} strokeWidth="13" fill="none" />
  <S d={`M${x - 26} ${y - h + 8}L${x + w / 2} ${y - h - w * 0.62}L${x + w + 26} ${y - h + 8}Z`} fill={roof} />
  <S d={rrect(x + w * 0.17, y - h * 0.42, w * 0.24, h * 0.2, 8)} fill={lit ? "#FFD75E" : "#5B4B79"} o={7} /><S d={`M${x + w * 0.58} ${y}v${-h * 0.3}q${w * 0.13} -${h * 0.09} ${w * 0.26} 0v${h * 0.3}Z`} fill="#8A5530" o={7} />
</g>;
export const Galley: React.FC<{ x: number; y: number; k?: number; t: number; sail?: string }> = ({ x, y, k = 1, t, sail = C.red }) => <g transform={`translate(${x} ${y + Math.sin(t * 1.6 + x) * 8}) rotate(${Math.sin(t * 1.3 + x) * 1.6}) scale(${k})`}>
  <S d="M0 0V-430" w={18} fill="#8A5530" /><path d="M-150 -390Q0 -430 160 -390Q196 -240 150 -110Q0 -80 -150 -110Q-110 -250 -150 -390Z" fill="#FFF3DF" stroke={C.ink} strokeWidth="22" paintOrder="stroke" /><path d="M-60 -404Q-24 -250 -60 -97L-6 -92Q30 -250 -4 -412ZM72 -407Q106 -250 76 -97L120 -102Q156 -250 124 -399Z" fill={sail} /><S d="M4 -430l78 -24l-78 -26Z" fill={C.yellow} o={7} />
  {[-3, -2, -1, 0, 1, 2, 3].map((i) => <S key={i} d={`M${i * 62} -30L${i * 62 - 46 + Math.sin(t * 3 + i * 0.3) * 18} 62`} w={9} fill="#C98B4E" o={6} />)}
  <S d="M-290 -112Q-250 -46 -210 -58H220Q270 -66 330 -130Q300 30 200 44H-190Q-280 20 -290 -112Z" fill="#9C5B31" /><path d="M-262 -30H282" stroke="#6E3B1C" strokeWidth="11" />
</g>;
export const Silk: React.FC<{ x: number; y: number; k?: number; c: string; rot?: number }> = ({ x, y, k = 1, c, rot = 0 }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}><S d={rrect(-110, -34, 220, 68, 30)} fill={c} /><S d={ell(110, 0, 18, 34)} fill="#FFF3DF" o={8} /><path d="M110 -16a8 16 0 0 1 0 32" stroke={C.ink} strokeWidth="5" fill="none" /><path d="M-70 -30Q-60 0 -70 30M-10 -32Q0 0 -10 32M50 -32Q60 0 50 32" stroke="#fff" strokeWidth="7" opacity=".55" fill="none" /></g>;
export const Jug: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}><path d="M40 -80q52 -4 40 46q-8 26 -36 30" stroke={C.ink} strokeWidth="34" fill="none" /><path d="M40 -80q52 -4 40 46q-8 26 -36 30" stroke="#D9744A" strokeWidth="14" fill="none" /><S d="M-34 -118H34L28 -92Q70 -60 56 -14Q48 8 0 8T-56 -14Q-70 -60 -28 -92Z" fill="#E88B57" /><S d={ell(0, -118, 36, 11)} fill="#6FD3FF" o={7} /><path d="M-50 -44Q0 -28 50 -44" stroke="#FFF3DF" strokeWidth="10" fill="none" /></g>;

/** Приборы: часы и четыре запаса, как в правилах игры */
const ICON = [
  <path key="h" d="M0 26C-44 -4 -30 -34 -8 -26Q0 -22 0 -14Q0 -22 8 -26C30 -34 44 -4 0 26Z" fill={C.red} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />,
  <g key="b"><path d="M-28 -16H28V8Q0 30 -28 8Z" fill="#fff" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" /><path d="M-16 -4H16M-14 7H14" stroke={C.ink} strokeWidth="4" /></g>,
  <path key="w" d="M0 -30C26 0 26 26 0 26S-26 0 0 -30Z" fill={C.sky} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />,
  <path key="s" d="M-30 0L0 -28L30 0H20V24H-20V0Z" fill={C.yellow} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />,
];
const COL = [C.red, "#C9B8FF", C.sky, C.yellow];
export const Hud: React.FC<{ t: number; at: number; out: number; hour: number; vals: [number, number][][] }> = ({ t, at, out, hour, vals }) => {
  const p = pop(t, at, 0.4, 1.6) * (1 - clamp((t - out) / 0.2)); if (p <= 0) return null;
  const h = ((hour % 24) + 24) % 24, hh = String(Math.floor(h)).padStart(2, "0"), mm = String(Math.floor((h % 1) * 6) * 10).padStart(2, "0");
  return <div style={{ position: "absolute", left: 50, top: 196, width: 980, height: 154, background: "#fff", border: `10px solid ${C.ink}`, borderRadius: 40, boxShadow: `0 13px 0 ${C.ink}`, boxSizing: "border-box", transform: `translateY(${(1 - p) * -420}px)` }}>
    <svg width="960" height="134" viewBox="0 0 960 134" style={{ overflow: "visible" }}>
      <circle cx="70" cy="66" r="50" fill={h >= 6 && h < 20 ? "#FFF1B8" : "#C9C2F5"} stroke={C.ink} strokeWidth="9" /><path d={`M70 66L${70 + Math.sin((h / 12) * Math.PI * 2) * 26} ${66 - Math.cos((h / 12) * Math.PI * 2) * 26}`} stroke={C.ink} strokeWidth="10" strokeLinecap="round" /><path d={`M70 66L${70 + Math.sin(h * Math.PI * 2) * 37} ${66 - Math.cos(h * Math.PI * 2) * 37}`} stroke={C.red} strokeWidth="6" strokeLinecap="round" />
      <text x="138" y="84" fontFamily={DELA} fontSize="51" fill={C.ink}>{hh}:{mm}</text>
      {vals.map((ks, i) => { const v = keys(t, ks), bad = ks.some(([a, q], j) => j > 0 && q < ks[j - 1][1] && t > a - 0.3 && t < a + 0.5), x = 402 + (i % 2) * 282, y = 40 + Math.floor(i / 2) * 58, sh = bad ? Math.sin(t * 80) * 6 : 0; return <g key={i} transform={`translate(${x + sh} ${y})`}><g transform={`scale(${bad ? 1.2 : 0.92})`}>{ICON[i]}</g><rect x="44" y="-17" width="196" height="34" rx="17" fill={bad ? "#FFC4CF" : "#E9E5F5"} stroke={C.ink} strokeWidth="7" /><rect x="48" y="-13" width={Math.max(0, 188 * (v / 100))} height="26" rx="13" fill={COL[i]} /></g>; })}
    </svg></div>;
};
/** Выбор из двух карточек с тающим таймером. pick: какую нажали, good: верно ли это */
export const Choice: React.FC<{ t: number; at: number; ask: number; pick: number; out: number; a: string; b: string; which: 0 | 1; good?: boolean }> = ({ t, at, ask, pick, out, a, b, which, good }) => {
  const o = clamp((t - out) / 0.18); if (t < at || o >= 1) return null; const left = 1 - clamp((t - ask) / (pick - ask)), on = t >= pick;
  return <>{[a, b].map((s, i) => { const p = pop(t, at + i * 0.1, 0.32, 2), me = i === which, bg = on ? (me ? (good ? C.green : C.red) : "#CFC9DE") : i ? C.sky : C.yellow;
    return <div key={i} style={{ position: "absolute", left: i ? 552 : 60, top: 1180, width: 468, height: 190, background: bg, border: `11px solid ${C.ink}`, borderRadius: 40, boxShadow: `0 ${on && me ? 4 : 15}px 0 ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: DELA, fontSize: s.length > 6 ? 45 : 54, color: on && me ? "#fff" : C.ink, opacity: on && !me ? 0.75 : 1, transform: `translateY(${(1 - p) * 700 + o * 700 + (on && me ? 11 : 0)}px) scale(${1 + (on ? (me ? 0.1 * hit(t, pick, 9) : -0.05) : 0.02 * Math.sin(t * 12 + i * Math.PI))}) rotate(${i ? 1.2 : -1.2}deg)` }}>
      <span style={{ background: "#fff", color: C.ink, border: `7px solid ${C.ink}`, borderRadius: 20, width: 76, height: 80, lineHeight: "72px", textAlign: "center", fontSize: 50, flex: "none" }}>{i ? "Б" : "А"}</span><span style={{ whiteSpace: "nowrap" }}>{s}</span></div>; })}
    <div style={{ position: "absolute", left: 60, top: 1398, width: 960, height: 34, borderRadius: 17, border: `8px solid ${C.ink}`, background: "#fff", boxSizing: "border-box", overflow: "hidden", opacity: on ? 0 : pop(t, at + 0.1, 0.2, 0) }}><div style={{ width: `${left * 100}%`, height: "100%", background: left > 0.45 ? C.green : C.red }} /></div></>;
};
export const Stamp: React.FC<{ s: string; t: number; at: number; x: number; y: number; c?: string; size?: number; rot?: number }> = ({ s, t, at, x, y, c = C.red, size = 100, rot = -9 }) => t < at ? null :
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + wob(t, at + 0.05, 4, 8) * 5}deg) scale(${1 + 0.75 * hit(t, at, 17)})`, border: `15px solid ${c}`, outline: `7px solid ${C.ink}`, color: c, background: "#fff", borderRadius: 28, padding: "2px 30px 14px", fontFamily: DELA, fontSize: size, whiteSpace: "nowrap" }}>{s}</div>;

/** Колесо: девять катастроф, 40° на сектор */
export const SECT: [string, string][] = [["Везувий", "#FF6B57"], ["Тунгуска", "#9A6BFF"], ["Титаник", "#6FD3FF"], ["Чума", "#8FD14F"], ["Лиссабон", "#FFCB1F"], ["Кракатау", "#FF8FB8"], ["Чернобыль", "#F2E35B"], ["Цунами", "#4F8DFF"], ["Челябинск", "#FF9E45"]];
export const PLAGUE = 3;
const volcano = <g><path d="M-60 50L-20 -22H20L60 50Z" fill="#7A4B3A" stroke={C.ink} strokeWidth="9" strokeLinejoin="round" /><path d="M-20 -22H20L12 8L0 -4L-10 12Z" fill={C.red} /><path d="M-14 -36C-40 -56 -10 -78 0 -58C12 -80 44 -56 16 -36Z" fill="#FFCB1F" stroke={C.ink} strokeWidth="8" /></g>;
const meteor = <g><path d="M10 -4L58 -58L34 -2L62 -20L20 32Z" fill="#FFCB1F" stroke={C.ink} strokeWidth="8" strokeLinejoin="round" /><circle cx="-14" cy="20" r="34" fill="#8A7A95" stroke={C.ink} strokeWidth="9" /><circle cx="-24" cy="12" r="7" fill="#5D4F69" /><circle cx="-4" cy="32" r="9" fill="#5D4F69" /></g>;
const wave = <path d="M-62 44Q-54 -44 12 -46Q60 -40 48 4Q30 -22 8 -4Q-8 20 28 26Q48 28 62 20V50H-62Z" fill="#fff" stroke={C.ink} strokeWidth="9" strokeLinejoin="round" />;
const PIC = [volcano, meteor,
  <g key="t"><path d="M-62 0H62L44 40H-46Z" fill="#2B2140" stroke={C.ink} strokeWidth="8" strokeLinejoin="round" /><path d="M-40 0V-20H40V0Z" fill="#fff" stroke={C.ink} strokeWidth="8" />{[-24, 0, 24].map((q) => <path key={q} d={`M${q - 8} -20V-50H${q + 8}V-20Z`} fill="#FF9E45" stroke={C.ink} strokeWidth="6" />)}</g>,
  <g key="p"><Rat x={6} y={36} k={0.58} t={0} /></g>,
  <g key="l"><path d="M-46 50V-14L0 -52L46 -14V50Z" fill="#fff" stroke={C.ink} strokeWidth="9" strokeLinejoin="round" /><path d="M8 -44L-12 -10L14 8L-10 50" stroke={C.red} strokeWidth="11" fill="none" strokeLinejoin="round" /></g>,
  <g key="k">{volcano}<path d="M-64 52q16 -18 32 0t32 0t32 0t32 0" stroke="#2F5BF2" strokeWidth="14" fill="none" strokeLinecap="round" /></g>,
  <g key="c"><circle r="50" fill="#FFF7C9" stroke={C.ink} strokeWidth="9" />{[0, 120, 240].map((a) => <path key={a} d="M0 0L-20 -36A41 41 0 0 1 20 -36Z" fill={C.ink} transform={`rotate(${a})`} />)}<circle r="11" fill="#FFF7C9" stroke={C.ink} strokeWidth="5" /></g>, wave, <g key="m" transform="scale(-1 1)">{meteor}</g>];
export const Wheel: React.FC<{ ang: number; R?: number; glow?: number; children?: React.ReactNode; tick?: number }> = ({ ang, R = 440, glow = 0, children, tick = 0 }) => <g>
  <circle r={R + 46} fill="#5B2A86" stroke={C.ink} strokeWidth="16" />{Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * (R + 22)} cy={Math.sin(a) * (R + 22)} r="12" fill={(i + Math.floor(Math.abs(ang) / 20)) % 2 ? "#FFF3A6" : "#FF9E1B"} stroke={C.ink} strokeWidth="5" />; })}
  <g transform={`rotate(${ang})`}>{SECT.map(([s, c], i) => { const a = Math.sin(Math.PI / 9) * R, b = Math.cos(Math.PI / 9) * R, dim = glow * (i === PLAGUE ? 0 : 0.62); return <g key={s} transform={`rotate(${i * 40})`}><path d={`M0 0L${-a} ${-b}A${R} ${R} 0 0 1 ${a} ${-b}Z`} fill={c} stroke={C.ink} strokeWidth="11" strokeLinejoin="round" /><text y={-R + 62} textAnchor="middle" fontFamily={GOLOS} fontWeight="900" fontSize="41" fill={C.ink}>{s}</text><g transform={`translate(0 ${-R + 148}) scale(1.02)`}>{PIC[i]}</g>{dim > 0 && <path d={`M0 0L${-a} ${-b}A${R} ${R} 0 0 1 ${a} ${-b}Z`} fill={C.ink} opacity={dim} />}</g>; })}
    <circle r="128" fill="#FFF3DF" stroke={C.ink} strokeWidth="14" />{children}</g>
  <g transform={`translate(0 ${-R - 62}) rotate(${-tick * 26})`}><S d="M-44 -46Q0 -74 44 -46L0 74Z" fill={C.red} /><circle cy="-30" r="13" fill="#fff" stroke={C.ink} strokeWidth="6" /></g>
</g>;
export { lerp };

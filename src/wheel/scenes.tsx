import React from "react";
import { AbsoluteFill } from "remotion";
import { Cat } from "../reel/Cat";
import { back, C, clamp, hit, inC, inOut, lerp, outC, outExpo, pop, pr, rnd, wob } from "../reel/lib";
import { ell, Ln, rrect, S } from "../reel/material";
import { blinkAt, Confetti, Shadow, Svg } from "../reel/scenes1";
import { Big, DELA, GOLOS, shakeAt, Sticker } from "../reel/ui";
import { Floor, Rays } from "../reel/World";
import { Beak, Choice, Cough, Flea, Galley, House, Jug, MCat, PLAGUE, Rat, Sick, Silk, Stamp, Wheel } from "./parts";
import { BEAT, SC, V, word } from "./tl";

const G = 1090;
const jump = (t: number, a: number, d: number, h: number) => { const u = (t - a) / d; return u > 0 && u < 1 ? -4 * u * (1 - u) * h : 0; };
const jig = (t: number) => Math.abs(Math.sin((t / BEAT) * Math.PI));

/* ---------- колесо ---------- */
const STOP = SC.plague, W0 = 820, POW = 2.1, TURN = (W0 * STOP) / POW, END = Math.round((TURN + PLAGUE * 40) / 360) * 360 - PLAGUE * 40;
const UP = 0.7;
/** Угол колеса: t<0 разгон (конец ролика), t>0 торможение до «Чумы» */
export const angle = (t: number) => { const base = END - TURN; if (t < -UP) return base - (W0 * UP) / 2; if (t < 0) return base - (W0 * UP) / 2 + (W0 * (t + UP) * (t + UP)) / (2 * UP); if (t < STOP) return END - TURN * Math.pow(1 - t / STOP, POW); return END + wob(t, STOP, 2.2, 6) * 5; };
const tickAt = (t: number) => { const a = angle(t), v = (angle(t + 0.008) - angle(t - 0.008)) / 0.016, f = (((a + 20) % 40) + 40) % 40 / 40; return Math.min(1, v / 160) * (1 - f) * (1 - f) + 0.0; };
const Booth: React.FC<{ t: number }> = ({ t }) => <><Rays a="#3B1B66" b="#4C2583" rot={t * 14} cy={860} n={16} /><Floor y={1500} c="#24103F" /><S d="M430 1330L340 1590H740L650 1330Z" fill="#8A3FBF" /></>;
export const Spin: React.FC<{ t: number }> = ({ t }) => {
  const z = lerp(1, 1.08, clamp(t / STOP));
  return <AbsoluteFill><Svg z={z}><Booth t={t} /><g transform="translate(540 880)"><Wheel ang={angle(t)} tick={tickAt(t)}><g transform="translate(0 150) scale(.62)"><Cat mouth="open" open={1 + 0.2 * Math.sin(t * 20)} armL={[-190, -300]} armR={[190, -300]} dizzy={t > -0.05 ? 0.3 + Math.max(0, t) * 0.6 : 0} tail={Math.sin(t * 14)} /></g></Wheel></g></Svg>
    <Big s="КОЛЕСО" t={t < 0 ? 5 + t : 5 + t} at={0} y={176} size={120} color={C.yellow} /></AbsoluteFill>;
};
export const Plague: React.FC<{ t: number }> = ({ t }) => {
  const a = SC.plague, [sx, sy] = shakeAt(t, a, 34), zoom = pr(t, a + 0.05, 0.5, inOut), fall = pr(t, a + 0.1, 0.3, inC);
  return <AbsoluteFill><Svg x={sx} y={sy + zoom * 300} z={lerp(1.08, 1.5, zoom)}><Booth t={t} /><g transform="translate(540 880)"><Wheel ang={angle(t)} glow={pr(t, a, 0.2)}>{fall < 1 && <g transform={`translate(0 150) scale(.62)`} opacity={1 - fall}><Cat mouth="o" dizzy={0.9} /></g>}</Wheel></g></Svg>
    <Svg>{fall > 0 && <><Shadow x={540} y={1384} /><MCat x={540} y={1380 + jump(t, a + 0.1, 0.4, 260)} k={0.98} sq={1 - wob(t, a + 0.5, 3, 6) * 0.25} mouth={t > a + 0.5 ? "teeth" : "o"} pupil={0.6} eye={1.1} look={[Math.sin(t * 40) * 0.12, -0.7]} armL={[-104, -250]} armR={[104, -250]} tail={Math.sin(t * 30) * 0.5} /></>}</Svg>
    <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.8 * hit(t, a, 14) }} />
    <Big s="ЧЁРНАЯ" t={t} at={a} y={196} size={142} color="#fff" stag={0.02} stroke={20} /><Big s="СМЕРТЬ" t={t} at={a + 0.12} y={350} size={142} color="#A6E36F" stag={0.02} stroke={20} />
    <Sticker s="1347 год · Мессина" t={t} at={a + 0.5} x={540} y={590} c={C.yellow} size={56} rot={-3} /></AbsoluteFill>;
};
export const Rule: React.FC<{ t: number }> = ({ t }) => {
  const n = word("rule", 3), a = SC.rule, sp = (t - a) * 2.2, [sx, sy] = shakeAt(t, n, 24);
  return <AbsoluteFill><Svg x={sx} y={sy}><Rays a="#1F6B4A" b="#267D57" rot={-t * 18} cy={780} n={18} />
    <g transform={`translate(540 790) scale(${pop(t, a, 0.4, 1.4)})`}><circle r="350" fill="#FFF3DF" stroke={C.ink} strokeWidth="26" />{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M0 ${-320}V${i % 6 ? -296 : -270}`} stroke={C.ink} strokeWidth={i % 6 ? 9 : 18} strokeLinecap="round" transform={`rotate(${i * 15})`} />)}<path d={`M0 0L${Math.sin(sp) * 180} ${-Math.cos(sp) * 180}`} stroke={C.ink} strokeWidth="28" strokeLinecap="round" /><path d={`M0 0L${Math.sin(sp * 8) * 256} ${-Math.cos(sp * 8) * 256}`} stroke={C.red} strokeWidth="16" strokeLinecap="round" /><circle r="26" fill={C.ink} /></g>
    <Shadow x={540} y={1394} k={1.2} o={0.35} /><MCat x={540} y={1390} k={0.98} mouth={t > n ? "teeth" : "flat"} look={[Math.sin(sp * 2) * 0.7, -0.8]} sq={1 + wob(t, n, 5, 4) * 0.12} armL={t > n ? [-104, -270] : undefined} armR={t > n ? [104, -270] : undefined} blink={blinkAt(t, a + 0.7)} tail={Math.sin(t * 6)} /></Svg>
    <Big s="24 ЧАСА" t={t} at={n} y={690} size={176} color={C.yellow} stroke={24} rot={-5} stag={0.02} /></AbsoluteFill>;
};

/* ---------- блок 1: порт ---------- */
export const T = { aAsk: word("a2", 5), aPick: V.a3.at - 0.12, aFlea: word("a3", 4), bAsk: word("b1", 2), bPick: V.b2.at - 0.12, bNo: word("b2", 1), cAsk: word("c1", 5), cPick: V.c2.at - 0.14, cGo: word("c2", 6), dAsk: word("d1", 5), dPick: V.d2.at - 0.1, dJug: word("d2", 2), dCough: word("d2", 5) };
const Fog: React.FC<{ t: number; y: number; o?: number }> = ({ t, y, o = 0.5 }) => <g fill="#fff" opacity={o}>{Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={((i * 260 + t * 60) % 1800) - 300} cy={y + (i % 3) * 34} rx="240" ry="34" />)}</g>;
export const Port: React.FC<{ t: number }> = ({ t }) => {
  const a = SC.a, come = pr(t, a - 0.1, 1.3, outC), sick = word("a1", 5), grab = T.aPick, fl = T.aFlea, stamp = word("a3", 5) + 0.25, has = t > grab + 0.12, zoom = pr(t, fl - 0.1, 0.35, inOut), [sx, sy] = shakeAt(t, stamp, 30);
  const coughs = [sick, sick + 0.75, word("a2", 2)], cg = Math.max(0, ...coughs.map((q) => hit(t, q, 7))), cx = 330;
  return <AbsoluteFill><Svg x={sx} y={sy} z={1.02 + 0.06 * zoom}>
    <rect x="-100" y="-100" width="1300" height="2200" fill="#FFC79A" /><circle cx="250" cy="650" r="120" fill="#FFF0B3" /><path d="M-100 800H1200V1100H-100Z" fill="#4FA9C9" />{[0, 1, 2, 3].map((r) => <path key={r} d={Array.from({ length: 16 }, (_, i) => `M${i * 90 - 100 + ((t * 26 + r * 40) % 90)} ${840 + r * 58}q22 -16 44 0`).join("")} stroke="#BDEBF5" strokeWidth="8" fill="none" strokeLinecap="round" />)}
    <Galley x={lerp(1500, 800, come)} y={880} k={0.92} t={t} /><Galley x={lerp(1200, 330, come)} y={830} k={0.55} t={t} sail={C.violet} /><Galley x={lerp(1000, 80, come)} y={812} k={0.36} t={t} sail={C.blue} /><Fog t={t} y={800} o={0.55} />
    <S d="M-200 1010H1300V2300H-200Z" fill="#B9A58C" />{Array.from({ length: 4 }, (_, r) => <path key={r} d={Array.from({ length: 8 }, (_, i) => `M${i * 190 - 100 + (r % 2) * 95} ${1075 + r * 100}h150`).join("")} stroke="#97846D" strokeWidth="11" strokeLinecap="round" />)}
    <Shadow x={800} y={G + 6} /><Sick x={800} y={G} k={0.9} flip t={t} cough={cg} armR={[150, -200]} />{coughs.map((q) => <Cough key={q} t={t} at={q} x={690} y={G - 250} dir={-1} d={190} />)}
    {!has && <><Silk x={620} y={G - 12} c="#FF5E8A" /><Silk x={585} y={G - 78} c="#9A6BFF" rot={-3} /><Silk x={630} y={G - 142} c="#FFCB1F" rot={4} /></>}
    <Shadow x={cx} y={G + 6} k={1.05} /><MCat x={cx} y={G + jump(t, grab, 0.4, 90)} k={0.98} mouth={t > stamp ? "dizzy" : t > fl ? "teeth" : has || t > word("a2", 1) ? "open" : t > sick ? "o" : "smile"} look={t > fl ? [0.2, 0.7] : [0.85, -0.1]} armR={has ? [96, -210] : t > word("a2", 1) ? [170, -230] : undefined} armL={has ? [-60, -200] : undefined} sq={1 + (t > fl ? Math.sin(t * 44) * 0.02 : 0)} headR={t > fl ? Math.sin(t * 24) * 5 : 0} blink={blinkAt(t, a + 0.9, a + 2.7)} tail={Math.sin(t * 6)} />
    {has && <g transform={`translate(${cx} ${G + jump(t, grab, 0.4, 90)})`}><Silk x={30} y={-150} c="#FF5E8A" rot={-4} k={1.1} /><Silk x={16} y={-212} c="#FFCB1F" rot={5} /></g>}
    {t > fl - 0.1 && Array.from({ length: 9 }, (_, i) => { const u = ((t * 1.5 + rnd(i)) % 1); return <Flea key={i} t={t} i={i} k={0.55 * clamp((t - fl + 0.1) * 8)} x={cx - 170 + i * 42 + Math.sin(i * 7 + t) * 16} y={G - 170 - (i % 4) * 90 - 4 * u * (1 - u) * 120} />; })}
    {zoom > 0 && <g transform={`translate(770 650) scale(${pop(t, fl - 0.1, 0.35, 2)})`}><S d="M128 128L230 236" w={34} fill="#8A5530" /><circle r="168" fill="#E7F7FF" stroke={C.ink} strokeWidth="44" /><circle r="168" fill="none" stroke={C.yellow} strokeWidth="22" /><Flea x={0} y={18} k={2.7} t={t} mad /></g>}
  </Svg>
    <Sticker s="шёлк −90%" t={t} at={word("a2", 3)} out={grab} x={690} y={600} c={C.pink} size={64} rot={5} />
    <Choice t={t} at={word("a2", 3)} ask={T.aAsk - 0.4} pick={grab} out={fl - 0.05} a="БЕРУ!" b="УЙДУ" which={0} />
    <Stamp s="ЗАРАЖЕНИЕ" t={t} at={stamp} x={540} y={1260} size={96} /></AbsoluteFill>;
};

/* ---------- блок 2: маска ---------- */
export const Mask: React.FC<{ t: number }> = ({ t }) => {
  const on = word("b1", 1), no = T.bPick, puff = t - no - 0.18, line = pr(t, word("b2", 2), V.b2.at + V.b2.dur - word("b2", 2) - 0.15, inOut), show = pop(t, word("b2", 2) - 0.1, 0.3, 1.4), [sx, sy] = shakeAt(t, no + 0.18, 22), drop = pr(t, on - 0.1, 0.22, inC);
  return <AbsoluteFill><Svg x={sx} y={sy}>
    <rect x="-100" y="-100" width="1300" height="2200" fill="#8FDCF7" /><circle cx="880" cy="560" r="92" fill="#FFE36B" /><path d="M-40 640a50 50 0 0 1 60 -70a70 70 0 0 1 130 0a50 50 0 0 1 60 70Z" fill="#fff" transform={`translate(${60 + t * 12} 0)`} />
    <House x={-60} y={1030} w={260} h={330} c="#FFE1B0" roof="#D9553B" /><House x={240} y={1030} w={210} h={250} c="#F7C6D3" roof="#7A5BC0" /><House x={650} y={1030} w={220} h={280} c="#CFE8C5" roof="#C7683A" /><House x={905} y={1030} w={270} h={360} c="#FFE1B0" roof="#4C6FBF" />
    <Floor y={G - 40} c="#C9A774" /><Shadow x={540} y={G + 26} k={1.2} />
    <MCat x={540} y={G + 20} k={1.12} hat={t < on || puff > 0} sq={1 - wob(t, on + 0.12, 3, 7) * 0.12 - (puff > 0 ? wob(t, no + 0.18, 3, 6) * 0.2 : 0)} mouth={puff > 0 ? (line > 0.6 ? "flat" : "o") : "smile"} look={puff > 0 ? [0, -0.8] : [0, 0]} armL={t < no && t > on ? [-170, -200 + Math.sin(t * 9) * 26] : undefined} armR={t < no && t > on ? [170, -200 - Math.sin(t * 9) * 26] : undefined} blink={blinkAt(t, no + 0.8, no + 1.9)} tail={Math.sin(t * 6)} over={t > on - 0.1 && puff < 0 ? <g transform={`translate(0 ${(1 - drop) * -900})`}><Beak /></g> : undefined} />
    {puff > 0 && puff < 0.7 && Array.from({ length: 12 }, (_, i) => { const u = puff / 0.7, g = (i / 12) * Math.PI * 2; return <circle key={i} cx={540 + Math.cos(g) * outC(u) * 270} cy={G - 360 + Math.sin(g) * outC(u) * 220} r={74 * (1 - u)} fill="#fff" stroke={C.ink} strokeWidth="9" />; })}
    {show > 0 && <g transform={`translate(0 ${(1 - show) * -500})`}><S d={rrect(70, 396, 940, 176, 40)} fill="#FFF3DF" /><path d="M150 500H930" stroke={C.ink} strokeWidth="20" strokeLinecap="round" /><path d={`M150 500H${150 + 780 * line}`} stroke={C.red} strokeWidth="11" strokeLinecap="round" />
      {[[150, "1347", "ты здесь"], [930, "1619", "маска"]].map(([x, y, s], i) => (i === 0 || line > 0.96) && <g key={i}><circle cx={x} cy="500" r="20" fill={i ? C.red : C.yellow} stroke={C.ink} strokeWidth="9" /><text x={i ? 968 : 112} y="466" textAnchor={i ? "end" : "start"} fontFamily={DELA} fontSize="50" fill={C.ink}>{y}</text><text x={i ? 968 : 112} y="553" textAnchor={i ? "end" : "start"} fontFamily={GOLOS} fontWeight="900" fontSize="32" fill={C.ink}>{s}</text></g>)}
      <text x="540" y="466" textAnchor="middle" fontFamily={DELA} fontSize="54" fill={C.red}>+{Math.round(272 * line)} лет</text></g>}
  </Svg>
    <Choice t={t} at={T.bAsk - 0.35} ask={T.bAsk} pick={no} out={no + 0.75} a="НАДЕТЬ" b="БЕЗ НЕЁ" which={0} />
    <Sticker s="её ещё нет!" t={t} at={no + 0.9} x={540} y={1270} c={C.yellow} size={76} rot={-3} /></AbsoluteFill>;
};

/* ---------- блок 3: мешки ---------- */
export const Sacks: React.FC<{ t: number }> = ({ t }) => {
  const a = SC.c, sh = word("c1", 4), pick = T.cPick, B = V.c2.at, go = T.cGo, [sx, sy] = shakeAt(t, B, 40), run = clamp((t - go) / 0.55), rust = t > sh ? Math.max(0, Math.sin((t - sh) * 17)) * (t < B ? 1 : 0) : 0, stamp = word("c2", 4) + 0.2;
  const x = t < B ? lerp(300, 430, pr(t, pick - 0.05, 0.25, inOut)) : lerp(430, 290, pr(t, B, 0.3, outC)) - run * run * 900;
  const sack = (X: number, Y: number, k: number, i: number) => <g key={i} transform={`translate(${X} ${Y}) scale(${k}) rotate(${Math.sin(t * 40 + i) * rust * 4})`}><S d="M-104 0Q-130 -110 -70 -176Q-40 -200 -52 -232H52Q40 -200 70 -176Q130 -110 104 0Z" fill={["#D9B27A", "#C99C62", "#E3C08C"][i % 3]} /><path d="M-58 -184Q0 -166 58 -184" stroke="#8A5530" strokeWidth="13" fill="none" strokeLinecap="round" />{t > sh && t < B && i % 2 === 0 && [-1, 1].map((s) => <g key={s} transform={`translate(${s * 27} -100) scale(1 ${1 - blinkAt(t, sh + 0.5 + i * 0.2)})`}><circle r="20" fill="#FFF07A" stroke={C.ink} strokeWidth="6" /><circle r="8" cx={-6} fill={C.ink} /></g>)}</g>;
  return <AbsoluteFill><Svg x={sx} y={sy} z={1.02 + 0.05 * pr(t, sh, 1)}>
    <rect x="-100" y="-100" width="1300" height="2200" fill="#5A3357" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 140 - 40} -100V1040`} stroke="#4A2848" strokeWidth="14" />)}<S d="M-100 410H1200" w={46} fill="#7A4B2A" />
    <S d={rrect(80, 500, 220, 230, 20)} fill="#FF8A4C" /><path d="M80 660Q190 600 300 660V730H80Z" fill="#C93F5B" /><circle cx="190" cy="650" r="40" fill="#FFE36B" /><path d="M190 500V730M80 615H300" stroke={C.ink} strokeWidth="13" />
    <g transform={`translate(560 430) rotate(${Math.sin(t * 2.4) * 7})`}><path d="M0 0V120" stroke={C.ink} strokeWidth="9" /><circle cy="180" r="230" fill="#FFD75E" opacity=".16" /><S d="M-44 120H44L58 226H-58Z" fill="#FFE36B" /><path d={`M0 214C-26 190 -8 170 0 ${146 + Math.sin(t * 20) * 6}C8 170 26 190 0 214Z`} fill={C.orange} /></g>
    <Floor y={G - 40} c="#3A1F3D" />
    {sack(900, G - 150, 0.95, 1)}{sack(680, G + 6, 1.02, 0)}{sack(870, G + 14, 1.1, 2)}
    {t > B && Array.from({ length: 6 }, (_, i) => { const u = (t - B - i * 0.05) / 0.62, dir = i % 2 ? 1 : -1; if (u < 0) return null; const land = u > 1, X = 770 + dir * (60 + i * 46) * Math.min(1, u) - (land ? (t - B - 0.62) * 260 * (dir < 0 ? 1 : -1) : 0); return <Rat key={i} t={t} i={i} x={X} y={land ? G + 20 + (i % 3) * 26 : G - 160 + 180 * u * u - Math.sin(u * Math.PI) * (300 + i * 40)} k={0.86} flip={dir < 0} rot={land ? 0 : dir * u * 300} />; })}
    {t > stamp - 0.35 && [0, 1, 2, 3].map((i) => <Flea key={i} t={t} i={i} mad k={0.9 * pop(t, stamp - 0.35 + i * 0.08, 0.25)} x={560 + i * 124} y={690 + (i % 2) * 70 - Math.abs(Math.sin(t * 6 + i)) * 70} />)}
    <Shadow x={x} y={G + 26} /><MCat x={x} y={G + 20 + (t > B ? jump(t, B, 0.4, 200) : 0)} k={1} flip={t > go - 0.05} mouth={t > B ? "teeth" : t > sh ? "o" : "smile"} pupil={t > B ? 0.55 : 1} look={t > go ? [0.8, 0] : [0.9, t > sh ? 0.4 : 0]} lean={t < B ? 14 * pr(t, pick - 0.05, 0.25) : 0} crouch={t < B ? 0.4 * pr(t, pick - 0.05, 0.25) : 0} run={t > go ? t * 26 : null} armL={t > B && t < go ? [-160, -330] : undefined} armR={t > B && t < go ? [160, -330] : t > pick ? [190, -170] : undefined} tail={Math.sin(t * 8)} blink={blinkAt(t, a + 0.7)} />
    {run > 0 && [0, 1, 2].map((i) => { const u = clamp(run * 1.4 - i * 0.2); return u > 0 && u < 1 && <circle key={i} cx={300 - i * 60} cy={G + 10 - u * 40} r={50 * (1 - u)} fill="#E9D8EA" stroke={C.ink} strokeWidth="8" />; })}
  </Svg>
    <Choice t={t} at={T.cAsk - 0.4} ask={T.cAsk} pick={pick} out={B + 0.5} a="СМОТРЮ" b="УХОЖУ" which={0} />
    <Sticker s="ш-ш-шурх" t={t} at={sh} out={pick} x={790} y={690} c="#fff" size={58} rot={6} />
    <Stamp s="ЗАРАЖЕНИЕ" t={t} at={stamp + 0.2} x={540} y={1290} size={96} rot={6} /></AbsoluteFill>;
};

/* ---------- блок 4: сосед ---------- */
export const Night: React.FC<{ t: number }> = ({ t }) => {
  const a = SC.d, ill = word("d1", 1), pick = T.dPick, jd = pr(t, T.dJug - 0.15, 0.85, inOut), cg0 = [ill, ill + 0.9, T.dAsk - 0.1, T.dCough + 0.25, T.dCough + 0.95], cg = Math.max(0, ...cg0.map((q) => hit(t, q, 7))), wx = 300, wy = 760, jy = lerp(720, G - 6, jd), knock = t > T.dAsk - 0.5 && t < pick ? Math.abs(Math.sin(t * 16)) : 0, safe = T.dCough;
  return <AbsoluteFill><Svg z={1.02}>
    <rect x="-100" y="-100" width="1300" height="2200" fill="#1D2458" />{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 60) * 760} r={3 + rnd(i + 9) * 4} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}<circle cx="880" cy="500" r="86" fill="#FFF3C4" stroke={C.ink} strokeWidth="11" /><circle cx="855" cy="480" r="15" fill="#E8D79A" /><circle cx="902" cy="524" r="22" fill="#E8D79A" />
    <House x={760} y={1040} w={200} h={230} c="#5B5A97" roof="#3E3A78" lit /><House x={970} y={1040} w={220} h={290} c="#514F8C" roof="#4A3A78" />
    <Floor y={G - 30} c="#2B2A5E" />
    {/* дом кота в разрезе: окно второго этажа и дверь */}
    <S d={`M40 ${G + 20}V520H560V${G + 20}Z`} fill="#E0B98A" /><path d={`M40 ${G - 190}H560M300 520V600`} stroke="#7A4B2A" strokeWidth="22" /><S d="M0 540L300 366L600 540Z" fill="#A83E52" />
    <defs><clipPath id="nwin"><path d={`M${wx - 150} ${wy + 90}V${wy - 190}H${wx + 150}V${wy + 90}Z`} /></clipPath></defs>
    <S d={rrect(wx - 150, wy - 190, 300, 280, 20)} fill="#FFD75E" /><g clipPath="url(#nwin)"><MCat x={wx} y={wy + 255} k={0.82} mouth={t > safe ? "smile" : t > pick ? "open" : t > ill ? "o" : "flat"} look={[0.8, 0.8]} armR={[70, -210]} armL={[-60, -210]} blink={blinkAt(t, a + 0.6, a + 2)} headR={4} /></g>
    <S d={rrect(wx - 176, wy + 82, 352, 34, 14)} fill="#7A4B2A" />
    <g transform={`translate(${knock * 7} 0)`}><S d={`M390 ${G + 14}V${G - 150}Q460 ${G - 190} 530 ${G - 150}V${G + 14}Z`} fill="#8A5530" /><path d={`M437 ${G - 160}V${G + 8}M484 ${G - 160}V${G + 8}`} stroke="#6A3D1E" strokeWidth="7" /><circle cx="510" cy={G - 66} r="11" fill={C.yellow} stroke={C.ink} strokeWidth="6" /></g>
    {/* кувшин на верёвке: из окна наружу */}
    {t > pick && <g><path d={`M${wx + 120} ${wy + 40}Q${wx + 330} ${wy - 20} 620 ${wy + 30}V${jy - 110}`} stroke={C.ink} strokeWidth="15" fill="none" /><path d={`M${wx + 120} ${wy + 40}Q${wx + 330} ${wy - 20} 620 ${wy + 30}V${jy - 110}`} stroke="#E9D3A5" strokeWidth="6" fill="none" /><Jug x={620} y={Math.max(wy + 150, jy)} k={0.86} rot={Math.sin(t * 5) * 7 * (1 - jd)} /></g>}
    <Shadow x={870} y={G + 26} k={1} o={0.4} /><Sick x={lerp(720, 880, pr(t, pick, 0.5, inOut))} y={G + 20} k={0.86} flip t={t} cough={cg} look={t > pick ? [0.7, 0.3] : [0.8, 0]} armR={t < pick ? [150 + knock * 30, -200] : jd > 0.95 ? [140, -230] : undefined} />
    {cg0.map((q) => <Cough key={q} t={t} at={q} x={t > pick ? 770 : 620} y={G - 230} dir={-1} d={q > pick ? 150 : 210} up={40} />)}
  </Svg>
    <Sticker s="тук-тук-тук" t={t} at={T.dAsk - 0.5} out={pick} x={770} y={640} c="#fff" size={56} rot={-5} />
    <Choice t={t} at={T.dAsk - 0.35} ask={T.dAsk} pick={pick} out={T.dJug + 0.35} a="ОТКРЫТЬ" b="ИЗ ОКНА" which={1} good />
    <Stamp s="ВЕРНО!" t={t} at={safe} x={540} y={1280} size={104} c={C.green} rot={-5} /></AbsoluteFill>;
};

/* ---------- финал ---------- */
export const Win: React.FC<{ t: number }> = ({ t }) => {
  const a = SC.win, B = word("win", 2), dist = word("win", 3), R = lerp(0, 1, pr(t, dist, 0.7, outExpo)), rise = pr(t, a - 0.1, 0.7, outC), [sx, sy] = shakeAt(t, B, 34);
  return <AbsoluteFill><Svg x={sx} y={sy} z={1 + 0.07 * hit(t, B, 6)}><Rays a="#FFB347" b="#FFC76B" rot={t * 22} cy={lerp(1300, 800, rise)} n={18} />
    <circle cx="540" cy={lerp(1500, 800, rise)} r="350" fill="#FFE98A" stroke={C.ink} strokeWidth="16" />
    {R > 0 && <circle cx="540" cy="860" r={R * 430} fill="#fff" opacity=".35" stroke={C.ink} strokeWidth="12" strokeDasharray="30 24" />}
    <Floor y={G + 80} c="#5FBF6B" /><Confetti t={t} at={B} y={760} n={100} v={2400} /><Shadow x={540} y={G + 156} k={1.2} />
    <MCat x={540} y={G + 150 - (t > B ? jig(t) * 60 : 0)} k={1.12} mouth={t > B ? "open" : "o"} armL={t > B ? [-190, -330 + Math.sin(t * 14) * 24] : undefined} armR={t > B ? [190, -330 - Math.sin(t * 14) * 24] : undefined} tail={Math.sin(t * 9)} tieA={wob(t, B, 3, 4) * 50} />
    {t > dist - 0.1 && [0, 1, 2, 3].map((i) => { const g = [-2.75, -0.4, 2.8, 0.35][i], d = 230 + R * 235, x = 540 + Math.cos(g) * d, y = 850 + Math.sin(g) * d * 0.95; return <g key={i} transform={`translate(${x} ${y}) scale(${pop(t, dist - 0.1, 0.25, 2)}) rotate(${wob(t, dist + 0.2, 4, 4) * 20})`}>{i === 0 ? <Flea x={0} y={0} k={1.6} t={t} mad /> : i === 1 ? <Rat x={0} y={30} k={0.7} t={t} flip /> : i === 2 ? <Rat x={0} y={30} k={0.7} t={t} i={1} /> : <g>{[0, 1, 2].map((q) => <circle key={q} cx={q * 40 - 40} cy={(q % 2) * 34} r={36 - q * 5} fill="#A6E36F" stroke={C.ink} strokeWidth="9" />)}</g>}</g>; })}
  </Svg>
    <Big s="ТЫ ЖИВ!" t={t} at={word("win", 1)} y={372} size={150} color={C.yellow} stroke={22} stag={0.02} rot={-3} /></AbsoluteFill>;
};
export const Fact: React.FC<{ t: number }> = ({ t }) => {
  const a = SC.fact, q = word("fact", 6), days = Math.round(30 * pr(t, a + 0.3, 1.6));
  return <AbsoluteFill><Svg z={1.02 + 0.02 * (t - a)}><rect x="-100" y="-100" width="1300" height="2200" fill="#9BE3F2" /><circle cx="860" cy="520" r="90" fill="#FFE36B" /><path d="M-100 860H1200V2100H-100Z" fill="#2E8FC0" />{[0, 1, 2, 3, 4, 5].map((r) => <path key={r} d={Array.from({ length: 16 }, (_, i) => `M${i * 90 - 100 + ((t * 26 + r * 40) % 90)} ${900 + r * 74}q22 -16 44 0`).join("")} stroke="#8FD8EE" strokeWidth="8" fill="none" strokeLinecap="round" />)}
    <Galley x={300} y={1010} k={0.95} t={t} sail={C.blue} /><S d="M560 1130Q600 960 760 950Q900 930 980 990Q1130 1010 1180 1130Z" fill="#E8CF94" /><House x={870} y={990} w={170} h={170} c="#FFE1B0" roof="#D9553B" />
    <Shadow x={740} y={1006} k={0.7} /><MCat x={740} y={1004} k={0.62} mouth="smile" look={[-0.8, 0]} armL={[-150, -300 + Math.sin(t * 12) * 40]} tail={Math.sin(t * 5)} /></Svg>
    <Sticker s="Дубровник, 1377" t={t} at={a + 0.1} x={540} y={300} c="#fff" size={62} rot={-2} />
    <div style={{ position: "absolute", left: 60, top: 1150, width: 960, height: 240, background: "#FFF3DF", border: `11px solid ${C.ink}`, borderRadius: 44, boxShadow: `0 16px 0 ${C.ink}`, boxSizing: "border-box", transform: `scale(${pop(t, a + 0.15, 0.35, 1.6)})` }}><svg width="938" height="218" viewBox="0 0 938 218">{Array.from({ length: 30 }, (_, i) => <rect key={i} x={36 + (i % 15) * 58} y={28 + Math.floor(i / 15) * 58} width="46" height="46" rx="10" fill={i < days ? C.green : "#fff"} stroke={C.ink} strokeWidth="6" />)}<text x="469" y="194" textAnchor="middle" fontFamily={DELA} fontSize="42" fill={C.ink}>ждать на острове: день {days} из 30</text></svg></div>
    <Big s="КАРАНТИН" t={t} at={q} y={390} size={134} color={C.yellow} stroke={20} stag={0.02} /></AbsoluteFill>;
};
const TRAPS: [string, string][] = [["Взял шёлк", C.pink], ["Искал маску", C.sky], ["Полез в мешки", "#E3C08C"], ["Открыл дверь", "#B79BFF"]];
export const Cta: React.FC<{ t: number }> = ({ t }) => {
  const a = SC.cta, T0 = t - SC.end, q = word("cta1", 0), dig = word("cta1", 5), sw = V.cta2.at - 0.12, sp = pr(t, sw, 0.35, inOut), g = pr(t, a, 0.35, (p) => back(p, 1.3)), up = pop(t, a + 0.15, 0.4, 2);
  return <AbsoluteFill>{sp < 1 && <><Svg><Rays a="#C2324F" b="#D23F5D" rot={t * 9} cy={760} n={16} /><MCat x={540 + Math.sin(t * 1.3) * 24} y={lerp(1250, 872, up)} k={1.02} mouth="smile" look={[Math.sin(t * 1.3) * 0.5, 0.8]} blink={blinkAt(t, q + 0.9)} headR={Math.sin(t * 2.6) * 4} /></Svg>
    <div style={{ position: "absolute", left: 60, width: 960, top: 570, height: 830, background: "#fff", border: `12px solid ${C.ink}`, borderRadius: 48, boxSizing: "border-box", boxShadow: `0 18px 0 ${C.ink}`, padding: "50px 40px", transform: `translateY(${(1 - g) * 1400}px)` }}>{TRAPS.map(([s, c], i) => { const b = a + 0.12 + i * 0.08, pulse = t > dig ? Math.max(0, Math.sin(((t - dig) / BEAT) * Math.PI - i * 0.9)) : 0; return <div key={s} style={{ display: "flex", alignItems: "center", gap: 26, background: c, border: `9px solid ${C.ink}`, borderRadius: 34, height: 152, marginBottom: 24, padding: "0 30px", boxSizing: "border-box", transform: `translateX(${(1 - pop(t, b, 0.3, 1.5)) * (i % 2 ? 1100 : -1100)}px) scale(${1 + pulse * 0.035})` }}><svg width="84" height="84" viewBox="-42 -42 84 84" style={{ overflow: "visible", flex: "none" }}><rect x="-36" y="-36" width="72" height="72" rx="16" fill="#fff" stroke={C.ink} strokeWidth="8" />{t > dig + i * 0.16 && <path d="M-20 0L-4 18L28 -26" stroke={C.red} strokeWidth="15" fill="none" strokeLinecap="round" strokeLinejoin="round" />}</svg><span style={{ fontFamily: GOLOS, fontWeight: 900, fontSize: 64, color: C.ink, whiteSpace: "nowrap" }}>{s}</span></div>; })}</div>
    <Svg>{[-1, 1].map((s) => <g key={s} transform={`translate(${540 + Math.sin(t * 1.3) * 10 + s * 250} ${574 + (1 - g) * 1400}) scale(${Math.min(1, up)})`}><S d={rrect(-46, -26, 92, 62, 30)} fill={C.cream} /><Ln w={7} d="M-15 12V32M15 12V32" /></g>)}</Svg>
    <Big s="0, 1, 2, 3, 4?" t={t} at={q} y={205} size={104} color={C.yellow} out={sw - 0.05} /></>}
    {sp > 0 && <AbsoluteFill style={{ transform: `translateY(${(1 - sp) * -1920}px)` }}><Spin t={T0} /></AbsoluteFill>}</AbsoluteFill>;
};
export { ell };

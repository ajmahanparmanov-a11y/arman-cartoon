import React from "react";
import { AbsoluteFill } from "remotion";
import { Cat, Pose } from "../reel/Cat";
import { back, C, clamp, hit, inC, inOut, keys, lerp, outC, outExpo, pop, pr, rnd, wob } from "../reel/lib";
import { ell, Ln, rrect, S, Style } from "../reel/material";
import { blinkAt, Confetti, Shadow, Svg, wipe, WipeEdge } from "../reel/scenes1";
import { Big, DELA, GOLOS, Num, shakeAt, Sticker } from "../reel/ui";
import { Dots, Floor, Rays, World } from "../reel/World";
import { BEAT, SC, V, word } from "./tl";

const ph = (t: number) => (t / BEAT) * Math.PI * 2;
const run = (t: number, s = 1): Pose => ({ run: ph(t), stride: s, lean: 10, look: [0.85, Math.sin(ph(t) * 2) * 0.1], tieA: 72 + Math.sin(ph(t) * 2) * 14, tail: Math.sin(ph(t)), headR: Math.sin(ph(t) * 2) * 3, headDy: Math.sin(ph(t) * 2 + 1) * 8 });
const COLS = ["#FF9EC0", C.yellow, "#9A6BFF", "#6FD3FF", "#5FE0A2", "#FF6B57", "#FFEBD2"];

/** Зритель со спины: голова с ушами над спинкой кресла */
const Fan: React.FC<{ i: number; x: number; y: number; k: number; leave?: number; hop?: number; seat?: string; show?: number }> = ({ i, x, y, k, leave = 0, hop = 0, seat = "#8E1B3F", show = 1 }) => {
  const c = COLS[Math.floor(rnd(i * 3 + 1) * 7)], e = i % 3, u = leave * leave;
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    {leave < 1 && show > 0 && <g transform={`translate(${(rnd(i) - 0.5) * 240 * u} ${-2300 * u - hop * 42}) rotate(${(rnd(i + 5) - 0.5) * 260 * u}) scale(${show})`}>
      <S d="M-46 110C-60 20 60 20 46 110Z" fill={c} />
      {[-1, 1].map((s) => e === 0 ? <S key={s} d={`M${s * 56} -20L${s * 60} -92L${s * 12} -58Z`} fill={c} /> : e === 1 ? <S key={s} d={ell(s * 46, -56, 23)} fill={c} /> : <S key={s} d={`M${s * 8} -50C${s * 6} -140 ${s * 52} -150 ${s * 46} -44Z`} fill={c} />)}
      <S d={ell(0, 0, 66, 60)} fill={c} />
    </g>}
    <S d={rrect(-72, 48, 144, 130, 34)} fill={seat} />
  </g>;
};
/** Зал: ряды от экрана к нам */
const Hall: React.FC<{ rows: number; cols: number; y0: number; dy: number; k0: number; k1: number; leave?: (i: number) => number; hop?: (i: number) => number; show?: (r: number, c: number) => number }> = ({ rows, cols, y0, dy, k0, k1, leave, hop, show }) => (
  <g>{Array.from({ length: rows }, (_, r) => { const k = lerp(k0, k1, rows > 1 ? r / (rows - 1) : 1), y = y0 + r * dy * (0.75 + 0.5 * (r / rows)), gap = 172 * k;
    return <g key={r}>{Array.from({ length: cols }, (_, c) => { const i = r * cols + c; return <Fan key={c} i={i} x={540 + (c - (cols - 1) / 2) * gap + (r % 2 ? gap / 2 : 0)} y={y} k={k} leave={leave?.(i)} hop={hop?.(i)} show={show?.(r, c)} />; })}</g>; })}</g>
);
const beatHop = (t: number) => (i: number) => Math.max(0, Math.sin((t / BEAT) * Math.PI + (i % 2) * Math.PI));

const Count: React.FC<{ v: string; y?: number; size?: number; shake?: number; color?: string; label?: string; t: number }> = ({ v, y = 250, size = 250, shake = 0, color = "#fff", label = "просмотров", t }) => (
  <div style={{ position: "absolute", top: y, width: 1080, textAlign: "center", fontFamily: DELA, transform: `translate(${Math.sin(t * 90) * shake}px, ${Math.cos(t * 80) * shake}px)` }}>
    <div style={{ fontSize: size, lineHeight: 0.95, color, WebkitTextStroke: `24px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 16px 0 ${C.ink}` }}>{v}</div>
    <div style={{ display: "inline-block", marginTop: 26, background: "#fff", border: `9px solid ${C.ink}`, borderRadius: 24, padding: "6px 28px 12px", fontFamily: GOLOS, fontWeight: 900, fontSize: 50, color: C.ink }}>{label}</div>
  </div>
);
const Stone: React.FC<{ x: number; crack?: number }> = ({ x, crack = 0 }) => <g transform={`translate(${x} 0)`}>
  <S d="M0 -200H700V1246H0Z" fill="#8D7FB8" o={14} />
  {Array.from({ length: 18 }, (_, r) => <g key={r}>{[0, 1, 2].map((c) => <path key={c} d={rrect(18 + c * 236 - (r % 2) * 118, -170 + r * 78, 214, 58, 12)} fill={["#A093CB", "#9586C2", "#AB9FD4"][(r + c) % 3]} />)}</g>)}
  <rect x="0" y="-200" width="22" height="1440" fill="#C6BBE8" />
  {["3", "0", "0"].map((d, i) => <text key={i} x="205" y={790 + i * 200} textAnchor="middle" fontFamily={DELA} fontSize="215" fill={C.red} stroke={C.ink} strokeWidth="24" paintOrder="stroke" strokeLinejoin="round">{d}</text>)}
  {crack > 0 && <path d="M0 700L90 660L70 590L190 540L160 470M70 590L30 520M190 540L280 590" stroke={C.ink} strokeWidth="12" fill="none" strokeDasharray="900" strokeDashoffset={900 * (1 - crack)} strokeLinejoin="round" />}
</g>;

const SPEED = 900;
export const Wall: React.FC<{ t: number }> = ({ t }) => {
  const B = SC.bonk, tt = Math.min(t, B), wx = t < B ? 640 + (B - t) * SPEED * 1.15 : 640, n = t < B - 0.12 ? Math.floor(300 * Math.pow(clamp((t + 0.5) / (B - 0.12 + 0.5)), 1.6)) : 300;
  const e = t - B, [sx, sy] = shakeAt(t, B, 55, 6), slide = pr(t, B + 0.55, 0.7, inC), hitS = t < B ? 1 : 0.42 + 0.12 * Math.sin(e * 40) * Math.exp(-7 * e);
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={1.03 + 0.1 * hit(t, B, 5)} r={wob(t, B, 3, 6) * 1.6}>
      <World scroll={3000 + tt * SPEED} t={t} ground={1240} />
      <Stone x={wx} />
      {t < B ? <><Shadow x={330} y={1284} k={1.2} /><Cat x={330} y={1280} k={1.18} {...run(t * 1.5, 1.1)} mouth="open" /></>
        : <g transform={`translate(640 ${lerp(1280, 1310, slide)}) scale(${hitS} ${1.14 - slide * 0.3})`}><Cat x={-175} y={-slide * 6} k={1.18} mouth="dizzy" dizzy={0.3 + e * 0.7} look={[0.9, 0]} armL={[120, -330 + slide * 150]} armR={[190, -300 + slide * 150]} tail={Math.sin(t * 20) * Math.exp(-e)} tieA={-30} /></g>}
      {e > 0 && Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (0.6 + rnd(i) * 0.8), d = outC(clamp(e / 0.5)) * (140 + rnd(i + 3) * 330); return <circle key={i} cx={630 + Math.cos(a) * d} cy={900 + Math.sin(a) * d * (i % 2 ? 1 : -1) + 500 * e * e} r={34 * (1 - clamp(e / 0.7))} fill="#fff" stroke={C.ink} strokeWidth="8" />; })}
      {e > 0.2 && [0, 1, 2].map((i) => { const a = t * 5 + i * 2.1; return <text key={i} x={455 + Math.cos(a) * 130} y={760 + slide * 120 + Math.sin(a) * 34} fontSize="70" textAnchor="middle" fill={C.yellow} stroke={C.ink} strokeWidth="9" paintOrder="stroke">★</text>; })}
    </Svg>
    <Count t={t} v={String(n)} shake={hit(t, B, 6) * 26} color={t < B ? "#fff" : C.yellow} />
  </AbsoluteFill>;
};

const CHECK = ["досмотрели", "переслали", "лайкнули"];
export const Ban: React.FC<{ t: number }> = ({ t }) => {
  const no = word("ban1", 1), v2 = V.ban2.at, bad = word("ban2", 2), fall = clamp((t - no - 0.08) / 0.32), f2 = fall * fall, [sx, sy] = shakeAt(t, no + 0.4, 34), up = pr(t, v2 - 0.15, 0.35, (p) => back(p, 1.3));
  const drop = pr(t, SC.ban - 0.02, 0.2, inC);
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={1.03}>
      <rect x="-100" y="-100" width="1300" height="2200" fill="#3A2A6B" /><g opacity=".5">{Array.from({ length: 24 }, (_, r) => [0, 1, 2, 3, 4].map((c) => <path key={r + "-" + c} d={rrect(c * 260 - (r % 2) * 130, r * 62 - 40, 244, 48, 8)} fill="#46347F" />))}</g>
      <Floor y={1250} c="#241645" />
      <g><Shadow x={lerp(540, 330, up)} y={1290} k={1.2} />
        <Cat x={lerp(540, 330, up)} y={1290} k={lerp(1.2, 0.76, up)} sq={1 - wob(t, no + 0.4, 3, 6) * 0.2} mouth={t < no ? "teeth" : t < v2 ? "o" : "flat"} pupil={t < no ? 0.55 : 1} look={t > v2 ? [0.9, -0.5] : [Math.sin(t * 9) * (t < no ? 0.6 : 0), 0]} armL={t < no + 0.1 ? [-112, -285] : undefined} armR={t < no + 0.1 ? [112, -285] : undefined} blink={blinkAt(t, no + 0.6, v2 + 0.8)} tail={Math.sin(t * 5)} /></g>
      {/* решётка падает вперёд */}
      {f2 < 1 && <g transform={`translate(540 ${1300}) translate(0 ${(1 - drop) * -1500}) scale(${1 + f2 * 0.5} ${1 - f2 * 0.96})`}>
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => <S key={i} d={`M${i * 150} 0V-900`} w={34} fill="#A7ADC4" />)}<S d="M-520 -900H520" w={44} fill="#C2C7DA" /><S d="M-520 -14H520" w={44} fill="#C2C7DA" /></g>}
      {t > no + 0.4 && [-1, 1].map((s) => [0, 1, 2].map((i) => { const e = clamp((t - no - 0.4) / 0.55); return <circle key={s + "" + i} cx={540 + s * (380 + outC(e) * (60 + i * 50))} cy={1290 - outC(e) * i * 50} r={(56 - i * 9) * (1 - e)} fill="#fff" stroke={C.ink} strokeWidth="8" />; }))}
    </Svg>
    <div style={{ transform: `translateY(${-pr(t, v2 - 0.15, 0.25, inC) * 700}px)`, position: "absolute", inset: 0 }}>
      <Sticker s="ТЕНЕВОЙ БАН?" t={t} at={SC.ban + 0.12} x={540} y={330} c={C.yellow} size={74} rot={-3} />
      {t > no + 0.05 && <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}><path d="M130 400L950 262" stroke={C.ink} strokeWidth="52" strokeLinecap="round" strokeDasharray="860" strokeDashoffset={860 * (1 - pr(t, no + 0.05, 0.16))} /><path d="M130 400L950 262" stroke={C.red} strokeWidth="30" strokeLinecap="round" strokeDasharray="860" strokeDashoffset={860 * (1 - pr(t, no + 0.05, 0.16))} /></svg>}
    </div>
    {up > 0 && <div style={{ position: "absolute", left: 430, top: 215, width: 590, height: 640, background: "#fff", border: `12px solid ${C.ink}`, borderRadius: 44, boxShadow: `0 18px 0 ${C.ink}`, boxSizing: "border-box", padding: "34px 36px", transform: `translateX(${(1 - up) * 900}px) rotate(${(1 - up) * 20 + 2}deg)`, fontFamily: DELA, color: C.ink }}>
      <div style={{ fontSize: 64, marginBottom: 18 }}>ПРОВЕРКА</div>
      {CHECK.map((s, i) => { const a = v2 + 0.42 + i * 0.2, p = pop(t, a, 0.25, 4); return <div key={s} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: GOLOS, fontWeight: 900, fontSize: 54, height: 104, borderTop: `6px solid ${C.ink}22` }}><span>{s}</span><svg width="76" height="76" viewBox="-38 -38 76 76" style={{ transform: `scale(${p}) rotate(${(1 - p) * 90}deg)`, overflow: "visible" }}><path d="M-24 -24L24 24M24 -24L-24 24" stroke={C.red} strokeWidth="17" strokeLinecap="round" /></svg></div>; })}
      <div style={{ position: "absolute", left: 40, bottom: 26, border: `12px solid ${C.red}`, color: C.red, borderRadius: 22, padding: "4px 22px 12px", fontSize: 66, whiteSpace: "nowrap", transform: `rotate(-8deg) scale(${t > bad + 0.35 ? 1 + 1.6 * hit(t, bad + 0.35, 16) : 0})`, background: "#fff" }}>НЕ ПРОШЛО</div>
    </div>}
  </AbsoluteFill>;
};

const Screen: React.FC<{ children: React.ReactNode; dark?: number }> = ({ children, dark = 0 }) => <g>
  <defs><clipPath id="scrn"><rect x="330" y="300" width="420" height="590" rx="30" /></clipPath></defs>
  <path d="M330 890L-260 1700H1340L750 890Z" fill="#fff" opacity={0.13 * (1 - dark)} />
  <rect x="302" y="272" width="476" height="646" rx="54" fill={C.ink} /><g clipPath="url(#scrn)">{children}</g>
</g>;
export const HallScene: React.FC<{ t: number }> = ({ t }) => {
  const small = word("hall1", 3), big = word("hall2", 1), sw = word("hall3", 0) + 0.15, end = word("hall3", 1);
  const z = keys(t, [[SC.hall, 1.75], [small - 0.25, 1.62], [small + 0.35, 1.12], [big - 0.05, 1.12], [big + 0.45, 0.8], [sw, 0.83], [end + 0.8, 0.9]]), cy = keys(t, [[SC.hall, 460], [small - 0.25, 420], [small + 0.35, 10], [big, 10], [big + 0.45, 30]]);
  const gone = (i: number) => clamp((t - sw - 0.05 - rnd(i + 11) * 0.35) / 0.55), dark = pr(t, end, 0.12);
  return <AbsoluteFill style={{ background: "#2A0F3D" }}>
    <Svg z={z} y={cy}>
      <rect x="-900" y="-900" width="2900" height="3700" fill="#2A0F3D" />
      {[-1, 1].map((s) => [0, 1, 2, 3, 4].map((i) => <path key={s + "" + i} d={`M${540 + s * (330 + i * 130)} -700C${540 + s * (360 + i * 130)} 100 ${540 + s * (300 + i * 130)} 500 ${540 + s * (350 + i * 130)} 1030H${540 + s * (480 + i * 130)}V-700Z`} fill={i % 2 ? "#C9143C" : "#A50F32"} stroke={C.ink} strokeWidth="9" />))}
      <path d="M-900 1010H2000V2900H-900Z" fill="#3B1553" stroke={C.ink} strokeWidth="14" />
      <Screen dark={dark}>{t < end ? <><rect x="330" y="300" width="420" height="590" fill={C.blue} /><g transform="translate(540 850) scale(.8) translate(-540 -1010)"><World scroll={t * 620} t={t} ground={1000} /><Cat x={540} y={1030} k={0.88} {...run(t)} mouth="open" /></g>
        {t > sw && <rect x="330" y={300 + 590 * (1 - pr(t, sw, 0.26, inOut))} width="420" height="590" fill="#D7D7DE" />}</> : <rect x="330" y="300" width="420" height="590" fill="#0d0718" />}</Screen>
      <Confetti t={t} at={big} y={700} n={70} v={2300} />
      <Hall rows={6} cols={9} y0={1010} dy={104} k0={0.62} k1={1.08} leave={gone} hop={t < sw ? beatHop(t) : undefined} show={(r, c) => (r < 3 && c > 1 && c < 7 ? 1 : pop(t, big + 0.03 * (r + Math.abs(c - 4)), 0.3, 2.4))} />
      {t > sw - 0.12 && t < sw + 0.4 && <circle cx={620} cy={lerp(860, 380, pr(t, sw, 0.26, inOut))} r={52 + 30 * (1 - pr(t, sw - 0.12, 0.12))} fill="#fff" opacity=".85" stroke={C.ink} strokeWidth="9" />}
      {dark > 0 && <rect x="-900" y="-900" width="2900" height="3700" fill="#0a0414" opacity={0.55 * dark} />}
      {t > end && <text x="540" y="630" textAnchor="middle" fontFamily={DELA} fontSize={82} fill="#fff" transform={`translate(540 600) scale(${pop(t, end, 0.25, 3)}) translate(-540 -600)`}>КОНЕЦ</text>}
    </Svg>
    <Sticker key={t < big ? "a" : t < sw + 0.3 ? "b" : "c"} s={t < big ? "зрителей: 300" : t < sw + 0.3 ? "зрителей: 3 000" : "зрителей: 0"} t={t} at={t < big ? small : t < sw + 0.3 ? big + 0.12 : sw + 0.3} x={540} y={300} c={t < big ? "#fff" : t < sw + 0.3 ? C.yellow : C.red} tc={t < sw + 0.3 ? C.ink : "#fff"} size={72} rot={-3} />
  </AbsoluteFill>;
};

/** Заголовок ошибки: номер и две строки */
const Head: React.FC<{ n: string; a: string; b: string; t: number; at: number; at2: number; out: number; c: string; c2?: string; size: number }> = ({ n, a, b, t, at, at2, out, c, c2 = "#fff", size }) => <>
  <Num n={n} t={t} at={at} out={out} x={150} y={330} c={c} /><Big s={a} t={t} at={at2} out={out} x={90} y={232} size={size} color={c2} stag={0.025} /><Big s={b} t={t} at={at2 + 0.25} out={out} x={90} y={232 + size * 1.18} size={size} color={c} stag={0.025} />
</>;

export const One: React.FC<{ t: number }> = ({ t }) => {
  const talk = V.one2.at, empty = word("one3", 0), B = SC.burst, boom = t >= B, txt = "Всем привет, сегодня я расскажу вам о том, как…", n = Math.floor(clamp((t - talk) / V.one2.dur) * txt.length), left = (i: number) => clamp((t - talk - 0.25 - rnd(i + 2) * (V.one2.dur + 0.1)) / 0.7);
  const cur = pr(t, SC.one - 0.02, 0.45, inOut), [sx, sy] = shakeAt(t, B, 55), e = t - B, stay = Array.from({ length: 21 }, (_, i) => i).filter((i) => left(i) < 0.3).length;
  const jump = clamp((t - B + 0.34) / 0.34);
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={boom ? 1.05 + 0.1 * outExpo(clamp(e / 0.4)) : lerp(1, 1.06, clamp((t - SC.one) / 6))} r={wob(t, B, 3, 6) * 2}>
      {boom ? <Rays a={C.yellow} b="#FF9E1B" rot={t * 46} cy={800} /> : <g><rect x="-100" y="-100" width="1300" height="2200" fill="#7A0F2C" />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 110 - 40} -100V1010H${i * 110 + 20}V-100Z`} fill="#96173A" />)}</g>}
      <path d="M-200 1000H1300V2300H-200Z" fill={boom ? C.red : "#B5713A"} stroke={C.ink} strokeWidth="14" />
      {!boom && <path d="M240 1000L330 330H750L840 1000Z" fill="#fff" opacity=".14" />}
      <Confetti t={t} at={B} y={760} n={90} v={2500} />
      <Shadow x={540} y={1024} k={1.05} />
      {boom ? <Cat x={540} y={1024} k={1.1} sq={1 - wob(t, B, 2.8, 6) * 0.45} mouth="open" open={1.1} armL={[-190, -330 + Math.sin(t * 14) * 30]} armR={[190, -330 - Math.sin(t * 14) * 30]} tieA={wob(t, B, 3, 4) * 60} tail={Math.sin(t * 9)} eye={1.06} />
        : <><Cat x={540} y={1024 - Math.sin(jump * Math.PI) * 300} k={0.92} mouth={t > talk && t < talk + V.one2.dur ? (Math.sin(t * 26) > 0 ? "o" : "flat") : t > empty ? "flat" : "smile"} look={t > empty ? [0, 0.8] : [0, 0]} blink={Math.max(t > talk && t < empty ? 0.45 : 0, blinkAt(t, empty + 0.5))} armR={[92, -250]} headR={Math.sin(t * 1.6) * 3} tail={0.2 * Math.sin(t * 2)} rot={jump * 360 * (jump < 1 ? 1 : 0)} />
          <g transform={`translate(632 ${1024 - Math.sin(jump * Math.PI) * 300})`} opacity={jump > 0 ? 0 : 1}><S d="M0 -170V-20" w={18} fill="#55506B" /><S d={ell(0, -250, 34, 42)} fill="#A7ADC4" /></g></>}
      <Hall rows={3} cols={7} y0={1160} dy={92} k0={0.86} k1={1.1} leave={boom ? () => 0 : left} show={boom ? (r, c) => pop(t, B + 0.05 + 0.02 * (r + c), 0.3, 3) : undefined} hop={boom ? beatHop(t * 2) : undefined} />
      {t > empty && !boom && [0, 1].map((i) => { const x = lerp(-150, 1250, clamp((t - empty - i * 0.25) / 1.5)); return <g key={i} transform={`translate(${x} ${1165 - Math.abs(Math.sin(x / 110)) * 80}) rotate(${x * 0.9}) scale(1.5)`}><path d={Array.from({ length: 5 }, (_, q) => `M${-46 + q * 9} ${q % 2 ? -30 : 26}A${50 - q * 6} ${46 - q * 5} 0 1 1 ${40 - q * 8} ${20 - q * 9}`).join("")} fill="none" stroke="#5B3414" strokeWidth="9" strokeLinecap="round" /></g>; })}
      {/* занавес */}
      {cur < 1 && [-1, 1].map((s) => <g key={s} transform={`translate(${s * cur * 760} 0)`}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${540 + s * i * 135} -100V2000H${540 + s * (i + 1) * 135}V-100Z`} fill={i % 2 ? "#C9143C" : C.red} stroke={C.ink} strokeWidth="9" />)}</g>)}
    </Svg>
    <Head n="1" a="ДОЛГОЕ" b="НАЧАЛО" t={t} at={V.one1.at} at2={word("one1", 2)} out={talk - 0.12} c={C.yellow} size={122} />
    {t > talk - 0.05 && t < B && <div style={{ position: "absolute", left: 60, top: 226, width: 960, minHeight: 250, background: "#fff", border: `11px solid ${C.ink}`, borderRadius: "50px 50px 50px 14px", boxSizing: "border-box", padding: "26px 40px", fontFamily: GOLOS, fontWeight: 800, fontSize: 66, lineHeight: 1.16, color: "#6d6a7c", boxShadow: `0 14px 0 ${C.ink}`, transform: `scale(${pop(t, talk - 0.05, 0.3, 1.6)})`, transformOrigin: "50% 100%" }}>{txt.slice(0, n)}</div>}
    {t > talk && t < B && <Sticker s={`в зале: ${Math.round((stay / 21) * 300)}`} t={t} at={talk + 0.1} x={820} y={560} c={stay > 7 ? "#fff" : C.red} tc={stay > 7 ? C.ink : "#fff"} size={56} rot={5} />}
    <Big s="УДАР!" t={t} at={B} y={235} size={190} stroke={22} rot={-4} stag={0.02} />
  </AbsoluteFill>;
};

const CUTS: Style[] = ["flat", "pixel", "paper", "neon", "clay"];
export const Two: React.FC<{ t: number }> = ({ t }) => {
  const ch = V.two2.at - 0.06, step = BEAT * 2, j = Math.floor((t - ch) / step), st = CUTS[clamp(j, 0, 4)], fun = t >= ch, q = st === "paper" || st === "clay" ? Math.floor(t * 12 + 1e-6) / 12 : st === "pixel" ? Math.floor(t * 15 + 1e-6) / 15 : t, loc = t - ch - j * step;
  const p = pr(t, V.two1.at + 0.1, ch - V.two1.at - 0.25, inOut), gx = (u: number) => 110 + u * 860, gy = (u: number) => 640 + 560 * (1 - Math.exp(-2.6 * u)) * 0.95, px = gx(p), py = gy(p), ang = (Math.atan2(gy(p + 0.02) - gy(p - 0.02), 860 * 0.04) * 180) / Math.PI;
  const path = (m: number) => Array.from({ length: 41 }, (_, i) => { const u = (i / 40) * m; return `${i ? "L" : "M"}${gx(u).toFixed(1)} ${gy(u).toFixed(1)}`; }).join("");
  // линия удержания после смены картинки: подскакивает на каждой склейке
  const ry = (u: number) => { let y = 0.86; for (let i = 0; i < 5; i++) { const a = i / 5; if (u >= a) y = 0.86 - 0.16 * (i + 1) + 0.07 * Math.min(1, (u - a) * 5) - 0.0; } return y; }, m = clamp((t - ch) / (step * 4.35));
  const poses: Pose[] = [{ ...run(q), mouth: "open" }, { ...run(q * 1.4), mouth: "teeth" }, { mouth: "tongue", armL: [-190, -270 + Math.sin(q * 13) * 110], armR: [190, -270 - Math.sin(q * 13) * 110], headR: Math.sin(q * 13) * 12 }, { ...run(q * 1.2), mouth: "open" }, { mouth: "open", armL: [-180, -330], armR: [180, -330], sq: 1 + 0.14 * Math.sin(q * 26) }];
  return <AbsoluteFill>
    {!fun ? <><Svg z={1.02}>
      <rect x="-100" y="-100" width="1300" height="2200" fill="#19B8C9" /><g stroke="#3FD0DD" strokeWidth="5">{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 90 - 60} -100V2100M-100 ${i * 130}H1200`} />)}</g>
      <path d={path(1) + "L970 1330H110Z"} fill="#0E93A6" opacity=".4" /><path d="M110 560V1340H1000" stroke={C.ink} strokeWidth="16" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={path(1)} stroke={C.ink} strokeWidth="38" fill="none" strokeLinecap="round" /><path d={path(1)} stroke={C.red} strokeWidth="18" fill="none" strokeLinecap="round" />
      <g transform={`translate(${px} ${py - 18}) rotate(${ang})`}><Cat x={0} y={-6} k={0.62} mouth="flat" blink={0.5} look={[0.3, 0.2]} tail={0.3} headR={Math.sin(t * 2) * 5} /><S d="M-120 0H96Q130 0 132 -34" w={20} fill={C.yellow} /></g>
      {[0, 1, 2].map((i) => { const u = (t * 0.7 + i / 3) % 1; return <text key={i} x={px + 70 + u * 90} y={py - 330 - u * 130} fontFamily={DELA} fontSize={40 + u * 46} fill="#fff" stroke={C.ink} strokeWidth="9" paintOrder="stroke" opacity={1 - u * u}>z</text>; })}
    </Svg><Sticker s="удержание" t={t} at={V.two1.at + 0.3} x={780} y={1290} c="#fff" size={50} rot={-3} /></>
      : <><Svg st={st} z={1.03 + 0.12 * Math.exp(-loc * 9)} r={wob(loc, 0, 3, 8) * 1.4}><World scroll={(q - 16) * 700 + j * 900} t={q} ground={1010} />{st !== "neon" && st !== "pixel" && <Shadow x={530} y={1046} k={1.05} />}<Cat x={530} y={1044} k={1.06} {...poses[clamp(j, 0, 4)]} /></Svg>
        <div style={{ position: "absolute", left: 60, top: 1140, width: 960, height: 272, background: "#fff", border: `11px solid ${C.ink}`, borderRadius: 44, boxShadow: `0 16px 0 ${C.ink}`, boxSizing: "border-box", overflow: "hidden", transform: `scale(${pop(t, ch, 0.3, 1.5)})` }}>
          <svg width="938" height="250" viewBox="0 0 938 250">{[1, 2, 3, 4].map((i) => <path key={i} d={`M0 ${i * 50}H938`} stroke="#E3E3EE" strokeWidth="4" />)}
            {[0, 1, 2, 3, 4].map((i) => m >= i / 5 && <g key={i}><path d={`M${40 + (i / 5) * 860} 20V240`} stroke={C.violet} strokeWidth="6" strokeDasharray="12 12" /></g>)}
            <path d={Array.from({ length: 101 }, (_, i) => (i / 100) * m).map((u, i) => `${i ? "L" : "M"}${40 + u * 860} ${ry(u) * 240 + 14}`).join("")} stroke={C.green} strokeWidth="20" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={40 + m * 860} cy={ry(m) * 240 + 14} r="20" fill={C.green} stroke={C.ink} strokeWidth="8" /><text x="30" y="46" fontFamily={GOLOS} fontWeight="900" fontSize="36" fill={C.ink}>удержание</text></svg></div>
        <Sticker key={j} s="СМЕНА!" t={t} at={ch + j * step} x={540} y={330} c={[C.yellow, C.pink, C.sky, "#38FFB0", "#FF6B57"][clamp(j, 0, 4)]} size={96} rot={j % 2 ? 5 : -5} /></>}
    <Head n="2" a="СКУЧНАЯ" b="СЕРЕДИНА" t={t} at={V.two1.at} at2={word("two1", 2)} out={ch - 0.2} c={C.yellow} size={90} />
  </AbsoluteFill>;
};

const Plane: React.FC<{ x: number; y: number; r: number; k?: number }> = ({ x, y, r, k = 1 }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><S d="M-90 -10L100 -34L-40 34Z" fill="#fff" /><S d="M-40 34L100 -34L-14 62Z" fill="#CFE3FF" /><Ln w={6} d="M100 -34L-40 34" /></g>;
export const Three: React.FC<{ t: number }> = ({ t }) => {
  const two = V.three2.at - 0.05, say = word("three2", 5), thr = two + 0.45, got = say - 0.12, u = clamp((t - thr) / (got - thr)), duo = t >= two, sp = pr(t, two - 0.1, 0.4, (p) => back(p, 1.4)), [sx, sy] = shakeAt(t, got, 16);
  const flop = clamp((t - word("three1", 3)) / 0.9), G = 1270, laugh = t > say + 0.35;
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={1.02 + 0.05 * pr(t, got, 0.4, outC)}>
      <rect x="-100" y="-100" width="1300" height="2200" fill={C.pink} /><Dots c="#FF78A8" t={t} /><Floor y={G - 24} c="#C23B78" />
      {/* друг: серый кот без очков */}
      <g transform={`translate(${lerp(1400, 805, sp)} 0)`}><Shadow x={0} y={G + 2} /><g transform={`translate(0 ${G}) scale(-1 1)`}><Cat k={0.92} parts={{ fur: 0, glasses: 0, tie: 0 }} mouth={laugh ? "open" : t > got ? "o" : "smile"} open={0.7 + 0.35 * Math.abs(Math.sin(t * 16))} look={t > got ? [0.2, 0.6] : [0.9, -0.4]} sq={1 - wob(t, got, 3, 6) * 0.25 + (laugh ? 0.05 * Math.sin(t * 32) : 0)} armR={t > got ? [70, -250] : undefined} armL={laugh ? [-60, -140] : undefined} tail={Math.sin(t * 7)} blink={blinkAt(t, two + 0.8)} headR={laugh ? Math.sin(t * 16) * 6 : 0} /></g></g>
      <g transform={`translate(${lerp(540, 255, sp)} 0)`}><Shadow x={0} y={G + 2} k={1.05} /><Cat x={0} y={G} k={lerp(1.12, 0.92, sp)} mouth={duo ? (laugh ? "tongue" : "smile") : flop > 0.5 ? "flat" : "smile"} look={duo ? [0.9, -0.1] : [0.5, flop > 0.4 ? 0.9 : -0.3]} armR={duo ? (t < thr ? [-70, -330] : [170, -290]) : [140, -230]} lean={duo && t < thr ? -10 : t < thr + 0.25 && duo ? 14 : 0} sq={1 + (laugh ? 0.05 * Math.sin(t * 30) : 0)} tail={Math.sin(t * 5)} blink={blinkAt(t, V.three1.at + 0.7, V.three1.at + 1.7)} /></g>
      {!duo && t > V.three1.at && <Plane x={690 + flop * 150} y={lerp(960, 1262, inC(flop))} r={lerp(-12, 74, flop)} k={0.95} />}
      {duo && t < got && <Plane x={t < thr ? 215 : lerp(430, 760, u)} y={t < thr ? 900 : 930 - Math.sin(u * Math.PI) * 330} r={t < thr ? -24 : lerp(-38, 44, u)} />}
      {/* открытка с узнаваемой мордой */}
      {t > got && <g transform={`translate(545 1075) scale(${0.82 * pop(t, got, 0.3, 3)}) rotate(${-7 + Math.sin(t * 8) * 3})`}><S d={rrect(-118, -132, 236, 236, 26)} fill={C.yellow} /><g transform="translate(0 208) scale(.5)"><Cat parts={{ fur: 0, glasses: 0, tie: 0, body: 1 }} mouth="tongue" dizzy={0.4} k={1.15} /></g></g>}
      <Confetti t={t} at={say + 0.3} x={760} y={900} n={40} v={1600} />
    </Svg>
    <Head n="3" a="НЕЧЕГО" b="ПЕРЕСЛАТЬ" t={t} at={V.three1.at} at2={word("three1", 2)} out={two - 0.15} c={C.yellow} size={86} />
    <Sticker s="«ЭТО ЖЕ ТЫ!»" t={t} at={say} x={540} y={390} c={C.yellow} size={88} rot={-4} />
  </AbsoluteFill>;
};

const Logo: React.FC<{ x: number; y: number; r: number; k?: number; o?: number }> = ({ x, y, r, k = 1, o = 1 }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} opacity={o}><rect x="-215" y="-46" width="430" height="92" rx="24" fill="#fff" stroke={C.ink} strokeWidth="10" /><circle cx="-166" r="24" fill={C.violet} stroke={C.ink} strokeWidth="7" /><path d="M-173 -11L-155 0L-173 11Z" fill="#fff" /><text x="28" y="16" textAnchor="middle" fontFamily={GOLOS} fontWeight="900" fontSize="43" fill={C.ink}>@чужое_лого</text></g>;
export const Four: React.FC<{ t: number }> = ({ t }) => {
  const at = word("four1", 2), slap = word("four1", 3), two = V.four2.at, shut = near(word("four2", 3) + 0.1), G = 1270, tri = (x: number) => Math.abs(((x % 2) + 2) % 2 - 1), fly = t < slap, [sx, sy] = shakeAt(t, shut, 40), walk = clamp((t - two) / Math.max(0.2, shut - two)), closed = pr(t, shut - 0.16, 0.16, inC);
  const X = lerp(540, 310, pr(t, two - 0.2, 0.4, inOut)), extra = [[-120, -210, 14], [110, -120, -12], [-60, -470, 9], [90, -560, -7]];
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={1.02}>
      <rect x="-100" y="-100" width="1300" height="2200" fill={C.green} /><Dots c="#0D9A70" t={t} />
      {t > two - 0.3 && <g transform={`translate(${(1 - pr(t, two - 0.25, 0.4, (p) => back(p, 1.2))) * 700} 0)`}>
        <S d={rrect(560, 560, 480, 760, 30)} fill="#5B33C9" o={14} /><path d="M610 1320V700H990V1320Z" fill="#FFE36B" stroke={C.ink} strokeWidth="12" />
        <g>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={650 + i * 75} cy={1000 - (i % 2) * 110} r="22" fill={COLS[i]} stroke={C.ink} strokeWidth="7" />)}</g>
        <defs><clipPath id="gate"><rect x="610" y="700" width="380" height="620" /></clipPath></defs>
        <g clipPath="url(#gate)"><g transform={`translate(0 ${(closed - 1) * 640})`}>{Array.from({ length: 9 }, (_, i) => <rect key={i} x="604" y={690 + i * 72} width="392" height="66" fill={i % 2 ? "#A7ADC4" : "#8D94B0"} stroke={C.ink} strokeWidth="8" />)}</g></g>
        <S d={rrect(524, 590, 532, 100, 24)} fill={C.yellow} o={12} /><text x="790" y="656" textAnchor="middle" fontFamily={DELA} fontSize="46" fill={C.ink}>РЕКОМЕНДАЦИИ</text></g>}
      <Floor y={G - 24} c="#0B6B52" />
      <Shadow x={X} y={G + 2} k={1.15} />
      <Cat x={X} y={G} k={lerp(1.2, 0.98, pr(t, two - 0.2, 0.4))} mouth={fly ? "open" : "teeth"} look={fly ? [Math.sin(t * 4) * 0.8, -0.4] : [0.8, 0]} armL={fly ? [-180, -300 + Math.sin(t * 13) * 60] : t > shut ? [-150, -330] : undefined} armR={fly ? [180, -300 - Math.sin(t * 13) * 60] : t > shut ? [150, -330] : undefined} sq={1 + (fly ? 0.07 * Math.sin(t * 26) : 0) - wob(t, slap, 3, 6) * 0.25 - wob(t, shut, 3, 6) * 0.2} run={t > two && t < shut ? ph(t) * 1.2 : null} stride={0.5} tail={Math.sin(t * 8)} headR={fly ? Math.sin(t * 6.5) * 6 : 0} />
      {fly && t > V.four1.at && <Logo x={240 + 600 * tri(t * 0.62)} y={600 + 500 * tri(t * 0.87 + 0.3)} r={0} k={pop(t, at - 0.5, 0.3)} />}
      {!fly && <><Logo x={X} y={G - 372 + walk * 40} r={-7} k={1 + 0.9 * hit(t, slap, 14)} />{extra.map(([ex, ey, r], i) => { const a = slap + 0.16 + i * 0.12; return t > a && <Logo key={i} x={X + ex} y={G + ey * 0.98} r={r} k={0.82 + 0.8 * hit(t, a, 14)} />; })}</>}
      {t > shut && [-1, 1].map((s) => { const e = clamp((t - shut) / 0.5); return <circle key={s} cx={800 + s * (190 + outC(e) * 70)} cy={1290} r={46 * (1 - e)} fill="#fff" stroke={C.ink} strokeWidth="8" />; })}
    </Svg>
    <Head n="4" a="ЧУЖОЙ" b="ЗНАК" t={t} at={V.four1.at} at2={at} out={two - 0.2} c={C.yellow} size={122} />
    <Sticker s="РЕЖЕ" t={t} at={shut} x={800} y={1010} c={C.red} tc="#fff" size={104} rot={-8} />
  </AbsoluteFill>;
};
const near = (t: number) => Math.round(t / BEAT) * BEAT;
export const SHUTTER = near(word("four2", 3) + 0.1);

export const FIX: [string, string][] = [["Долгое начало", C.yellow], ["Скучная середина", C.sky], ["Нечего переслать", C.pink], ["Чужой водяной знак", "#5FE0A2"]];
const bricks = Array.from({ length: 46 }, (_, i) => ({ x: 640 + (i % 5) * 100, y: 80 + Math.floor(i / 5) * 118, a: rnd(i) - 0.4, b: rnd(i + 40), r: rnd(i + 80) - 0.5 }));
export const Win: React.FC<{ t: number }> = ({ t }) => {
  const B = SC.smash, e = t - B, on = e >= 0, [sx, sy] = shakeAt(t, B, 60, 6), G = 1250, r0 = B - 0.42, x = t < r0 ? 230 - 60 * pr(t, r0 - 0.3, 0.25) : lerp(170, 470, inC(clamp((t - r0) / 0.42)));
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={on ? 1.04 - 0.04 * outExpo(clamp(e / 0.8)) + 0.08 * hit(t, B, 6) : 1.02} r={wob(t, B, 3, 6) * 2}>
      {on ? <><Rays a={C.blue} b="#4B74FF" rot={t * 30} cy={760} n={18} />
        {[-1, 1].map((s) => <path key={s} d={`M${540 + s * 640} -60L${540 + s * (120 + Math.sin(t * 3) * 160)} 1100L${540 + s * (380 + Math.sin(t * 3) * 160)} 1100Z`} fill="#fff" opacity=".16" />)}
        <Confetti t={t} at={B} y={760} n={110} v={2600} /><Shadow x={540} y={1040} k={1.2} />
        <Cat x={lerp(470, 540, outExpo(clamp(e / 0.5)))} y={1060 - Math.abs(Math.sin(clamp(e / 0.7) * Math.PI)) * 220 - Math.abs(Math.sin((t / BEAT) * Math.PI)) * 46 * clamp(e - 0.7)} k={0.86} mouth="open" open={1.05} armL={[-190, -330]} armR={[190, -330]} tieA={Math.sin(t * 12) * 24} tail={Math.sin(t * 9)} rot={e < 0.7 ? 360 * inOut(clamp(e / 0.7)) : 0} />
        <Hall rows={5} cols={13} y0={1090} dy={82} k0={0.5} k1={1.02} hop={beatHop(t * 2)} show={(r, c) => pop(t, B + 0.1 + 0.025 * (r + Math.abs(c - 6)), 0.3, 2.4)} /></>
        : <><World scroll={3000} t={t} ground={G - 10} /><Stone x={640} /><Shadow x={x} y={G + 34} k={1.1} /><Cat x={x} y={G + 32} k={1.02} {...(t < r0 ? { mouth: "teeth", look: [0.9, 0], crouch: pr(t, r0 - 0.35, 0.3), lean: -10 * pr(t, r0 - 0.35, 0.3), armL: [-150, -110], armR: [30, -110] } as Pose : { ...run(t * 2), lean: 22, mouth: "teeth" } as Pose)} /></>}
      {on && e < 1.6 && bricks.map((q, i) => <g key={i} transform={`translate(${q.x + (300 + q.a * 1700) * e * (q.a > 0 ? 1 : 1.4)} ${q.y + (q.b * -1500) * e + 2600 * e * e}) rotate(${q.r * 900 * e}) scale(${1 + e * 0.7})`}><path d={rrect(-52, -36, 104, 72, 12)} fill={["#A093CB", "#8D7FB8", "#C6BBE8"][i % 3]} stroke={C.ink} strokeWidth="9" /></g>)}
      {on && e < 1.6 && ["3", "0", "0"].map((d, i) => <text key={i} transform={`translate(${845 + (i - 0.6) * 520 * e} ${760 + i * 200 - (900 - i * 260) * e + 2300 * e * e}) rotate(${(i - 1) * 220 * e + 60 * e}) scale(${1 + e * 0.6})`} textAnchor="middle" fontFamily={DELA} fontSize="250" fill={C.red} stroke={C.ink} strokeWidth="24" paintOrder="stroke" strokeLinejoin="round">{d}</text>)}
    </Svg>
    {!on && FIX.map(([s], i) => { const a = V.win.at + 0.06 + i * 0.13, o = pr(t, r0 - 0.05, 0.2, inC); return t > a && <div key={s} style={{ position: "absolute", left: 60, top: 236 + i * 92, fontFamily: GOLOS, fontWeight: 900, fontSize: 48, color: C.ink, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 22, padding: "8px 24px 12px", transform: `translateX(${(1 - pop(t, a, 0.25, 1.6)) * -800 - o * 1000}px)`, whiteSpace: "nowrap" }}><span style={{ color: C.green }}>✔</span> {s}</div>; })}
    {on && <Count t={t} v="301" y={205} size={190} color={C.yellow} shake={hit(t, B, 6) * 20} label="ура, плюс один!" />}
  </AbsoluteFill>;
};

export const Cta: React.FC<{ t: number }> = ({ t }) => {
  const q = word("cta1", 3), dig = word("cta1", 7), send = V.cta2.at, back0 = pr(t, send + 0.02, 0.34, inOut), g = pr(t, SC.cta, 0.4, (p) => back(p, 1.3)), T = t - SC.end, up = pop(t, SC.cta + 0.2, 0.4, 2);
  const pl = clamp((t - send - 0.2) / (SC.end - send - 0.2));
  return <AbsoluteFill>
    <Svg><Rays a={C.violet} b="#8B55FF" rot={t * 9} cy={760} n={16} /></Svg>
    <Svg><Cat x={540 + Math.sin(t * 1.3) * 24} y={lerp(1250, 862, up)} k={1.02} mouth="smile" look={[Math.sin(t * 1.3) * 0.5, 0.8]} blink={blinkAt(t, q, dig + 0.9)} headR={Math.sin(t * 2.6) * 4} pupil={1.05} /></Svg>
    <div style={{ position: "absolute", left: 60, width: 960, top: 560, height: 830, background: "#fff", border: `12px solid ${C.ink}`, borderRadius: 48, boxSizing: "border-box", boxShadow: `0 18px 0 ${C.ink}`, padding: "50px 40px", transform: `translateY(${(1 - g) * 1400}px) rotate(${Math.sin(t * 1.1) * 0.5}deg)` }}>
      {FIX.map(([s, c], i) => { const a = SC.cta + 0.14 + i * 0.09, pulse = t > dig ? Math.max(0, Math.sin(((t - dig) / BEAT) * Math.PI - i * 0.9)) : 0; return <div key={s} style={{ display: "flex", alignItems: "center", gap: 28, background: c, border: `9px solid ${C.ink}`, borderRadius: 34, height: 152, marginBottom: 24, padding: "0 28px", boxSizing: "border-box", transform: `translateX(${(1 - pop(t, a, 0.3, 1.5)) * (i % 2 ? 1100 : -1100)}px) scale(${1 + pulse * 0.035})` }}>
        <span style={{ fontFamily: DELA, fontSize: 92, color: "#fff", WebkitTextStroke: `16px ${C.ink}`, paintOrder: "stroke fill", width: 96, textAlign: "center", transform: `scale(${1 + pulse * 0.35}) rotate(${pulse * -10}deg)` }}>{i + 1}</span><span style={{ fontFamily: GOLOS, fontWeight: 900, fontSize: 60, color: C.ink, whiteSpace: "nowrap" }}>{s}</span></div>; })}
    </div>
    <Svg>{[-1, 1].map((s) => <g key={s} transform={`translate(${540 + Math.sin(t * 1.3) * 10 + s * 250} ${564 + (1 - g) * 1400}) scale(${Math.min(1, up)})`}><S d={rrect(-46, -26, 92, 62, 30)} fill={C.cream} /><Ln w={7} d="M-15 12V32M15 12V32" /></g>)}</Svg>
    <Big s="КАКАЯ ТВОЯ?" t={t} at={q} y={205} size={106} color={C.yellow} out={send - 0.05} />
    {/* петля: снова улица и разбег */}
    {back0 > 0 && <><AbsoluteFill style={{ clipPath: back0 < 1 ? wipe(back0) : undefined }}><Svg z={1.03}><World scroll={3000 + T * SPEED} t={T} ground={1240} /><Shadow x={330} y={1284} k={1.2} /><Cat x={330} y={1280} k={1.18} {...run(T * 1.5, 1.1)} mouth="open" /><Plane x={lerp(430, 1350, pl)} y={930 - Math.sin(pl * 2.6) * 260} r={lerp(-30, 10, pl)} k={1.2} /></Svg><Count t={t} v={T > -0.5 ? String(Math.floor(300 * Math.pow(clamp((T + 0.5) / (SC.bonk + 0.38)), 1.6))) : "0"} /></AbsoluteFill><WipeEdge p={back0} /></>}
  </AbsoluteFill>;
};

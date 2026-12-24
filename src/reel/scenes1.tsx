import React from "react";
import { AbsoluteFill } from "remotion";
import { Cat, Pose } from "./Cat";
import { back, BEAT, C, clamp, hit, hookText, inC, inOut, keys, lerp, outC, outExpo, pop, pr, rnd, SC, V, wob, word } from "./lib";
import { Defs, ell, Ln, Mat, rrect, S, Style, StyleCtx, WIRE_BG } from "./material";
import { Big, DELA, GOLOS, Num, PIX, Prompt, Seg, shakeAt, Sticker } from "./ui";
import { Dots, Floor, Rays, World } from "./World";

export const Svg: React.FC<{ children: React.ReactNode; st?: Style; z?: number; x?: number; y?: number; r?: number; blur?: number }> = ({ children, st = "flat", z = 1, x = 0, y = 0, r = 0, blur }) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: st === "pixel" ? "url(#pixel)" : undefined }}>
    <StyleCtx.Provider value={{ st }}>
      <g transform={`translate(${540 + x} ${860 + y}) rotate(${r}) scale(${z}) translate(-540 -860)`} filter={st === "neon" ? "url(#glow)" : undefined} style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</g>
    </StyleCtx.Provider>
  </svg>
);
export const Shadow: React.FC<{ x: number; y: number; k?: number; o?: number }> = ({ x, y, k = 1, o = 0.28 }) => <ellipse cx={x} cy={y} rx={140 * k} ry={24 * k} fill={C.ink} opacity={o} />;
export const Confetti: React.FC<{ t: number; at: number; x?: number; y?: number; n?: number; v?: number }> = ({ t, at, x = 540, y = 900, n = 70, v = 1900 }) => {
  const u = t - at; if (u < 0 || u > 2.2) return null;
  const cs = [C.red, C.blue, C.yellow, C.green, "#fff", C.violet, C.pink];
  return <g>{Array.from({ length: n }, (_, i) => {
    const a = rnd(i) * Math.PI * 2, s = v * (0.35 + rnd(i + 50) * 0.75), d = (1 - Math.exp(-3.2 * u)) / 3.2;
    return <g key={i} transform={`translate(${x + Math.cos(a) * s * d} ${y + Math.sin(a) * s * d - 250 * d + 620 * u * u}) rotate(${u * 500 * (rnd(i + 9) - 0.5) + i * 40}) scale(1 ${Math.cos(u * 9 + i)})`}>
      {i % 3 ? <rect x="-18" y="-11" width="36" height="22" fill={cs[i % 7]} stroke={C.ink} strokeWidth="5" /> : <circle r="15" fill={cs[i % 7]} stroke={C.ink} strokeWidth="5" />}</g>; })}</g>;
};
export const BALL = { morph: 0, body: 0, ears: 0, fur: 0, glasses: 0, tie: 0, tail: 0 };
export const blinkAt = (t: number, ...a: number[]) => Math.max(0, ...a.map((q) => 1 - Math.abs(clamp((t - q) / 0.16) * 2 - 1)));
const runPh = (t: number) => (t / BEAT) * Math.PI * 2;
export const runPose = (t: number, s = 1): Pose => ({ run: runPh(t), stride: s, lean: 9, look: [0.85, 0.05 + Math.sin(runPh(t) * 2) * 0.1], tieA: 72 + Math.sin(runPh(t) * 2) * 14, tail: Math.sin(runPh(t)), headR: Math.sin(runPh(t) * 2) * 3, headDy: Math.sin(runPh(t) * 2 + 1) * 8 });

export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const bad = t > V.hook2.at, slide = clamp((t - V.hook2.at - 0.1) / 2), end = word("hook2", 3), sw = SC.boom - 0.55;
  return <AbsoluteFill style={{ background: "#CFCFD6" }}>
    <Svg>
      <rect y="1190" width="1080" height="730" fill="#BDBDC6" />
      <Shadow x={bad ? lerp(330, 750, slide) : 540} y={1196} o={0.16} />
      <Cat x={bad ? lerp(330, 750, slide) : 540} y={1190} k={1.25} parts={BALL} mouth="flat" blink={blinkAt(t, 0.9, 2.1, end - 0.3)} look={[0, 0]} />
      {bad && [0, 1, 2].map((i) => { const u = t - end - i * 0.05; return u > 0 && <rect key={i} x={760 + i * 34 + u * 40 * (i - 1)} y={880 - 160 * u + 520 * u * u} width="24" height="14" fill="#8a8a96" transform={`rotate(${u * 60 + i * 30} ${770 + i * 34} 880)`} />; })}
    </Svg>
    <div style={{ position: "absolute", left: 70, top: 300, width: 940, minHeight: 330, background: "#fff", border: `11px solid ${C.ink}`, borderRadius: "56px 56px 56px 12px", boxSizing: "border-box", padding: "38px 46px", fontFamily: GOLOS, fontWeight: 900, fontSize: 116, lineHeight: 1.08, color: C.ink, boxShadow: `0 16px 0 ${C.ink}`, transform: `translateY(${bad ? -pr(t, V.hook2.at, 0.25, inC) * 800 : 0}px) scale(${1 + 0.02 * hit(t, 0, 5)})` }}>
      {hookText(t)}<span style={{ display: "inline-block", width: 12, height: 104, background: C.orange, verticalAlign: "-14px", opacity: Math.sin(t * 11) > -0.3 ? 1 : 0 }} />
    </div>
    {bad && <div style={{ position: "absolute", top: 420, width: 1080, textAlign: "center", fontFamily: "'Liberation Serif','Times New Roman',serif", fontSize: 128, color: "#6b6b78", opacity: pr(t, V.hook2.at + 0.2, 0.5) }}>Крутое видео</div>}
    {t > sw && <div style={{ position: "absolute", left: 640, top: lerp(1330, 500, pr(t, sw + 0.18, 0.34, inOut)), width: 130, height: 130, borderRadius: 99, background: "rgba(255,255,255,.75)", border: `8px solid ${C.ink}`, transform: `scale(${1.5 - 0.5 * pr(t, sw, 0.12)})`, opacity: clamp((t - sw) / 0.08) }} />}
  </AbsoluteFill>;
};

export const Boom: React.FC<{ t: number }> = ({ t }) => {
  const land = SC.boom + 0.67, u = clamp((t - SC.boom + 0.03) / 0.7);
  const y = t < land ? lerp(1900, 1290, u) - Math.sin(u * Math.PI) * 330 : 1290;
  const sq = t < land ? 1.22 - 0.2 * u : 1 - wob(t, land, 2.6, 6) * 0.42;
  const [sx, sy] = shakeAt(t, land, 30);
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={1.08 + 0.12 * outC(clamp((t - land) / 1.2))} r={lerp(-3, 2, clamp((t - SC.boom + 0.25) / 2))}>
      <Rays a={C.yellow} b="#FF9E1B" rot={t * 40} />
      <Floor y={1270} c={C.red} />
      <Shadow x={540} y={1290} k={t < land ? 0.5 + u * 0.6 : 1.25} />
      <Confetti t={t} at={land - 0.02} y={1000} n={90} v={2500} />
      <Cat x={540} y={y} k={1.42} sq={sq} mouth="open" open={1.05} look={[0, t < land ? -0.8 : 0.1]} armL={[-185, -330 + wob(t, land, 3, 4) * 60]} armR={[185, -330 - wob(t, land, 3, 4) * 60]} tieA={t < land ? 160 * (1 - u) : wob(t, land, 3, 4) * 50} tail={Math.sin(t * 9)} rot={t < land ? lerp(-14, 0, u) : Math.sin(t * 10) * 2} eye={1.06} />
    </Svg>
    <Big s="ВОТ ТАК!" t={t} at={word("boom", 2)} y={300} size={134} stroke={20} rot={-4} stag={0.03} />
  </AbsoluteFill>;
};

const CODE = ["<Кот прыгает />", "scale: spring(t)", "глаза.смотри(зритель)", "y = sin(t) * 200", "for кадр of 1800", "хвост.качай()", "fps: 60", "лапы.беги(быстро)", "<Музыка bpm={128} />", "render → video.mp4", "цвет: рыжий", "очки.надень()"];
const PARTS = [["ГЕРОЙ", C.sky], ["СТИЛЬ", C.pink], ["ДВИЖЕНИЕ", C.yellow], ["ХУК", "#FF6B57"], ["ФОРМАТ", "#A98BFF"]];
export const Code: React.FC<{ t: number }> = ({ t }) => {
  const no = word("code1", 1), wr = word("code1", 5), code = word("code1", 7);
  const kick = wr - 0.05, k = clamp((t - kick) / 0.4), sc = word("code2", 4), five = word("code2", 7);
  const flat = t > code + 0.05, exit = clamp((t - SC.hero + 0.27) / 0.27);
  const [sx, sy] = shakeAt(t, code + 0.05, 20);
  const catY = lerp(1300, 648, pr(t, sc - 0.1, 0.38, (p) => back(p, 1.4))), catK = lerp(1.3, 0.72, pr(t, sc - 0.1, 0.38, inOut));
  const catX = t < code ? lerp(-300, 540, pr(t, wr, 0.42, (p) => back(p, 1.2))) : 540;
  return <AbsoluteFill style={{ background: WIRE_BG }}>
    <Svg x={sx} y={sy}>
      {/* строки кода летят в три слоя глубины */}
      {t > wr - 0.1 && CODE.map((s, i) => { const d = i % 3, sp = [90, 170, 300][d], a = pr(t, wr - 0.1 + i * 0.045, 0.25), y = ((i * 137 + (t - 5) * -sp) % 1560 + 1560) % 1560 + 130;
        return <text key={i} x={[90, 40, -40][d] + rnd(i) * 420} y={y} fontFamily="'JetBrains Mono','DejaVu Sans Mono',monospace" fontWeight="700" fontSize={[34, 46, 66][d]} fill={["#5B4C8A", "#7C68C4", "#8DF0C8"][d]} opacity={a * (d === 2 ? 0.85 : 0.8) * (t > sc ? 0.45 : 1)} style={{ filter: d === 2 ? "blur(1.5px)" : undefined }}>{s.slice(0, Math.floor(a * s.length))}</text>; })}
      {/* кинокамера — не нужна */}
      {t < kick + 0.5 && <g transform={`translate(${540 + inC(k) * 1100} ${880 - Math.sin(k * Math.PI) * 260}) rotate(${wob(t, SC.code + 0.12, 3, 5) * 8 + k * 260}) scale(${pop(t, SC.code - 0.08, 0.35) * 1.25})`}>
        <S d="M-60 150L-150 380M0 150V390M60 150L150 380" w={22} fill="#6D6D7D" />
        <S d={rrect(-190, -70, 300, 220, 30)} fill="#8E8EA3" /><S d="M110 -10L220 -62V142L110 90Z" fill="#5C5C70" />
        {[-125, 35].map((x) => <g key={x} transform={`translate(${x} -150) rotate(${t * 260})`}><S d={ell(0, 0, 82)} fill="#A9A9BC" />{[0, 1, 2].map((q) => <circle key={q} r="19" cx={Math.cos(q * 2.09) * 44} cy={Math.sin(q * 2.09) * 44} fill={C.ink} />)}</g>)}
        <circle cx="-140" cy="-28" r="13" fill={Math.sin(t * 14) > 0 ? C.red : "#5a2030"} />
      </g>}
      {t > no && t < kick + 0.3 && <g transform={`translate(${540 + inC(k) * 1100} 880) scale(${pop(t, no + 0.12, 0.28, 3)})`}><path d="M-230 -230L230 230M230 -230L-230 230" stroke={C.ink} strokeWidth="92" strokeLinecap="round" /><path d="M-230 -230L230 230M230 -230L-230 230" stroke={C.red} strokeWidth="62" strokeLinecap="round" /></g>}
    </Svg>
    {/* каркас -> готовый герой */}
    {t > wr && <Svg st={flat ? "flat" : "wire"} x={sx} y={sy}>
      {flat && t < sc + 0.2 && <g opacity={1 - pr(t, sc - 0.1, 0.3)}><circle cx="540" cy="900" r={420 * outExpo(clamp((t - code - 0.05) / 0.4))} fill={C.blue} /></g>}
      <Confetti t={t} at={code + 0.05} y={900} n={40} v={1700} />
      <Cat x={catX} y={catY + exit * 0} k={catK} sq={1 - wob(t, code + 0.05, 3, 6) * 0.3 + (t > sc ? -wob(t, sc + 0.25, 3, 6) * 0.25 : 0)} mouth={t > five ? "smile" : flat ? "open" : "smile"} {...(t < code ? { run: runPh(t), lean: 8 } : {})}
        look={t > sc ? [Math.sin(t * 2) * 0.3, 0.9] : [0, 0]} armL={flat && t < sc ? [-150, -230] : undefined} armR={flat && t < sc ? [150, -230] : undefined} tail={Math.sin(t * 7)} tieA={wob(t, code, 3, 4) * 40} blink={blinkAt(t, sc + 0.6)} />
    </Svg>}
    {/* пять карточек сценария */}
    {t > sc && PARTS.map(([s, c], i) => { const a = sc + 0.12 + i * 0.07, p = pop(t, a, 0.35, 1.5), on = five + i * 0.09, h = hit(t, on, 7), fly = exit * exit;
      return <div key={s} style={{ position: "absolute", left: 110, width: 860, top: 640 + i * 152, height: 132, background: t > on ? c : "#fff", border: `10px solid ${C.ink}`, borderRadius: 30, boxSizing: "border-box", boxShadow: "0 12px 0 #06030d", display: "flex", alignItems: "center", gap: 34, padding: "0 34px", fontFamily: DELA, fontSize: 76, color: C.ink, zIndex: 9,
        transform: `translate(${(i % 2 ? 1 : -1) * fly * 1300}px, ${(1 - p) * 1300}px) rotate(${(1 - p) * 20 + (i % 2 ? 1.2 : -1.2) + fly * 30}deg) scale(${1 + h * 0.09})` }}>
        <span style={{ fontSize: 64, width: 66, textAlign: "center" }}>{i + 1}</span><span style={{ paddingBottom: 8 }}>{t > on ? s : "• • •"}</span></div>; })}
  </AbsoluteFill>;
};

export const HERO_SEGS: Seg[] = [
  { s: "Сделай мультик на Remotion.", at: SC.hero + 0.1, c: "#D9D9E3", cps: 30 },
  { s: "Герой: рыжий кот в огромных очках, вечно опаздывает.", at: V.hero2.at, c: "#9FE2FF", cps: 27 },
];
const Clock: React.FC<{ t: number; at: number; x: number; y: number; k?: number }> = ({ t, at, x, y, k = 1 }) => { const p = pop(t, at, 0.3, 3); if (!p) return null; const r = Math.sin(t * 70) * 9;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${p * k})`}><S d="M-44 62L-62 88M44 62L62 88" w={14} fill={C.red} /><S d={ell(-44, -66, 30)} fill={C.yellow} /><S d={ell(44, -66, 30)} fill={C.yellow} /><S d={ell(0, 0, 76)} fill={C.red} /><S d={ell(0, 0, 54)} fill="#fff" o={6} /><g transform={`rotate(${t * 720})`}><Ln d="M0 0V-38" /></g><g transform={`rotate(${t * 90})`}><Ln d="M0 0V-24" w={11} /></g>
    {[-1, 1].map((s) => <Ln key={s} c="#fff" d={`M${s * 100} -60Q${s * 122} -20 ${s * 100} 20M${s * 130} -84Q${s * 162} -20 ${s * 130} 44`} />)}</g>; };
export { Clock };

export const Hero: React.FC<{ t: number }> = ({ t }) => {
  const cat = word("hero1", 4), red = V.hero2.at + 0.02, gl = word("hero2", 5), late = word("hero2", 8);
  const drop = SC.hero + 0.12, u = clamp((t - SC.hero + 0.25) / 0.37), y = lerp(-200, 1040, u * u);
  const bodyP = pop(t, cat, 0.4, 2.4), run = t > late + 0.1;
  const sq = (t < drop ? 1.15 : 1 - wob(t, drop, 2.8, 6) * 0.45) - wob(t, cat, 3, 6) * 0.28 - wob(t, gl + 0.13, 4, 8) * 0.26;
  const z = keys(t, [[SC.hero, 1.12], [cat - 0.1, 1.2], [cat + 0.3, 1.02], [gl - 0.05, 1.02], [gl + 0.35, 1.22], [late, 1.15], [late + 0.35, 1]]);
  const [sx, sy] = shakeAt(t, gl + 0.13, 14);
  const parts = { morph: clamp(bodyP), body: bodyP, ears: pop(t, cat + 0.08, 0.35, 4), fur: pr(t, red, 0.18), glasses: t > gl - 0.12 ? pr(t, gl - 0.12, 0.25, (p) => p * p) + wob(t, gl + 0.13, 4, 8) * -0.4 : 0, tie: pop(t, late - 0.25, 0.3, 4), tail: pop(t, cat + 0.16, 0.45, 4) };
  return <AbsoluteFill>
    <Svg x={sx} y={sy + (z - 1) * -60} z={z} r={Math.sin(t * 0.9) * 0.8}>
      <rect x="-200" y="-100" width="1480" height="2200" fill={C.blue} /><Dots c="#234AD8" t={t} />
      <g opacity=".9">{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={(i * 230 + t * 26 * (1 + (i % 3))) % 1300 - 100} cy={520 + rnd(i) * 420} r={12 + (i % 3) * 9} fill="#6A8CFF" />)}</g>
      <Floor y={1010} c="#1B2FA8" /><Shadow x={540} y={1040} k={1 + bodyP * 0.1} />
      {t > red && t < red + 0.7 && <g opacity={1 - pr(t, red + 0.3, 0.4)}>{Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, r = 180 + 330 * outExpo(clamp((t - red) / 0.5)); return <circle key={i} cx={540 + Math.cos(a) * r} cy={770 + Math.sin(a) * r} r={34 * (1 - pr(t, red, 0.7))} fill={C.orange} stroke={C.ink} strokeWidth="8" />; })}</g>}
      <Cat x={540} y={y} k={1.02} sq={sq} parts={parts} mouth={run ? "teeth" : t > gl + 0.1 ? "smile" : t > cat && t < red ? "o" : t > red ? "smile" : "flat"}
        look={run ? [Math.sin(t * 13) * 0.9, 0.1] : t > cat && t < cat + 0.5 ? [0, 0.9] : t > gl - 0.3 && t < gl ? [0, -0.9] : [Math.sin(t * 2.4) * 0.4, 0]} pupil={run ? 0.55 : t > gl ? 1.1 : 1}
        blink={blinkAt(t, SC.hero + 0.85, gl + 0.12)} tail={Math.sin(t * (run ? 22 : 6))} {...(run ? { run: runPh(t) * 1.5, stride: 0.75, tieA: Math.sin(t * 26) * 34, headR: Math.sin(t * 24) * 4 } : {})} />
      <Clock t={t} at={late} x={862} y={660 + Math.sin(t * 8) * 14} k={1.1} />
      {run && [0, 1, 2].map((i) => { const u2 = (t * 2.4 + i / 3) % 1; return <path key={i} d="M0 -16Q14 6 0 14Q-14 6 0 -16Z" transform={`translate(${340 - u2 * 110 + i * 14} ${600 - Math.sin(u2 * 3) * 70 + i * 26}) rotate(-40) scale(${1.7 * (1 - u2 * 0.5)})`} fill="#BFEFFF" stroke={C.ink} strokeWidth="5" />; })}
    </Svg>
    <Num n="1" t={t} at={V.hero1.at} out={SC.style - 0.15} x={150} y={335} c={C.yellow} />
    <Big s="ГЕРОЙ" t={t} at={word("hero1", 1)} y={262} x={80} size={160} color={C.sky} />
    <Prompt t={t} at={SC.hero - 0.05} segs={HERO_SEGS} />
  </AbsoluteFill>;
};

const STY: { st: Style; name: string; font: string; size: number; c: string; q: string }[] = [
  { st: "flat", name: "?", font: DELA, size: 190, c: "#fff", q: "" },
  { st: "pixel", name: "ПИКСЕЛЬ-АРТ", font: PIX, size: 128, c: "#FFF27A", q: "Стиль: пиксель-арт, 16 бит." },
  { st: "paper", name: "АППЛИКАЦИЯ", font: DELA, size: 100, c: "#C8402F", q: "Стиль: аппликация из бумаги." },
  { st: "neon", name: "НЕОН", font: DELA, size: 210, c: "#FF2E9A", q: "Стиль: неон на чёрном." },
  { st: "clay", name: "ПЛАСТИЛИН", font: DELA, size: 104, c: "#EE6352", q: "Стиль: пластилин, 12 кадров." },
];
const StyleWorld: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const s = STY[i], fps = s.st === "paper" || s.st === "clay" ? 12 : s.st === "pixel" ? 15 : 60, q = Math.floor(t * fps + 1e-6) / fps;
  const at = i ? SC.st[i - 1] : 0, z = 1.03 + 0.05 * hit(t, at, 5) + (t - at) * 0.012, big = s.size;
  const nm = i ? pop(q, at + 0.06, 0.3, 2.4) : 0;
  return <><Svg st={s.st} z={z}>
    <World scroll={(q - 16) * 760} t={q} ground={1000} />
    {(s.st === "flat" || s.st === "clay" || s.st === "paper") && <Shadow x={520} y={1036} k={1.05} />}
    <Cat x={520} y={1034} k={1.02} {...runPose(q)} mouth={i === 0 ? "teeth" : "open"} open={0.8 + 0.2 * Math.sin(q * 20)} blink={blinkAt(t, at + 0.9)} />
    {i > 0 && s.st !== "pixel" && <g transform={`translate(540 ${395}) scale(${nm}) rotate(${-3 + Math.sin(q * 6) * 1.2})`}>
      {s.st === "neon" ? <text textAnchor="middle" fontFamily={s.font} fontSize={big} fill="#47092F" stroke={Math.sin(t * 50) > -0.8 || t - at > 0.5 ? s.c : "#5a1c40"} strokeWidth="9">{s.name}</text>
        : <Mat><text textAnchor="middle" fontFamily={s.font} fontWeight="700" fontSize={big} fill={s.c} stroke={s.st === "paper" ? "#fff" : s.c} strokeWidth={s.st === "clay" ? 6 : 20} paintOrder="stroke" strokeLinejoin="round">{s.name}</text></Mat>}
    </g>}
  </Svg>
    {s.st === "pixel" && <div style={{ position: "absolute", top: 262, width: 1080, textAlign: "center", fontFamily: PIX, fontWeight: 700, fontSize: big, lineHeight: 1, letterSpacing: 9, color: s.c, textShadow: [[7, 0], [-7, 0], [0, 7], [0, -7], [7, 7], [-7, 7], [7, 21], [-7, 21], [0, 21]].map(([a, b]) => `${a}px ${b}px 0 ${C.ink}`).join(","), transform: `translateY(${Math.round(Math.sin(q * 8)) * 12}px) scale(${Math.round(nm * 8) / 8})` }}>{s.name}</div>}
  </>;
};
export const styleSegs = (t: number): Seg[] => {
  let i = 0; SC.st.forEach((a, j) => { if (t >= a) i = j + 1; });
  return [HERO_SEGS[1], i ? { s: STY[i].q, at: SC.st[i - 1] + 0.05, c: "#FFB3D1", cps: 40 } : { s: "Стиль: …", at: word("style0", 1), c: "#FFB3D1", cps: 12 }];
};
/** Косая шторка: край идёт слева направо */
export const wipe = (p: number) => { const x = lerp(-420, 1420, p); return `polygon(-10px -10px, ${x + 380}px -10px, ${x - 60}px 1930px, -10px 1930px)`; };
export const WipeEdge: React.FC<{ p: number; c?: string }> = ({ p, c = "#fff" }) => { if (p <= 0 || p >= 1) return null; const x = lerp(-420, 1420, p); return <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}><path d={`M${x + 380} -20L${x - 60} 1940`} stroke={C.ink} strokeWidth="58" /><path d={`M${x + 380} -20L${x - 60} 1940`} stroke={c} strokeWidth="32" /></svg>; };
export const StyleScene: React.FC<{ t: number }> = ({ t }) => {
  let i = 0; const L = 0.1; SC.st.forEach((a, j) => { if (t >= a - L) i = j + 1; });
  const p = i ? pr(t, SC.st[i - 1] - L, 0.3, inOut) : 1;
  return <AbsoluteFill>
    <AbsoluteFill>{p < 1 && <StyleWorld i={i - 1} t={t} />}</AbsoluteFill>
    <AbsoluteFill style={{ clipPath: p < 1 ? wipe(p) : undefined }}><StyleWorld i={i} t={t} /></AbsoluteFill>
    <WipeEdge p={p < 1 ? p : 0} />
    <Num n="2" t={t} at={V.style0.at} out={SC.st[0] - 0.12} x={150} y={335} c={C.yellow} />
    <Big s="СТИЛЬ" t={t} at={word("style0", 1)} out={SC.st[0] - 0.12} y={262} x={80} size={160} color={C.pink} />
    <Prompt t={t} segs={styleSegs(t)} />
  </AbsoluteFill>;
};
export { Defs, Sticker };

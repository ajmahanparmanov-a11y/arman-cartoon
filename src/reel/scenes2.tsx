import React from "react";
import { AbsoluteFill } from "remotion";
import { Cat, Pose } from "./Cat";
import { back, C, clamp, hit, inC, inOut, keys, lerp, outC, outExpo, pop, pr, rnd, SC, V, wob, word } from "./lib";
import { ell, Ln, rrect, S } from "./material";
import { BALL, blinkAt, Clock, Confetti, runPose, Shadow, styleSegs, Svg } from "./scenes1";
import { Big, DELA, GOLOS, Num, Prompt, Seg, shakeAt, Sticker, typed } from "./ui";
import { Dots, Floor, Rays, World } from "./World";

const STYLE_SEG: Seg = { s: "Стиль: плоский мультик, толстый контур.", at: 0, c: "#FFB3D1" };
const MOVE: Seg = { s: "Движение: замах перед прыжком, при ударе сплющивается.", at: word("move1", 2), c: "#FFE07A", cps: 22 };
const CRASH: Seg = { s: "Хук: в первую секунду кот врезается в экран.", at: word("crash", 1) + 0.3, c: "#FFB0A5", cps: 28 };
const FORMAT: Seg = { s: "Формат: 1080×1920, 30 секунд, музыка и субтитры.", at: word("format", 1), c: "#CDBBFF", cps: 26 };

export const Move: React.FC<{ t: number }> = ({ t }) => {
  const G = 1030, cr = word("move1", 4), jump = word("move2", 0) + 0.02, land = word("move2", 4) + 0.1, u = clamp((t - jump) / (land - jump));
  const arc = (q: number) => [lerp(320, 660, q), G - Math.sin(q * Math.PI) * 270];
  // сначала — скучный прыжок без замаха
  const h1 = clamp((t - 26.75) / 0.8), dull = t < cr - 0.12;
  let pose: Pose;
  if (dull) pose = { x: 320, y: G - (h1 < 0.5 ? h1 : 1 - h1) * 170, mouth: "flat", look: [0, 0] };
  else if (t < jump) { const c = pr(t, cr - 0.12, 0.35, outC), tr = clamp((t - cr) / (jump - cr)); pose = { x: 320 - c * 14 + Math.sin(t * 80) * 3 * tr, y: G, crouch: c, sq: 1 - c * 0.3 - tr * 0.06, lean: -c * 12, look: [0.9, -0.5], mouth: "teeth", armL: [-170, -70], armR: [-20, -60], tail: Math.sin(t * 30) * tr, pupil: 0.8 }; }
  else if (t < land) { const [x, y] = arc(u); pose = { x, y, sq: 1.28 - 0.18 * Math.sin(u * Math.PI), rot: lerp(24, 128, inOut(u)) - 60 * u, mouth: "open", look: [0.8, u > 0.5 ? 0.8 : -0.6], armL: [-205, -270], armR: [205, -290], tieA: lerp(-40, 170, u), tail: 1 - 2 * u }; }
  else { const e = t - land; const sq = e < 0.42 ? 0.2 + 0.03 * Math.sin(e * 60) * Math.exp(-9 * e) : 1 + wob(t, land + 0.42, 2.6, 4.5) * 0.45 - 0.8 * Math.exp(-(e - 0.42) * 26); pose = { x: 660, y: G, sq, mouth: e < 0.42 ? "dizzy" : "smile", dizzy: e < 0.75 ? 0.5 + e : 0, look: [-0.3, 0], tieA: wob(t, land + 0.42, 3, 4) * 60, tail: wob(t, land + 0.4, 3, 3), armL: e > 0.42 ? [-140, -170 - 60 * hit(t, land + 0.42, 3)] : undefined, armR: e > 0.42 ? [140, -170 - 60 * hit(t, land + 0.42, 3)] : undefined }; }
  const [sx, sy] = shakeAt(t, land, 38);
  const z = keys(t, [[26.25, 1.06], [cr, 1.02], [jump - 0.05, 1.12], [jump + 0.3, 1], [land, 1.02], [land + 0.12, 1.14], [land + 1.2, 1.04]]);
  const cx = keys(t, [[cr, 0], [jump, 80], [land, -40], [land + 1.4, -20]]);
  return <AbsoluteFill>
    <Svg x={sx + cx} y={sy} z={z} r={wob(t, land, 3, 6) * 1.6}>
      <rect x="-400" y="-100" width="1900" height="2200" fill={C.yellow} /><Dots c="#FFB700" t={t} />
      <Floor y={G - 20} c="#FF8A3D" />
      {t > jump && Array.from({ length: 13 }, (_, i) => (i + 0.5) / 13).filter((q) => q < u).map((q) => { const [x, y] = arc(q); return <circle key={q} cx={x} cy={y - 190} r="13" fill="#fff" stroke={C.ink} strokeWidth="7" opacity={t > land ? 1 - pr(t, land + 0.5, 0.5) : 1} />; })}
      <Shadow x={pose.x!} y={G + 2} k={t > jump && t < land ? 1 - Math.sin(u * Math.PI) * 0.5 : 1.02 / Math.max(0.55, pose.sq ?? 1)} />
      {t > land && [-1, 1].map((s) => [0, 1, 2].map((i) => { const e = clamp((t - land) / 0.55); return <circle key={s + "" + i} cx={660 + s * (150 + outC(e) * (130 + i * 60))} cy={G - 14 - outC(e) * i * 34} r={(40 - i * 8) * (1 - e)} fill="#fff" stroke={C.ink} strokeWidth="8" />; }))}
      <Cat k={0.84} {...pose} />
      {t > cr && t < jump && [0, 1, 2].map((i) => <Ln key={i} c={C.ink} w={9} d={`M${80 - i * 8} ${G - 260 + i * 70}q-26 20 0 44`} />)}
    </Svg>
    <Num n="3" t={t} at={V.move1.at} out={SC.crash - 0.2} x={104} y={330} c={C.red} />
    <Big s="ДВИЖЕНИЕ" t={t} at={word("move1", 1)} y={278} x={72} size={108} color="#fff" out={SC.crash - 0.2} />
    <Sticker s="СКУЧНО" t={t} at={26.85} out={cr - 0.15} x={740} y={640} c="#D5D5DD" rot={-6} size={52} />
    <Sticker s="ЗАМАХ" t={t} at={cr} out={jump + 0.1} x={730} y={640} c="#fff" rot={6} size={78} />
    <Sticker s="ШЛЁП!" t={t} at={land} x={300} y={600} c={C.red} tc="#fff" rot={-9} size={92} />
    <Prompt t={t} segs={[STYLE_SEG, MOVE]} shake={hit(t, land, 9) * 14} />
  </AbsoluteFill>;
};

const cracks = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 6.283 + rnd(i) * 0.3; let r = 40, d = `M${Math.cos(a) * r} ${Math.sin(a) * r}`; const pts: number[][] = []; for (let k = 0; k < 5; k++) { r += 110 + rnd(i * 7 + k) * 130; const b = a + (rnd(i * 3 + k) - 0.5) * 0.34; pts.push([Math.cos(b) * r, Math.sin(b) * r]); d += `L${pts[k].map((v) => v.toFixed(0)).join(" ")}`; } return { d, pts }; });
export const HIT = 17.5 * SC.boom / 2, BREAK = 18.25 * SC.boom / 2;
export const Crash: React.FC<{ t: number }> = ({ t }) => {
  const run = clamp((t - SC.crash + 0.1) / (HIT - SC.crash + 0.1)), z = t < HIT ? lerp(0.16, 1.95, Math.pow(run, 2.6)) : 1.95;
  const slide = pr(t, HIT + 0.45, 0.85, inC), [sx, sy] = shakeAt(t, HIT, 60, 6), [bx, by] = shakeAt(t, BREAK, 40, 8), grow = outExpo(clamp((t - HIT) / 0.35)), fall = Math.max(0, t - BREAK);
  const cy = 815;
  return <AbsoluteFill>
    <Svg x={sx * 0.4 + bx} y={sy * 0.4 + by} r={wob(t, HIT, 4, 6) * 2}>
      <Rays a={C.red} b="#C9143C" rot={-t * 30} cy={690} n={18} />
      {t < HIT && Array.from({ length: 22 }, (_, i) => { const a = rnd(i) * 6.283, q = (t * 2.6 + rnd(i + 4)) % 1, r0 = 120 + q * 900; return <path key={i} d={`M${540 + Math.cos(a) * r0} ${690 + Math.sin(a) * r0}L${540 + Math.cos(a) * (r0 + 60 + q * 260)} ${690 + Math.sin(a) * (r0 + 60 + q * 260)}`} stroke="#fff" strokeWidth={4 + q * 12} strokeLinecap="round" opacity=".75" />; })}
      {t < HIT ? <Cat x={540} y={690 + z * 340} k={z} run={t * 26} stride={0.7} look={[0, 0]} mouth="open" open={1} tieA={Math.sin(t * 40) * 40} pupil={lerp(1, 0.4, run)} rot={Math.sin(t * 26) * 4} />
        : <Cat x={540} y={690 + 1.95 * 340 + slide * 520 + fall * fall * 3000} k={1.95} sq={0.86 + wob(t, HIT, 4, 7) * 0.2 + slide * 0.1} look={[0, 0]} mouth="teeth" eye={1.14 + 0.1 * hit(t, HIT, 4)} pupil={0.36} armL={[-190, -345]} armR={[190, -345]} headR={-4 + slide * 9} tail={0} tieA={-20} />}
    </Svg>
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
      {t >= HIT && <g transform={`translate(540 ${cy})`}>
        {t < BREAK ? <g fill="none" strokeLinejoin="bevel" clipPath={undefined}>
          {cracks.map((c, i) => <g key={i} strokeDasharray="1400" strokeDashoffset={1400 * (1 - grow * (0.62 + 0.38 * pr(t, HIT + 0.5, 0.8)))}><path d={c.d} stroke={C.ink} strokeWidth="13" opacity=".55" /><path d={c.d} stroke="#fff" strokeWidth="6" /></g>)}
          {[0, 1, 2].map((k) => <path key={k} d={cracks.map((c, i) => `${i ? "L" : "M"}${c.pts[k].map((v) => v.toFixed(0)).join(" ")}`).join("") + "Z"} stroke="#fff" strokeWidth="5" opacity={clamp((t - HIT - 0.05 - k * 0.28) / 0.05)} />)}
        </g> : null}
        {t < HIT + 0.1 && <circle r={700 * grow} fill="#fff" opacity={0.55 * (1 - clamp((t - HIT) / 0.1))} />}
      </g>}
    </svg>
    <Num n="4" t={t} at={V.crash.at} out={HIT + 0.9} x={210} y={335} c={C.yellow} />
    <Big s="ХУК!" t={t} at={word("crash", 1)} y={245} x={60} size={205} stroke={22} color={C.yellow} out={BREAK} />
    <Sticker s="0:01" t={t} at={word("crash", 3)} out={BREAK - 0.05} x={850} y={560} c="#fff" rot={9} size={82} />
    <Prompt t={t} segs={[MOVE, CRASH]} shake={hit(t, HIT, 6) * 26 + hit(t, BREAK, 8) * 18} />
  </AbsoluteFill>;
};
/** Осколки экрана, сквозь которые видна следующая сцена */
export const Shards: React.FC<{ t: number }> = ({ t }) => {
  const u = t - BREAK; if (u < 0 || u > 1.3) return null;
  return <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}><g transform="translate(540 815)">{cracks.flatMap((c, i) => { const n = cracks[(i + 1) % 13]; return [0, 1, 2, 3].map((k) => { const a = k ? [c.pts[k - 1], n.pts[k - 1]] : [[0, 0]], q = [...a, n.pts[k], c.pts[k]], mx = q.reduce((s, v) => s + v[0], 0) / q.length, my = q.reduce((s, v) => s + v[1], 0) / q.length, s = rnd(i * 5 + k), uu = Math.max(0, u - s * 0.12);
    return <g key={i + "-" + k} transform={`translate(${mx + mx * uu * 1.1} ${my + my * uu * 0.4 + 2100 * uu * uu - 160 * uu}) rotate(${(s - 0.5) * 420 * uu}) scale(${1 + uu * 0.5})`}><path d={q.map((v, j) => `${j ? "L" : "M"}${(v[0] - mx).toFixed(0)} ${(v[1] - my).toFixed(0)}`).join("") + "Z"} fill={[C.red, "#C9143C", "#F2506F", "#FF9DB0"][Math.floor(s * 4)]} stroke="#fff" strokeWidth="6" /></g>; }); })}</g></svg>;
};

export const Format: React.FC<{ t: number }> = ({ t }) => {
  const vt = word("format", 2), p = pr(t, vt, 0.34, (q) => back(q, 1.5)), w = lerp(880, 400, p), h = lerp(495, 610, p), cx = 540, cy = 785;
  const s30 = word("format", 3), mus = word("format", 5), sub = word("format", 7), squeeze = wob(t, vt + 0.15, 2.6, 5);
  const [sx, sy] = shakeAt(t, vt + 0.15, 16), beat = Math.sin(t * Math.PI * 2 * 128 / 60);
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={1.02 + 0.015 * beat}>
      <rect x="-100" y="-100" width="1280" height="2200" fill={C.violet} /><Dots c="#6A2FE0" t={t} />
      <defs><clipPath id="scr"><rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx="44" /></clipPath></defs>
      <rect x={cx - w / 2 - 26} y={cy - h / 2 - 26} width={w + 52} height={h + 52} rx="66" fill={C.ink} />
      <g clipPath="url(#scr)"><g transform={`translate(${cx} ${cy + 238}) scale(.86) translate(-540 -1010)`}><World scroll={(t - 30) * 620} t={t} ground={1010} />
        <Shadow x={540} y={1040} /><Cat x={540} y={1040} k={0.94} sq={1 + clamp(p) * 0.12 + squeeze * 0.4} {...runPose(t, lerp(1, 0.6, clamp(p)))} mouth={t > vt && t < vt + 0.5 ? "teeth" : "open"} pupil={t > vt && t < vt + 0.5 ? 0.5 : 1} /></g>
        {t > sub && <g transform={`translate(${cx} ${cy + h / 2 - 66}) scale(${pop(t, sub, 0.25)})`}><rect x="-165" y="-36" width="330" height="66" rx="18" fill={C.ink} /><text y="14" textAnchor="middle" fontFamily={GOLOS} fontWeight="900" fontSize="42" fill={C.yellow}>опаздываю!</text></g>}
      </g>
      {t > vt && <g opacity={1 - pr(t, vt + 0.4, 0.3)}>{[-1, 1].map((s) => <g key={s} transform={`translate(${cx + s * (w / 2 + 110 - 40 * hit(t, vt, 5))} ${cy}) scale(${s} 1)`}><S d="M80 -26H20V-62L-52 0L20 62V26H80Z" fill={C.yellow} /></g>)}</g>}
      {t > mus && [0, 1, 2].map((i) => { const q = ((t - mus) * 0.9 + i / 3) % 1; return <g key={i} transform={`translate(${215 - Math.sin(q * 6 + i) * 34 - i * 18} ${880 - q * 300}) rotate(${Math.sin(q * 9) * 16}) scale(${1.1 * Math.min(1, q * 6) * (1 - q * 0.4)})`}><S d="M0 0V-92L62 -110V-22" w={13} fill={C.yellow} /><S d={ell(-16, 4, 24, 18)} fill={C.yellow} /><S d={ell(46, -18, 24, 18)} fill={C.yellow} /></g>; })}
    </Svg>
    <Num n="5" t={t} at={V.format.at} out={SC.full - 0.1} x={120} y={330} c={C.yellow} />
    <Big s="ФОРМАТ" t={t} at={word("format", 1)} y={262} x={64} size={138} color="#CDBBFF" out={SC.full - 0.1} />
    <Sticker s="9:16" t={t} at={vt + 0.2} x={196} y={600} c="#fff" rot={-8} size={74} />
    <Sticker s="30 сек" t={t} at={s30} x={884} y={650} c={C.yellow} rot={7} size={64} />
    <Sticker s="Аа" t={t} at={sub} x={884} y={900} c={C.pink} rot={-7} size={88} />
    <Prompt t={t} segs={[CRASH, FORMAT]} />
  </AbsoluteFill>;
};

const ALL: [string, string, string][] = [
  ["", "Сделай мультик на Remotion.", "#E4E4EC"], ["Герой:", "рыжий кот в огромных очках, вечно опаздывает.", "#9FE2FF"], ["Стиль:", "плоский мультик, толстый контур, яркие цвета.", "#FFB3D1"],
  ["Движение:", "замах перед прыжком, при ударе сплющивается.", "#FFE07A"], ["Хук:", "в первую секунду кот врезается в экран.", "#FFB0A5"], ["Формат:", "1080×1920, 30 секунд, музыка и субтитры.", "#CDBBFF"],
];
export const SHUT = 22 * SC.boom / 2;
export const Full: React.FC<{ t: number }> = ({ t }) => {
  const g = pr(t, SC.full - 0.05, 0.42, (p) => back(p, 1.3)), top = lerp(1140, 585, g), h = lerp(272, 832, g), sh = hit(t, SHUT, 7);
  const out = pr(t, SC.iter - 0.22, 0.24, inC), up = pop(t, SC.full + 0.3, 0.45, 2), wink = t > SHUT + 0.4;
  return <AbsoluteFill>
    <Svg><Rays a={C.sky} b="#8FDFFF" rot={t * 9} cy={700} n={16} /></Svg>
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-out * 1900}px) scale(${1 - sh * 0.09}) rotate(${Math.sin(t * 1.1) * 0.5}deg)` }}>
      <Svg><Cat x={540 + Math.sin(t * 1.3) * 26} y={lerp(1250, 893, up)} k={1.02} mouth={wink ? "open" : "smile"} open={0.8} look={[Math.sin(t * 1.3) * 0.5, 0.75]} blink={blinkAt(t, 40.6, 42.4, 44)} tail={Math.sin(t * 6)} headR={Math.sin(t * 2.6) * 4} pupil={1.05} /></Svg>
      <div style={{ position: "absolute", left: 60, width: 960, top, height: h, background: "#fff", border: `12px solid ${C.ink}`, borderRadius: 48, boxSizing: "border-box", boxShadow: `0 18px 0 ${C.ink}`, padding: "44px 36px 20px", overflow: "hidden" }}>
        {ALL.map(([k, s, c], i) => { const a = SC.full - 0.02 + i * 0.075, p = pop(t, a, 0.3, 1.6); return <div key={i} style={{ fontFamily: GOLOS, fontWeight: 700, fontSize: 42, lineHeight: 1.2, color: C.ink, background: c, borderRadius: 20, padding: "7px 18px 10px", marginBottom: 10, transform: `translateX(${(1 - p) * -1000}px)` }}>{k && <span style={{ fontWeight: 900 }}>{k} </span>}{s}</div>; })}
      </div>
      <Svg>{[-1, 1].map((s) => <g key={s} transform={`translate(${540 + Math.sin(t * 1.3) * 10 + s * 250} ${top + 4 + (1 - Math.min(1, up)) * 90}) scale(${Math.min(1, up)})`}><S d={rrect(-46, -26, 92, 62, 30)} fill={C.cream} /><Ln w={7} d="M-15 12V32M15 12V32" /></g>)}</Svg>
    </div>
    <Big s="ТВОЙ ПРОМТ" t={t} at={word("full", 2)} y={196} size={108} color={C.yellow} out={SC.iter - 0.25} />
    <Sticker s="СКРИНЬ!" t={t} at={word("full", 6)} out={SC.iter - 0.25} x={800} y={1400} c={C.red} tc="#fff" rot={-7} size={76} />
    {t >= SHUT && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.6 * (1 - clamp((t - SHUT) / 0.22)) }} />}
    {t >= SHUT && t < SHUT + 0.7 && <div style={{ position: "absolute", inset: 26, border: "18px solid #fff", borderRadius: 60, opacity: 1 - pr(t, SHUT + 0.3, 0.4) }} />}
  </AbsoluteFill>;
};

export const DROP = 27 * SC.boom / 2;
export const Iter: React.FC<{ t: number }> = ({ t }) => {
  const f = V.iter2.at, q = V.iter3.at, dr = DROP - 0.3, G = 1250, fun = t >= f, fast = t >= q, sq = t < DROP ? 1 : 0.24 + wob(t, DROP, 3, 5) * 0.08;
  const [sx, sy] = shakeAt(t, DROP, 62, 6), wY = t < dr ? -500 : t < DROP ? lerp(-500, 0, inC((t - dr) / 0.3)) : -Math.abs(wob(t, DROP, 1.6, 7)) * 60;
  const msgs: [string, number][] = [["Сделай смешнее", f], ["Сделай быстрее", q], ["Добавь мощный удар", V.iter4.at]], cur = msgs.filter((m) => t >= m[1] - 0.05).pop(), ver = 1 + msgs.filter((m) => t >= m[1]).length;
  const look = V.iter4.at + 0.3 < t && t < DROP;
  let pose: Pose = { mouth: "smile", look: [Math.sin(t * 1.5) * 0.3, 0] };
  if (t > DROP) pose = { sq, mouth: "tongue", dizzy: 0.5 + (t - DROP), tail: Math.sin(t * 8) };
  else if (look) pose = { look: [0, -1], mouth: "o", pupil: 0.5, headR: 0, armL: [-140, -60], armR: [140, -60] };
  else if (fast) pose = { ...runPose(t * 2.1), mouth: "teeth", stride: 1.15, lean: 20 };
  else if (fun) pose = { mouth: "tongue", eye: 1.25 + 0.12 * Math.sin(t * 17), pupil: 0.42 + 0.3 * Math.sin(t * 13), look: [Math.sin(t * 15) * 0.7, Math.cos(t * 15) * 0.7], headR: Math.sin(t * 13.4) * 15, headK: 1.12 + 0.07 * Math.sin(t * 13.4 * 2), armL: [-190, -270 + Math.sin(t * 13.4) * 110], armR: [190, -270 - Math.sin(t * 13.4) * 110], tieA: t * 720, tail: Math.sin(t * 20), sq: 1 + 0.09 * Math.sin(t * 26.8) };
  const bg = fast && t < DROP ? "#0E9E76" : C.green;
  return <AbsoluteFill>
    <Svg x={sx} y={sy} z={1.02 + 0.06 * hit(t, f, 6) + 0.06 * hit(t, q, 6)} r={wob(t, DROP, 3, 5) * 2}>
      <rect x="-200" y="-200" width="1480" height="2300" fill={bg} /><Dots c="#0D9A70" t={t} />
      {fast && !look && t < DROP && Array.from({ length: 16 }, (_, i) => { const x = 1500 - ((t * 3600 * (0.7 + rnd(i) * 0.6) + i * 340) % 2300); return <rect key={i} x={x} y={520 + i * 46} width={260 + rnd(i) * 320} height={10 + rnd(i + 2) * 10} rx="8" fill="#fff" opacity=".7" />; })}
      <Floor y={G - 20} c="#0B6B52" />
      <Shadow x={540} y={G + 4} k={t > DROP ? 2.2 : 1.35 + (t > dr ? 0.6 : 0)} />
      {t > DROP && [-1, 1].map((s) => [0, 1, 2, 3].map((i) => { const e = clamp((t - DROP) / 0.6); return <circle key={s + "" + i} cx={540 + s * (300 + outExpo(e) * (110 + i * 70))} cy={G - 10 - outC(e) * i * 60} r={(66 - i * 10) * (1 - e)} fill="#fff" stroke={C.ink} strokeWidth="9" />; }))}
      <Cat x={540} y={G} k={1.24} {...pose} />
      {t > dr && <g transform={`translate(540 ${G - 135 + wY}) rotate(${t > DROP ? wob(t, DROP, 2, 5) * 5 - 3 : -3})`}>
        <S d={rrect(-370, -300, 740, 290, 40)} fill={C.red} o={14} /><path d="M-370 -60h740v10a40 40 0 0 1 -40 40h-660a40 40 0 0 1 -40 -40Z" fill="#B3103A" />
        <text y="-98" textAnchor="middle" fontFamily={DELA} fontSize="190" fill="#fff" stroke={C.ink} strokeWidth="22" paintOrder="stroke" strokeLinejoin="round">УДАР</text></g>}
    </Svg>
    {!cur && <Big s="НЕ БЕРИ" t={t} at={word("iter1", 2)} y={255} size={150} out={f - 0.12} />}
    {!cur && <Big s="ПЕРВЫЙ ВАРИАНТ" t={t} at={word("iter1", 0) + 0.05} y={420} size={86} color={C.yellow} out={f - 0.12} stag={0.02} />}
    {cur && <div style={{ position: "absolute", left: 60, top: 270, background: "#fff", border: `11px solid ${C.ink}`, borderRadius: "50px 50px 50px 12px", padding: "24px 40px 30px", fontFamily: GOLOS, fontWeight: 900, fontSize: 76, color: C.ink, boxShadow: `0 14px 0 ${C.ink}`, whiteSpace: "nowrap", transformOrigin: "0 100%", transform: `scale(${pop(t, cur[1] - 0.05, 0.28, 2)})` }}>{typed({ s: cur[0], at: cur[1] - 0.05, c: "", cps: 40 }, t)}&nbsp;</div>}
    <Sticker key={ver} s={`v${ver}`} t={t} at={[V.iter1.at, f, q, V.iter4.at][ver - 1]} x={906} y={ver === 1 ? 640 : 520} c={[C.white, C.pink, C.sky, C.yellow][ver - 1]} rot={8} size={82} />
  </AbsoluteFill>;
};

const IDEAS: [string, number, number, string, number][] = [["пельмень-ниндзя", 380, 590, "#fff", -5], ["бабушка на скейте", 690, 698, C.pink, 4], ["грустный кактус", 365, 806, C.yellow, 5]];
export const Cta: React.FC<{ t: number }> = ({ t }) => {
  const who = word("cta", 5), alarm = 54.2, go = 54.72, G = 1370, x = t < go ? 540 : 540 - 70 * pr(t, go, 0.16) + 1200 * inC(clamp((t - go - 0.14) / 0.42));
  const gr = pr(t, 55.12, 0.32, inOut), fall = clamp((t - 55.25) / 0.38), by = lerp(-300, 1190, fall * fall), landT = 55.63, zz = 1 + 0.02 * Math.sin(t * 1.7);
  return <AbsoluteFill>
    <Svg z={zz}>
      <rect x="-100" y="-100" width="1300" height="2200" fill={C.blue} /><Dots c="#234AD8" t={t} /><Floor y={G - 24} c="#1B2FA8" />
      {t < 55.4 && <><Shadow x={x} y={G} k={1.1} />
        <Cat x={x} y={G} k={0.9} {...(t > go + 0.14 ? { ...runPose(t * 1.7), lean: 18, mouth: "teeth" as const } : t > alarm ? { mouth: "teeth" as const, pupil: 0.4, eye: 1.12, look: [0.9, -0.2] as [number, number], armL: [-150, -330] as [number, number], armR: [150, -330] as [number, number], headR: Math.sin(t * 50) * 3, lean: t > go ? -14 : 0, tieA: Math.sin(t * 40) * 20 }
          : { mouth: "open" as const, open: 0.75 + 0.25 * Math.sin(t * 18), look: [0, t > who ? -0.7 : 0] as [number, number], armR: [165, -340 + Math.sin(t * 16) * 34] as [number, number], tail: Math.sin(t * 6), headR: Math.sin(t * 4) * 4 })} blink={blinkAt(t, 52.4, 53.4)} sq={1 - wob(t, SC.cta, 3, 6) * 0.2} /></>}
      {t < 55.2 && <Clock t={t} at={alarm} x={905} y={1010} k={0.9} />}
      {t < 53.1 && t > V.cta.at && <g transform={`translate(540 640) scale(${pop(t, V.cta.at + 0.05, 0.35, 3) * (1 - pr(t, who - 0.25, 0.18))}) rotate(${wob(t, V.cta.at + 0.2, 3, 4) * 14})`}><S d="M-92 -130H92Q104 -130 104 -116V140L0 58L-104 140V-116Q-104 -130 -92 -130Z" fill={C.yellow} o={14} /><g transform={`scale(${pop(t, word("cta", 1), 0.3, 3)})`}><path d="M-46 -34L-12 2L50 -72" stroke={C.ink} strokeWidth="24" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g></g>}
    </Svg>
    <Big s="СОХРАНИ" t={t} at={V.cta.at} out={who - 0.2} y={280} size={140} color={C.yellow} />
    <Big s="КТО ТВОЙ" t={t} at={who} out={55.0} y={225} size={118} /><Big s="ГЕРОЙ?" t={t} at={word("cta", 7)} out={55.0} y={350} size={150} color={C.yellow} />
    {IDEAS.map(([s, ix, iy, c, r], i) => <Sticker key={s} s={s} t={t} at={who + 0.42 + i * 0.3} out={55 + i * 0.03} x={ix} y={iy + Math.sin(t * 3 + i) * 7} c={c} rot={r} size={52} />)}
    {gr > 0 && <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${(1 - gr) * 100}%)` }}><Svg><rect width="1080" height="1920" fill="#CFCFD6" /><rect y="1190" width="1080" height="730" fill="#BDBDC6" /><Shadow x={540} y={1196} o={0.16 * fall} />
      <Cat x={540} y={by} k={1.25} parts={BALL} mouth="flat" sq={t < landT ? 1.1 : 1 - wob(t, landT, 2.6, 7) * 0.4} /></Svg>
      <div style={{ position: "absolute", left: 70, top: 300, width: 940, minHeight: 330, background: "#fff", border: `11px solid ${C.ink}`, borderRadius: "56px 56px 56px 12px", boxSizing: "border-box", boxShadow: `0 16px 0 ${C.ink}`, transform: `scale(${pop(t, 55.7, 0.35, 1.6)})`, transformOrigin: "0 100%", padding: "38px 46px", fontFamily: GOLOS, fontWeight: 900, fontSize: 116, lineHeight: 1.08, color: C.ink }}>{"сделай крутое видео".slice(0, Math.max(0, Math.floor(((t - SC.end + 0.85) / 2.2) * 19)))}<span style={{ display: "inline-block", width: 12, height: 104, background: C.orange, verticalAlign: "-14px" }} /></div></AbsoluteFill>}
  </AbsoluteFill>;
};
export { styleSegs, Clock, Confetti };

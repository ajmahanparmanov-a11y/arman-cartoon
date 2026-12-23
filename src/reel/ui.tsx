import React from "react";
import { C, clamp, hit, pop, SC, TL, V, wob } from "./lib";

export const DELA = "'Dela Gothic One'", GOLOS = "'Golos Text Variable'", PIX = "'Pixelify Sans'";
const ext = (n: number, c = C.ink) => Array.from({ length: n }, (_, i) => `${((i + 1) * 0.55).toFixed(1)}px ${i + 1}px 0 ${c}`).join(",");

/** Крупное слово: буквы вылетают по одной и живут от ударов */
export const Big: React.FC<{ s: string; t: number; at: number; y: number; size: number; color?: string; out?: number; beat?: number; stroke?: number; rot?: number; font?: string; x?: number; stag?: number; bounce?: boolean }> =
  ({ s, t, at, y, size, color = "#fff", out = 1e9, stroke = 16, rot = 0, font = DELA, x = 0, stag = 0.035, bounce = true }) => {
    if (t < at || t > out + 0.3) return null;
    return <div style={{ position: "absolute", left: x, width: 1080, top: y, textAlign: "center", fontFamily: font, fontSize: size, lineHeight: 1, whiteSpace: "pre", transform: `rotate(${rot}deg)` }}>
      {[...s].map((ch, i) => {
        const a = at + i * stag, p = pop(t, a, 0.32, 3), o = clamp((t - out - i * 0.012) / 0.16);
        const live = bounce ? Math.sin(t * Math.PI * 2 * (TL.bpm / 120) - i * 0.7) * 5 : 0;
        return <span key={i} style={{ display: "inline-block", minWidth: ch === " " ? "0.42em" : undefined, color, WebkitTextStroke: `${stroke}px ${C.ink}`, paintOrder: "stroke fill", textShadow: ext(Math.round(size * 0.07)),
          transform: `translateY(${(1 - Math.min(1, p)) * 130 + live - o * 260}px) scale(${p * (1 - o)}) rotate(${(1 - p) * (i % 2 ? 28 : -28) + wob(t, a + 0.2, 3, 7) * 9}deg)` }}>{ch}</span>;
      })}
    </div>;
  };

export const Num: React.FC<{ n: string; t: number; at: number; out: number; x: number; y: number; c: string }> = ({ n, t, at, out, x, y, c }) => {
  const s = pop(t, at, 0.4, 3) * (1 - clamp((t - out) / 0.15));
  if (s <= 0) return null;
  return <svg width="190" height="190" viewBox="-95 -95 190 190" style={{ position: "absolute", left: x - 95, top: y - 95, overflow: "visible", transform: `scale(${s})` }}>
    <path transform={`rotate(${t * 30})`} d={Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 66 : 84; return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join("") + "Z"} fill={c} stroke={C.ink} strokeWidth="11" strokeLinejoin="round" />
    <text y="30" textAnchor="middle" fontFamily={DELA} fontSize="84" fill={C.ink}>{n}</text>
  </svg>;
};

/** Субтитры: группы по 2–4 слова, активное слово подсвечено */
type Voice = Record<string, { at: number; dur: number; words: (string | number)[][] }>;
const makeChunks = (VV: Voice) => Object.values(VV).flatMap((v) => {
  const w = v.words as [string, number][], out: { a: number; b: number; w: { s: string; t: number }[] }[] = [];
  let cur: { s: string; t: number }[] = [];
  w.forEach(([s, t], i) => {
    const len = cur.reduce((q, z) => q + z.s.length + 1, 0);
    if (cur.length && (len + s.length > 19 || /[.!?:]$/.test(cur[cur.length - 1].s))) { const keep = cur.length > 1 && /^[а-яё0-9—]{1,2}$/i.test(cur[cur.length - 1].s) ? [cur.pop()!] : []; out.push({ a: cur[0].t, b: 0, w: cur }); cur = keep; }
    cur.push({ s, t: v.at + t });
    if (i === w.length - 1) out.push({ a: cur[0].t, b: v.at + v.dur + 0.18, w: cur });
  });
  out.forEach((c, i) => { if (!c.b) c.b = out[i + 1].a; });
  return out;
});
export const makeCaptions = (VV: Voice): React.FC<{ t: number }> => { const chunks = makeChunks(VV); return function Caps({ t }) {
  const c = chunks.filter((q) => t >= q.a && t < q.b).pop();
  if (!c) return null;
  const s = 0.86 + 0.14 * pop(t, c.a, 0.18, 2.4);
  return <div style={{ position: "absolute", left: 60, width: 960, top: 1462, textAlign: "center", fontFamily: GOLOS, fontWeight: 900, fontSize: 68, lineHeight: 1.1, transform: `scale(${s})`, whiteSpace: "nowrap" }}>
    {c.w.map((w, i) => { const on = t >= w.t && (i === c.w.length - 1 || t < c.w[i + 1].t);
      return <span key={i} style={{ color: on ? C.yellow : "#fff", WebkitTextStroke: `16px ${C.ink}`, paintOrder: "stroke fill", display: "inline-block", marginRight: i < c.w.length - 1 ? 24 : 0, transform: on ? "scale(1.06)" : undefined }}>{w.s.replace(/[«»]/g, "")}</span>; })}
  </div>;
}; };
export const Captions = makeCaptions(V);

export type Seg = { s: string; at: number; c: string; cps?: number };
export const typed = (g: Seg, t: number) => g.s.slice(0, Math.max(0, Math.floor((t - g.at) * (g.cps ?? 34))));
/** Окно промта: печатается в такт голосу, строки уезжают вверх */
export const Prompt: React.FC<{ t: number; segs: Seg[]; at?: number; out?: number; shake?: number }> = ({ t, segs, at = 0, out = 1e9, shake = 0 }) => {
  const p = pop(t, at, 0.45, 1.6) * (1 - clamp((t - out) / 0.2));
  if (p <= 0) return null;
  const last = [...segs].reverse().find((g) => t >= g.at), typing = last && t < last.at + last.s.length / (last.cps ?? 34);
  return <div style={{ position: "absolute", left: 60, top: 1140, width: 960, height: 272, transform: `translate(${Math.sin(t * 90) * shake}px, ${(1 - p) * 900 + Math.cos(t * 77) * shake}px) rotate(${shake * 0.12}deg)`, background: "#fff", border: `11px solid ${C.ink}`, borderRadius: 44, boxShadow: `0 16px 0 ${C.ink}`, boxSizing: "border-box", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 34, right: 130, bottom: 24, top: 22, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div style={{ fontFamily: GOLOS, fontWeight: 700, fontSize: 48, lineHeight: 1.28, color: C.ink }}>
        {segs.filter((g) => t >= g.at).map((g, i, a) => { const live = i === a.length - 1; return <span key={i} style={{ background: live ? g.c : undefined, opacity: live ? 1 : 0.42, borderRadius: 12, padding: live ? "0 8px" : 0, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{typed(g, t)} </span>; })}
        <span style={{ display: "inline-block", width: 6, height: 46, background: C.ink, verticalAlign: "-8px", opacity: typing || Math.sin(t * 9) > 0 ? 1 : 0 }} />
      </div>
    </div>
    <div style={{ position: "absolute", right: 24, bottom: 24, width: 84, height: 84, borderRadius: 26, background: C.orange, border: `8px solid ${C.ink}`, boxSizing: "border-box", transform: `scale(${1 + (typing ? 0.05 * Math.sin(t * 40) : 0)})` }}>
      <svg viewBox="0 0 68 68" width="68" height="68"><path d="M34 54V16M18 31L34 15L50 31" stroke={C.ink} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  </div>;
};
export const Sticker: React.FC<{ s: string; t: number; at: number; out?: number; x: number; y: number; c: string; size?: number; rot?: number; tc?: string }> = ({ s, t, at, out = 1e9, x, y, c, size = 58, rot = 0, tc = C.ink }) => {
  const p = pop(t, at, 0.3, 3) * (1 - clamp((t - out) / 0.14));
  if (p <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${rot + wob(t, at + 0.15, 3, 6) * 8}deg)`, background: c, border: `9px solid ${C.ink}`, borderRadius: 26, padding: "10px 26px 14px", fontFamily: DELA, fontSize: size, lineHeight: 1.1, color: tc, whiteSpace: "nowrap", boxShadow: `7px 9px 0 ${C.ink}` }}>{s}</div>;
};
export const shakeAt = (t: number, at: number, amp = 26, k = 7): [number, number] => { const h = hit(t, at, k) * amp; return [Math.sin(t * 95) * h, Math.cos(t * 83) * h]; };
export { SC };

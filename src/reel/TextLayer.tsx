import React from "react";
import { INK } from "./Characters";
import { N_RULES, RULES, clamp, easeIn, easeOutBack, inv, lerp, sceneAt, sceneDur, sceneStart, spring, wobble } from "./math";

const stroke = (w: number): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${INK}`,
  paintOrder: "stroke fill",
});

const Word: React.FC<{ text: string; p: number; style: React.CSSProperties; rot?: number }> = ({ text, p, style, rot = -10 }) => (
  <span
    style={{
      display: "inline-block",
      transform: `scale(${Math.max(0, p)}) rotate(${rot * (1 - clamp(p))}deg)`,
      opacity: clamp(p * 4),
      transformOrigin: "50% 80%",
      ...style,
    }}
  >
    {text}
  </span>
);

const Sticker: React.FC<{ text: string; p: number; color?: string; rot?: number; size?: number }> = ({ text, p, color = "#ffe14d", rot = -2.5, size = 46 }) => (
  <div
    style={{
      display: "inline-block",
      transform: `translateY(${(1 - clamp(p)) * 40}px) scale(${lerp(0.6, 1, p)}) rotate(${rot}deg)`,
      opacity: clamp(p * 3),
      background: color,
      border: `6px solid ${INK}`,
      borderRadius: 18,
      boxShadow: `8px 8px 0 ${INK}`,
      padding: "14px 30px 16px",
      fontFamily: "Rubik",
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.15,
      color: INK,
      maxWidth: 930,
      textAlign: "center",
    }}
  >
    {text}
  </div>
);

/** Exit: text is thrown left with the whip pan. */
const exitStyle = (L: number, d: number): React.CSSProperties => {
  const e = easeIn(inv(d - 0.42, d - 0.02, L));
  return { transform: `translateX(${-e * 1300}px) skewX(${e * 18}deg)`, filter: e > 0.01 ? `blur(${e * 14}px)` : undefined, opacity: 1 - inv(0.85, 1, e) };
};

const RuleCard: React.FC<{ i: number; L: number }> = ({ i, L }) => {
  const r = RULES[i - 1];
  const d = sceneDur(i);
  const longest = Math.max(...r.lines.map((l) => l.length));
  const size = Math.min(158, 930 / (longest * 0.74));
  const badge = spring(L, 0.04, 2.2, 0.3);
  const numP = spring(L, 0.08, 2.0, 0.28);
  let w = 0;
  const lines = r.lines.map((line, li) => (
    <div key={li} style={{ whiteSpace: "nowrap", lineHeight: 1.02 }}>
      {line.split(" ").map((word, k) => {
        const p = spring(L, 0.22 + 0.1 * w++, 2.3, 0.36);
        return (
          <React.Fragment key={k}>
            <Word
              text={word}
              p={p}
              rot={w % 2 ? -12 : 10}
              style={{
                fontFamily: "Rubik",
                fontWeight: 900,
                fontSize: size,
                color: "#ffffff",
                ...stroke(size * 0.13),
                textShadow: `0 ${size * 0.07}px 0 ${r.accent}, 0 ${size * 0.11}px 0 ${INK}`,
                letterSpacing: -1,
                marginLeft: k > 0 ? size * 0.26 : 0,
              }}
            />
          </React.Fragment>
        );
      })}
    </div>
  ));
  const sub = spring(L, 0.85, 2.0, 0.38);
  const shake = 6 * wobble(L, 0.08, 6, 5);
  return (
    <div style={{ position: "absolute", left: 0, top: 205, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", ...exitStyle(L, d) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, transform: `rotate(${-4 + shake * 0.4}deg)` }}>
        <div
          style={{
            transform: `scale(${badge}) translateX(${(1 - clamp(badge)) * -80}px)`,
            background: INK,
            color: "#fff",
            fontFamily: "Rubik",
            fontWeight: 900,
            fontSize: 44,
            letterSpacing: 4,
            padding: "10px 22px 12px",
            borderRadius: 14,
          }}
        >
          ПРАВИЛО
        </div>
        <div
          style={{
            transform: `scale(${lerp(2.6, 1, clamp(numP)) * (numP > 1 ? numP : 1)}) rotate(${(1 - clamp(numP)) * 30}deg)`,
            opacity: clamp(numP * 3),
            fontFamily: "Rubik",
            fontWeight: 900,
            fontSize: 170,
            lineHeight: 0.9,
            color: r.accent,
            ...stroke(16),
            textShadow: `0 10px 0 ${INK}`,
          }}
        >
          {i}
        </div>
      </div>
      <div style={{ marginTop: 14, textAlign: "center" }}>{lines}</div>
      <div style={{ marginTop: 30 }}>
        <Sticker text={r.sub} p={sub} size={r.sub.length > 30 ? 40 : 46} />
      </div>
    </div>
  );
};

const Drip: React.FC<{ x: number; t0: number; L: number; color: string }> = ({ x, t0, L, color }) => {
  const p = clamp((L - t0) / 2.4);
  if (p <= 0) return null;
  const len = 20 + easeOutBack(clamp(p * 1.4), 0.6) * 70;
  return (
    <div style={{ position: "absolute", left: x, top: 0 }}>
      <div style={{ width: 22, height: len, background: color, borderRadius: 11, border: `5px solid ${INK}`, borderTop: "none" }} />
    </div>
  );
};

const IntroTitle: React.FC<{ L: number }> = ({ L }) => {
  const d = sceneDur(0);
  const z = "ЗОМБИ".split("");
  const a = "АПОКАЛИПСИС".split("");
  const tape = spring(L, 5.0, 2.4, 0.35);
  const slime = "#8cff3f";
  return (
    <div style={{ position: "absolute", left: 0, top: 300, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", ...exitStyle(L, d) }}>
      <div style={{ position: "relative", display: "flex" }}>
        {z.map((ch, k) => {
          const p = spring(L, 1.0 + k * 0.09, 2.2, 0.32);
          const y = (1 - clamp(p)) * -500;
          return (
            <span
              key={k}
              style={{
                display: "inline-block",
                fontFamily: "Rubik Wet Paint",
                fontSize: 250,
                lineHeight: 1,
                color: slime,
                ...stroke(14),
                textShadow: `0 12px 0 ${INK}, 0 0 60px rgba(140,255,63,0.45)`,
                transform: `translateY(${y}px) rotate(${(k % 2 ? 1 : -1) * (6 + 4 * (1 - clamp(p)))}deg)`,
                opacity: clamp(p * 5),
              }}
            >
              {ch}
            </span>
          );
        })}
        <div style={{ position: "absolute", left: 0, top: 215, width: "100%", height: 1 }}>
          <Drip x={95} t0={1.6} L={L} color={slime} />
          <Drip x={300} t0={2.0} L={L} color={slime} />
          <Drip x={540} t0={1.8} L={L} color={slime} />
          <Drip x={690} t0={2.3} L={L} color={slime} />
        </div>
      </div>
      <div style={{ display: "flex", marginTop: 6 }}>
        {a.map((ch, k) => {
          const p = spring(L, 2.5 + k * 0.035, 2.6, 0.35);
          return (
            <span
              key={k}
              style={{
                display: "inline-block",
                fontFamily: "Rubik",
                fontWeight: 900,
                fontSize: 118,
                lineHeight: 1,
                color: "#ffffff",
                ...stroke(14),
                textShadow: `0 9px 0 #c21f2a, 0 14px 0 ${INK}`,
                transform: `scale(${Math.max(0, p)})`,
                opacity: clamp(p * 4),
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div style={{ marginTop: 44 }}>
        <div
          style={{
            transform: `scale(${lerp(2.2, 1, clamp(tape)) * (tape > 1 ? tape : 1)}) rotate(${-4 + (1 - clamp(tape)) * -10}deg)`,
            opacity: clamp(tape * 4),
            background: "#ffd23f",
            border: `7px solid ${INK}`,
            boxShadow: `10px 10px 0 ${INK}`,
            borderRadius: 12,
            padding: "12px 34px 16px",
            fontFamily: "Rubik",
            fontWeight: 900,
            fontSize: 62,
            color: INK,
            letterSpacing: 1,
            backgroundImage: "repeating-linear-gradient(-45deg, rgba(0,0,0,0.08) 0 22px, transparent 22px 44px)",
          }}
        >
          10 ПРАВИЛ ВЫЖИВАНИЯ
        </div>
      </div>
    </div>
  );
};

const OutroText: React.FC<{ L: number }> = ({ L }) => {
  const words = ["ТЫ", "ВЫЖИЛ!"];
  const s1 = spring(L, 2.0, 2.2, 0.38);
  const s2 = spring(L, 3.0, 2.2, 0.38);
  const arrow = spring(L, 3.4, 2.2, 0.4);
  return (
    <div style={{ position: "absolute", left: 0, top: 230, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 26 }}>
        {words.map((w, k) => {
          const p = spring(L, 0.55 + k * 0.18, 2.2, 0.32);
          return (
            <Word
              key={k}
              text={w}
              p={p}
              rot={k ? 12 : -12}
              style={{
                fontFamily: "Rubik Wet Paint",
                fontSize: 150,
                lineHeight: 1,
                color: "#ffd23f",
                ...stroke(13),
                textShadow: `0 12px 0 #ff5a2a, 0 18px 0 ${INK}`,
              }}
            />
          );
        })}
      </div>
      <div style={{ marginTop: 60 }}>
        <Sticker text="Сохрани, чтобы не забыть!" p={s1} size={50} rot={-2} />
      </div>
      <div style={{ marginTop: 34 }}>
        <Sticker text="Какое правило главное? Пиши в комменты" p={s2} size={42} rot={1.8} color="#ffffff" />
      </div>
      <svg width={120} height={130} style={{ marginTop: 20, transform: `scale(${arrow}) translateY(${Math.sin(L * 7) * 10}px)` }} viewBox="0 0 120 130">
        <path d="M40 6 L80 6 L80 70 L110 70 L60 124 L10 70 L40 70 Z" fill="#ff4d4d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export const TextLayer: React.FC<{ t: number }> = ({ t }) => {
  const i = sceneAt(t);
  const L = t - sceneStart(i);
  if (i === 0) return <IntroTitle L={L} />;
  if (i <= N_RULES) return <RuleCard i={i} L={L} />;
  return <OutroText L={L} />;
};

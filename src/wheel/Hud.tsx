import React from "react";
import { INK } from "../reel/Characters";
import { clamp, easeOut, easeOutBack, inv, lerp, spring } from "../reel/math";
import { BLOCKS, N_BLOCKS, RES_KEYS, Res, clockAt, deltaAt, partAt, resourcesAt } from "./time";

const FONT = "Rubik";
const stroke = (w: number, c = INK): React.CSSProperties => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" });

/* ------------------------------------------------------------------ icons */
const Icon: React.FC<{ k: keyof Res }> = ({ k }) => (
  <svg width={46} height={46} viewBox="-25 -25 50 50">
    {k === "health" && <path d="M0 18 L-18 0 A10 10 0 0 1 0 -12 A10 10 0 0 1 18 0 Z" fill="#ff4a5a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
    {k === "breath" && (
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <path d="M-4 -18 v14 Q -6 4 -14 8 Q -22 10 -20 -2 Q -18 -14 -6 -10" fill="#7fd6e8" />
        <path d="M4 -18 v14 Q 6 4 14 8 Q 22 10 20 -2 Q 18 -14 6 -10" fill="#7fd6e8" />
      </g>
    )}
    {k === "water" && <path d="M0 -20 Q 16 2 14 8 A14 14 0 0 1 -14 8 Q -16 2 0 -20 Z" fill="#4aa8ff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
    {k === "shelter" && <path d="M-18 2 L0 -16 L18 2 V18 H-18 Z" fill="#ffa84a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
  </svg>
);
const COL: Record<keyof Res, string> = { health: "#ff4a5a", breath: "#5ad0e6", water: "#4aa8ff", shelter: "#ffa84a" };
const LABEL: Record<keyof Res, string> = { health: "ЗДОРОВЬЕ", breath: "ДЫХАНИЕ", water: "ВОДА", shelter: "УКРЫТИЕ" };

export const HudBars: React.FC<{ t: number }> = ({ t }) => {
  const a = inv(9.2, 9.8, t) * (1 - inv(79.4, 79.8, t));
  if (a <= 0) return null;
  const r = resourcesAt(t);
  const fill = inv(9.3, 10.2, t);
  return (
    <div style={{ position: "absolute", top: 30, left: 24, right: 24, display: "flex", gap: 12, opacity: a, transform: `translateY(${(1 - easeOut(a)) * -60}px)` }}>
      {RES_KEYS.map((k, i) => {
        const v = r[k] * clamp(fill * 1.4 - i * 0.12);
        const d = deltaAt(t, k);
        return (
          <div key={k} style={{ flex: 1, background: "rgba(22,20,32,0.82)", border: `4px solid ${INK}`, borderRadius: 22, padding: "8px 10px 10px", position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Icon k={k} />
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff" }}>{Math.round(v)}</div>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 17, color: "#cfcbe0", letterSpacing: 1, marginTop: 2 }}>{LABEL[k]}</div>
            <div style={{ height: 14, borderRadius: 7, background: "#3a3650", marginTop: 6, overflow: "hidden" }}>
              <div style={{ width: `${v}%`, height: "100%", background: COL[k], borderRadius: 7 }} />
            </div>
            {d && (
              <div
                style={{
                  position: "absolute",
                  right: 10,
                  top: 26 - 30 * easeOut(d.a),
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 42,
                  color: d.v > 0 ? "#5df08a" : "#ff5a5a",
                  opacity: d.a,
                  ...stroke(10),
                }}
              >
                {d.v > 0 ? `+${d.v}` : `${d.v}`}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const Clock: React.FC<{ t: number }> = ({ t }) => {
  const a = inv(9.6, 10.1, t) * (1 - inv(79.4, 79.8, t));
  if (a <= 0) return null;
  const [h, m, d] = clockAt(t);
  const day = `${d} НОЯБРЯ`;
  const ang = ((h % 12) * 60 + m) * 0.5;
  return (
    <div style={{ position: "absolute", top: 196, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff4d6", border: `4px solid ${INK}`, borderRadius: 40, padding: "4px 22px 4px 8px" }}>
        <svg width={48} height={48} viewBox="-25 -25 50 50">
          <circle r={21} fill="#fff" stroke={INK} strokeWidth={4} />
          <path d={`M0 0 L${Math.sin((ang * Math.PI) / 180) * 11} ${-Math.cos((ang * Math.PI) / 180) * 11}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d={`M0 0 L${Math.sin((m * 6 * Math.PI) / 180) * 16} ${-Math.cos((m * 6 * Math.PI) / 180) * 16}`} stroke="#e0352f" strokeWidth={3} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK }}>
          {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: "#7a6a5a" }}>{day}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ texts */
const Headline: React.FC<{ text: string; size: number; color?: string; top: number; a: number; shadow?: string; font?: string }> = ({
  text,
  size,
  color = "#ffffff",
  top,
  a,
  shadow = "#e0352f",
  font = FONT,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 40,
      right: 40,
      textAlign: "center",
      fontFamily: font,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.05,
      color,
      ...stroke(size * 0.16),
      textShadow: `0 ${size * 0.08}px 0 ${shadow}`,
      opacity: clamp(a * 3),
      transform: `scale(${lerp(0.6, 1, easeOutBack(clamp(a)))})`,
    }}
  >
    {text}
  </div>
);

const Sticker: React.FC<{ text: string; top: number; a: number; size?: number; rot?: number; bg?: string; color?: string; badge?: string }> = ({
  text,
  top,
  a,
  size = 42,
  rot = -2,
  bg = "#ffd23f",
  color = INK,
  badge,
}) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: clamp(a * 3) }}>
    <div
      style={{
        maxWidth: 940,
        background: bg,
        border: `5px solid ${INK}`,
        borderRadius: 22,
        padding: "16px 26px",
        boxShadow: `0 10px 0 ${INK}`,
        transform: `rotate(${rot}deg) scale(${lerp(0.4, 1, easeOutBack(clamp(a)))})`,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.2,
        color,
        textAlign: "center",
        position: "relative",
      }}
    >
      {badge && (
        <div style={{ position: "absolute", top: -30, left: 24, background: "#e0352f", color: "#fff", border: `4px solid ${INK}`, borderRadius: 14, padding: "2px 14px", fontWeight: 900, fontSize: 30 }}>
          {badge}
        </div>
      )}
      {text}
    </div>
  </div>
);

const life = (L: number, a: number, b: number, fin = 0.35, fout = 0.3) => inv(a, a + fin, L) * (1 - inv(b - fout, b, L));

const Check: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width={70} height={70} viewBox="-35 -35 70 70">
    <circle r={30} fill={ok ? "#2fae5a" : "#c8352c"} stroke={INK} strokeWidth={5} />
    {ok ? (
      <path d="M-14 0 L-4 12 L16 -12" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    )}
  </svg>
);

const Choice: React.FC<{ k: number; L: number }> = ({ k, L }) => {
  const b = BLOCKS[k - 1];
  const reveal = inv(11.0, 11.25, L);
  const out = easeOut(inv(12.2, 12.7, L));
  return (
    <>
      <Headline text={b.question} size={86} top={300} a={life(L, 7.0, 12.6)} color="#ffd23f" shadow="#e0352f" />
      {b.options.map((o, i) => {
        const a = easeOutBack(inv(7.2 + i * 0.3, 7.6 + i * 0.3, L));
        const dx = (i % 2 ? 1 : -1) * 1200 * out;
        const bg = reveal > 0 ? (o.ok ? "#3cc46a" : "#e05a4a") : "#fff8e6";
        const pulse = reveal > 0 && o.ok ? 1 + 0.05 * Math.sin(L * 14) * (1 - out) : 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 520 + i * 200,
              left: 70,
              width: 940,
              height: 170,
              display: "flex",
              alignItems: "center",
              gap: 22,
              background: bg,
              border: `6px solid ${INK}`,
              borderRadius: 30,
              boxShadow: `0 12px 0 ${INK}`,
              padding: "0 26px",
              boxSizing: "border-box",
              transform: `translateX(${(1 - a) * (i % 2 ? 1100 : -1100) + dx}px) scale(${pulse})`,
              opacity: reveal > 0 && !o.ok ? 1 - 0.15 * reveal : 1,
            }}
          >
            <div
              style={{
                width: 96,
                height: 96,
                flex: "none",
                borderRadius: 48,
                background: "#2a2a35",
                border: `5px solid ${INK}`,
                color: "#ffd23f",
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 58,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {i + 1}
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: o.text.length > 26 ? 44 : 52, lineHeight: 1.05, color: reveal > 0 ? "#fff" : INK, ...(reveal > 0 ? stroke(8) : {}), flex: 1 }}>
              {o.text}
            </div>
            {reveal > 0 && (
              <div style={{ position: "relative", transform: `scale(${easeOutBack(reveal, 3)})` }}>
                <Check ok={o.ok} />
              </div>
            )}
            {reveal > 0 && !o.ok && (
              <div
                style={{
                  position: "absolute",
                  right: 110,
                  top: -26,
                  background: INK,
                  color: "#ff8a7a",
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 34,
                  padding: "4px 16px",
                  borderRadius: 12,
                  transform: `rotate(4deg) scale(${easeOutBack(inv(11.15, 11.45, L), 3)})`,
                }}
              >
                {o.verdict}
              </div>
            )}
          </div>
        );
      })}
      {/* countdown */}
      {L > 8.3 && L < 11.0 && (
        <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          {[3, 2, 1].map((n, i) => {
            const t0 = 8.4 + i * 0.8;
            if (L < t0 || L > t0 + 0.8) return null;
            const p = spring(L, t0, 3, 0.4);
            return (
              <div
                key={n}
                style={{
                  width: 210,
                  height: 210,
                  borderRadius: 105,
                  background: "#e0352f",
                  border: `8px solid ${INK}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 140,
                  color: "#fff",
                  ...stroke(14),
                  transform: `scale(${0.4 + 0.6 * p})`,
                  boxShadow: `0 12px 0 ${INK}`,
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
      )}
      {L > 8.3 && L < 11.0 && (
        <div style={{ position: "absolute", top: 1390, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff", ...stroke(9) }}>
          Выбирай — пиши номер в комменты
        </div>
      )}
    </>
  );
};

const BlockCard: React.FC<{ k: number; L: number }> = ({ k, L }) => {
  const a = life(L, 0.0, 1.35, 0.3, 0.3);
  if (a <= 0) return null;
  const b = BLOCKS[k - 1];
  const p = easeOutBack(inv(0, 0.35, L));
  return (
    <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: clamp(a * 2) }}>
      <div
        style={{
          background: "#2a2a35",
          border: `7px solid ${INK}`,
          borderRadius: 34,
          padding: "26px 60px",
          textAlign: "center",
          transform: `scale(${lerp(0.3, 1, p)}) rotate(${lerp(-12, -2, p)}deg)`,
          boxShadow: `0 14px 0 ${INK}`,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: "#ffd23f", ...stroke(12), lineHeight: 1 }}>БЛОК {k}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff", marginTop: 10 }}>{b.hours}</div>
      </div>
    </div>
  );
};

const Block: React.FC<{ k: number; L: number }> = ({ k, L }) => {
  const b = BLOCKS[k - 1];
  return (
    <>
      {b.captions.map((c, i) => {
        const [a0, a1] = i === 0 ? [1.35, 4.15] : [4.2, 7.0];
        const a = life(L, a0, a1, 0.3, 0.25);
        if (a <= 0) return null;
        return <Headline key={i} text={c} size={72} top={330} a={a} shadow={k === 3 ? "#3a5aa8" : "#e0352f"} />;
      })}
      {L > 6.9 && L < 12.8 && <Choice k={k} L={L} />}
      {L > 12.7 && <Sticker text={b.fact} top={340} a={life(L, 12.8, 16.0, 0.4, 0.3)} badge="ФАКТ" size={44} rot={k % 2 ? -2 : 2} />}
      <BlockCard k={k} L={L} />
    </>
  );
};

/* ------------------------------------------------------------------ intro & finale */
const Intro: React.FC<{ L: number }> = ({ L }) => {
  const threats = ["ЗЕМЛЕТРЯСЕНИЕ", "ЦУНАМИ", "ПОЖАР"];
  const out = inv(7.6, 8.0, L);
  return (
    <div style={{ opacity: 1 - out }}>
      <Headline text="КОЛЕСО КАТАСТРОФ" size={104} top={50} a={inv(0.25, 0.6, L)} color="#ffd23f" />
      <Headline text="Выживешь 24 часа?" size={58} top={292} a={inv(0.7, 1.0, L)} shadow="#3a5aa8" />
      {L > 5.9 && (
        <div style={{ position: "absolute", top: 1590, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 112,
              color: "#fff",
              ...stroke(16),
              textShadow: "0 9px 0 #f2a33a",
              transform: `scale(${easeOutBack(inv(5.9, 6.2, L), 2.5)})`,
              lineHeight: 1,
            }}
          >
            ЛИССАБОН
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#ffd23f", ...stroke(8), marginTop: 12, opacity: inv(6.1, 6.3, L) }}>
            1 НОЯБРЯ 1755 · 09:40
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 20 }}>
            {threats.map((th, i) => {
              const p = inv(6.5 + i * 0.5, 6.7 + i * 0.5, L);
              return (
                <div
                  key={th}
                  style={{
                    background: "#e0352f",
                    border: `5px solid ${INK}`,
                    borderRadius: 16,
                    padding: "8px 16px",
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 32,
                    color: "#fff",
                    opacity: p > 0 ? 1 : 0,
                    transform: `scale(${lerp(2.2, 1, easeOut(p))}) rotate(${i % 2 ? 3 : -3}deg)`,
                  }}
                >
                  {th}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const Finale: React.FC<{ L: number }> = ({ L }) => {
  const memorial = life(L, 3.0, 5.7, 0.4, 0.3);
  return (
    <>
      <Sticker text="24 ЧАСА ПРОШЛО" top={330} a={life(L, 0.1, 3.0)} size={40} bg="#2a2a35" color="#ffd23f" rot={-3} />
      <Headline text="ТЫ ВЫЖИЛ!" size={150} top={430} a={life(L, 0.35, 3.0)} color="#ffd23f" font="Rubik Wet Paint" shadow="#e0352f" />
      <Sticker text="Спасли: высота · открытое место · чистая вода" top={790} a={life(L, 1.2, 3.0)} size={38} rot={2} />
      {memorial > 0 && (
        <>
          <div style={{ position: "absolute", inset: 0, background: "#0b0d18", opacity: 0.72 * memorial }} />
          <div style={{ position: "absolute", top: 620, left: 70, right: 70, textAlign: "center", opacity: memorial }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff", lineHeight: 1.15 }}>1 ноября 1755 года в Лиссабоне погибли десятки тысяч человек</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#ffd23f", marginTop: 34, lineHeight: 1.25 }}>
              После этой катастрофы землетрясения впервые стали изучать научно — так началась сейсмология
            </div>
          </div>
        </>
      )}
      {L > 5.6 && (
        <>
          <Headline text="КУДА ЗАКИНЕТ ДАЛЬШЕ?" size={80} top={150} a={inv(5.8, 6.2, L)} color="#ffd23f" />
          <Sticker text="Пиши в комменты, какую катастрофу крутить следующей" top={1640} a={inv(9.65, 9.95, L)} size={40} rot={-2} />
        </>
      )}
    </>
  );
};

export const TextLayer: React.FC<{ t: number }> = ({ t }) => {
  const { k, L } = partAt(t);
  return (
    <>
      {k === 0 && <Intro L={L} />}
      {k >= 1 && k <= N_BLOCKS && <Block k={k} L={L} />}
      {k > N_BLOCKS && <Finale L={L} />}
      <HudBars t={t} />
      <Clock t={t} />
    </>
  );
};


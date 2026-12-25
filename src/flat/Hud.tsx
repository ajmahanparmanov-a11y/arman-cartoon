import React from "react";
import { Figure, INK, Style } from "../reel/Characters";
import { clamp, easeOut, easeOutBack, inv, spring } from "../reel/math";
import { EV, LE, LINES, LS, RULES, RULE_AT, S, SPEAKERS, Spk } from "./time";

const FONT = "Rubik";
const stroke = (w: number, c = INK): React.CSSProperties => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" });
const win = (t: number, a: number, b: number, fi = 0.2, fo = 0.2) => clamp(inv(a, a + fi, t)) * (1 - clamp(inv(b - fo, b, t)));

const ROLE: Record<string, string> = {
  x1: "хозяин квартиры",
  v1: "сосед из 42-й",
  l1: "сестра Макса",
  m1: "сосед-пенсионер",
  b1: "кто-то за дверью",
};

/* -------------------------------------------------------------- subtitles */
const Subtitle: React.FC<{ t: number }> = ({ t }) => {
  const l = LINES.find((x) => t >= x.start - 0.05 && t < x.end + 0.25);
  if (!l) return null;
  if (l.id.startsWith("r")) return null; // the rule card says it
  const a = win(t, l.start - 0.05, l.end + 0.25, 0.12, 0.2);
  const pop = easeOutBack(clamp(inv(l.start - 0.05, l.start + 0.2, t)));
  const sp = SPEAKERS[l.spk as Spk];
  const narr = l.spk === "N";
  const role = ROLE[l.id];
  const top = t > EV.endCard ? 1500 : 1440;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, display: "flex", flexDirection: "column", alignItems: "center", opacity: a }}>
      {!narr && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, transform: `scale(${0.6 + 0.4 * pop})` }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 40,
              color: INK,
              background: sp.color,
              border: `5px solid ${INK}`,
              borderRadius: 18,
              padding: "2px 18px",
              transform: "rotate(-2deg)",
            }}
          >
            {sp.name}
          </div>
          {role && <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: "#fff", ...stroke(8) }}>{role}</div>}
        </div>
      )}
      <div
        style={{
          fontFamily: FONT,
          fontWeight: narr ? 700 : 900,
          fontSize: narr ? 56 : 58,
          lineHeight: 1.12,
          textAlign: "center",
          color: narr ? "#ffe27a" : "#ffffff",
          ...stroke(12),
          transform: `translateY(${(1 - pop) * 30}px)`,
        }}
      >
        {l.text}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ clock */
const ClockPill: React.FC<{ t: number; hhmm: string }> = ({ t, hhmm }) => {
  const a = clamp(inv(0.3, 0.8, t)) * (1 - inv(EV.endCard - 0.3, EV.endCard, t));
  if (a <= 0) return null;
  const red = t > EV.cityOff - 0.1 && t < EV.cityOff + 1.6 && Math.sin(t * 18) > 0;
  const fast = t > EV.timelapse && t < S.dawn;
  return (
    <div style={{ position: "absolute", top: 60, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: red ? "#e0352f" : "rgba(14,14,34,0.88)",
          border: `5px solid ${INK}`,
          borderRadius: 40,
          padding: "6px 26px 6px 14px",
          transform: `scale(${fast ? 1.25 : 1})`,
        }}
      >
        <svg width={46} height={46} viewBox="-25 -25 50 50">
          <path d="M6 -20 A20 20 0 1 0 20 6 A15 15 0 1 1 6 -20 Z" fill="#ffe27a" stroke={INK} strokeWidth={3} />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", letterSpacing: 2 }}>{hhmm}</div>
        {fast && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#ffe27a" }}>▶▶</div>}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------- rule cards */
const RuleCard: React.FC<{ t: number }> = ({ t }) => {
  for (let i = 0; i < RULES.length; i++) {
    const a0 = RULE_AT[i] - 0.15;
    const big = 3.4;
    const next = i + 1 < RULES.length ? RULE_AT[i + 1] - 0.6 : S.dawn;
    const end = i === 4 ? EV.buzz - 0.3 : Math.min(next, a0 + 9.5);
    if (t < a0 || t > end) continue;
    const r = RULES[i];
    const k = clamp(inv(a0 + big, a0 + big + 0.45, t)); // 0 = big card, 1 = corner chip
    const e = easeOut(k);
    const pop = easeOutBack(clamp(inv(a0, a0 + 0.32, t)), 2.2);
    const fade = 1 - clamp(inv(end - 0.25, end, t));
    const scale = (0.4 + 0.6 * pop) * (1 - 0.55 * e);
    const top = 300 * (1 - e) + 150 * e;
    const left = 540 * (1 - e) + 290 * e;
    const stampK = clamp(inv(a0 + 0.35, a0 + 0.55, t));
    return (
      <div
        style={{
          position: "absolute",
          top,
          left,
          transform: `translateX(-50%) scale(${scale}) rotate(${-2 + 2 * e}deg)`,
          transformOrigin: "50% 0",
          opacity: fade,
        }}
      >
        <div
          style={{
            width: 900,
            background: "#fff6dc",
            border: `8px solid ${INK}`,
            borderRadius: 34,
            boxShadow: `12px 12px 0 ${INK}`,
            padding: "20px 30px 26px",
            textAlign: "center",
            position: "relative",
          }}
        >
          <div style={{ display: "inline-block", fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", background: "#e0352f", border: `6px solid ${INK}`, borderRadius: 20, padding: "2px 26px", letterSpacing: 3 }}>
            ПРАВИЛО №{r.n}
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 82, color: INK, lineHeight: 1.02, marginTop: 12 }}>{r.title}</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: "#6a4a3a", marginTop: 8, opacity: 1 - e }}>{r.sub}</div>
          <div
            style={{
              position: "absolute",
              right: -26,
              top: -40,
              width: 130,
              height: 130,
              borderRadius: 65,
              background: "#ffd23f",
              border: `7px solid ${INK}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 54,
              color: INK,
              transform: `scale(${2.2 - 1.2 * stampK}) rotate(14deg)`,
              opacity: stampK,
            }}
          >
            {r.n}/6
          </div>
        </div>
      </div>
    );
  }
  return null;
};

/* -------------------------------------------------------- suspicion meter */
const HINTS = [LS("v2") + 0.5, LS("v3") + 0.6, LS("v4") + 0.5, EV.buzz + 0.3];
const Head: React.FC<{ style: Style; t: number; mouth?: "worried" | "grin" }> = ({ style, t, mouth = "worried" }) => (
  <svg width={150} height={150} viewBox="-120 -520 260 260">
    <Figure x={0} y={0} s={1} style={style} pose={{ blink: 0, mouth, brows: mouth === "grin" ? "angry" : "worried" }} t={t} shadow={false} />
  </svg>
);
const Suspicion: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, HINTS[0] - 0.2, S.reveal + 1.6, 0.25, 0.3);
  if (a <= 0) return null;
  const n = HINTS.filter((h) => t > h).length;
  const just = HINTS.find((h) => t > h && t < h + 0.5);
  const bump = just ? 1 + 0.18 * Math.sin(((t - just) / 0.5) * Math.PI) : 1;
  const full = n >= 4;
  return (
    <div style={{ position: "absolute", top: 160, right: 34, opacity: a, transform: `scale(${bump})`, transformOrigin: "100% 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(16,14,30,0.9)", border: `5px solid ${INK}`, borderRadius: 26, padding: "6px 16px 6px 6px", boxShadow: full ? "0 0 0 5px #ff3030" : undefined }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, overflow: "hidden", background: "#2a2648", border: `4px solid ${SPEAKERS.valera.color}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: "scale(0.7)" }}>
            <Head style="tracksuit" t={t} mouth={full ? "grin" : "worried"} />
          </div>
        </div>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#ff6060", letterSpacing: 2 }}>ПОДОЗРЕНИЕ</div>
          <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ width: 52, height: 26, borderRadius: 8, border: `4px solid ${INK}`, background: i < n ? (i === 3 ? "#ff2020" : "#ff8a2a") : "#3a3650" }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- stickers */
const Sticker: React.FC<{ t: number; a0: number; a1: number; top: number; text: string; bg?: string; fg?: string; size?: number; rot?: number }> = ({
  t,
  a0,
  a1,
  top,
  text,
  bg = "#ffd23f",
  fg = INK,
  size = 50,
  rot = -3,
}) => {
  const a = win(t, a0, a1, 0.12, 0.25);
  if (a <= 0) return null;
  const pop = easeOutBack(clamp(inv(a0, a0 + 0.25, t)), 2);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: size,
          color: fg,
          background: bg,
          border: `6px solid ${INK}`,
          borderRadius: 22,
          padding: "8px 26px",
          transform: `rotate(${rot}deg) scale(${pop})`,
          boxShadow: `8px 8px 0 ${INK}`,
          textAlign: "center",
          maxWidth: 900,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Stamp: React.FC<{ t: number; a0: number; a1: number; top: number; title: string; name: string; why: string }> = ({ t, a0, a1, top, title, name, why }) => {
  const a = win(t, a0, a1, 0.05, 0.3);
  if (a <= 0) return null;
  const k = clamp(inv(a0, a0 + 0.18, t));
  const sc = 2.4 - 1.4 * easeOut(k);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ transform: `rotate(-8deg) scale(${sc})`, border: "10px solid #e0352f", borderRadius: 20, padding: "10px 30px", background: "rgba(255,240,230,0.94)", textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#e0352f", letterSpacing: 3 }}>{title}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, color: "#e0352f", lineHeight: 1 }}>{name}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: INK }}>{why}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------- hook title */
const Title: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, 0.2, 5.6, 0.3, 0.4);
  if (a <= 0) return null;
  const pop = spring(t, 0.2, 1.6, 0.35);
  const shake = t > EV.cityOff && t < EV.cityOff + 0.5 ? Math.sin(t * 80) * 8 : 0;
  return (
    <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", opacity: a, transform: `translateX(${shake}px)` }}>
      <div style={{ fontFamily: "Rubik Wet Paint", fontSize: 168, lineHeight: 0.95, color: "#ff3030", ...stroke(14), transform: `scale(${pop})` }}>
        СУДНАЯ
        <br />
        НОЧЬ
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", ...stroke(10), marginTop: 18, opacity: inv(1.2, 1.6, t) }}>
        КВАРТИРА №43 · 5 ЭТАЖ
      </div>
    </div>
  );
};

/* ----------------------------------------------------------- suspect board */
const FACES: [Spk, Style][] = [
  ["max", "cap"],
  ["lena", "ponytail"],
  ["mikh", "old"],
  ["valera", "tracksuit"],
];
const SuspectBoard: React.FC<{ t: number }> = ({ t }) => {
  const a0 = LS("n2") + 1.2;
  const a1 = S.intro;
  const a = win(t, a0, a1, 0.2, 0.3);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 40, right: 40, opacity: a }}>
      <div style={{ background: "rgba(16,14,30,0.9)", border: `6px solid ${INK}`, borderRadius: 30, padding: "14px 10px 18px", boxShadow: "0 0 0 4px #ff3030" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#ff4040", textAlign: "center", ...stroke(6) }}>КТО ПРЕДАТЕЛЬ?</div>
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 6 }}>
          {FACES.map(([spk, st], i) => {
            const k = easeOutBack(clamp(inv(a0 + 0.15 + i * 0.14, a0 + 0.45 + i * 0.14, t)), 2);
            return (
              <div key={spk} style={{ textAlign: "center", transform: `scale(${k})` }}>
                <div style={{ width: 180, height: 180, borderRadius: 90, background: "#2a2648", border: `6px solid ${SPEAKERS[spk].color}`, overflow: "hidden", display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <div style={{ transform: "scale(1.15)" }}>
                    <Head style={st} t={t} />
                  </div>
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: SPEAKERS[spk].color, marginTop: 6 }}>{SPEAKERS[spk].name}</div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", ...stroke(6), marginTop: -4 }}>?</div>
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: "#ffe27a", textAlign: "center", marginTop: 4 }}>Угадай до конца ролика</div>
      </div>
    </div>
  );
};

/* --------------------------------------------------------------- phone UI */
const PhoneScreen: React.FC<{ t: number }> = ({ t }) => {
  const a0 = EV.buzz + 0.2;
  const a1 = LS("l4") + 0.2;
  const a = win(t, a0, a1, 0.15, 0.25);
  if (a <= 0) return null;
  const k = easeOutBack(clamp(inv(a0, a0 + 0.3, t)), 1.6);
  const msg = "СПЯТ. УБЕРУ СТУЛ — ЗАХОДИТЕ";
  const typed = msg.slice(0, Math.floor(clamp(inv(a0 + 0.4, a0 + 1.0, t)) * msg.length));
  return (
    <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ width: 520, background: "#14161e", border: `8px solid ${INK}`, borderRadius: 50, padding: "26px 22px 30px", transform: `rotate(4deg) scale(${k})`, boxShadow: "0 0 80px #6ac8ff" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: "#9aa", textAlign: "center" }}>Валера · без звука</div>
        <div style={{ marginTop: 16, background: "#2a2e3a", color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 34, borderRadius: 22, padding: "10px 18px", width: "fit-content" }}>
          <span style={{ color: "#ff6060", fontSize: 26 }}>Банда</span>
          <br />
          Ну? Мы у двери.
        </div>
        <div style={{ marginTop: 14, marginLeft: "auto", background: "#2f8cff", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 38, borderRadius: 22, padding: "10px 18px", width: "fit-content", maxWidth: 420, minHeight: 46 }}>
          {typed}
          {typed.length < msg.length && <span style={{ opacity: Math.sin(t * 20) > 0 ? 1 : 0 }}>|</span>}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- end card */
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = clamp(inv(EV.endCard, EV.endCard + 0.35, t));
  if (a <= 0) return null;
  const pop = (d: number) => easeOutBack(clamp(inv(EV.endCard + d, EV.endCard + d + 0.3, t)), 2);
  const bob = Math.sin(t * 5) * 10;
  return (
    <div style={{ position: "absolute", inset: 0, background: `rgba(10,8,24,${0.86 * a})` }}>
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", transform: `scale(${pop(0)})` }}>
        <div style={{ fontFamily: "Rubik Wet Paint", fontSize: 100, color: "#ff3030", ...stroke(12), lineHeight: 1 }}>6 ПРАВИЛ</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", ...stroke(10) }}>СУДНОЙ НОЧИ В КВАРТИРЕ</div>
      </div>
      <div style={{ position: "absolute", top: 370, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 16 }}>
        {RULES.map((r, i) => (
          <div key={r.n} style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${pop(0.3 + i * 0.18)})`, transformOrigin: "0 50%" }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, width: 80, height: 80, borderRadius: 40, background: i === 5 ? "#ff3030" : "#ffd23f", color: INK, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {r.n}
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff", ...stroke(8), lineHeight: 1.05 }}>{r.title}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(1.6)}) translateY(${bob}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, background: "#ffd23f", color: INK, border: `6px solid ${INK}`, borderRadius: 24, padding: "12px 30px", boxShadow: `8px 8px 0 ${INK}`, transform: "rotate(-2deg)" }}>
          ПИШИ В КОММЕНТЫ
        </div>
        <svg width={110} height={110} viewBox="-60 -60 120 120" style={{ marginTop: 10 }}>
          <path d="M-18 -50 H18 V5 H40 L0 50 L-40 5 H-18 Z" fill="#ffd23f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------- flash */
const Flash: React.FC<{ t: number }> = ({ t }) => {
  const evs: [number, string, number][] = [
    [EV.cityOff, "#ffffff", 0.45],
    [EV.boom, "#ff9a3a", 0.6],
    [EV.valeraOn, "#ffffff", 0.35],
    [EV.knock2, "#ffffff", 0.25],
    [EV.tackle, "#ffffff", 0.35],
    [EV.sunrise, "#ffd88a", 0.4],
  ];
  let o = 0;
  let c = "#fff";
  for (const [t0, col, amp] of evs) {
    if (t >= t0 && t < t0 + 0.35) {
      o = amp * (1 - (t - t0) / 0.35);
      c = col;
    }
  }
  if (o <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, background: c, opacity: o }} />;
};

/** Door peephole: black frame with a round lens. */
export const Peephole: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, EV.peep, EV.peepEnd, 0.15, 0.15);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="lens" cx="50%" cy="50%" r="50%">
            <stop offset="0.72" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.85} />
          </radialGradient>
          <mask id="pmask">
            <rect width={1080} height={1920} fill="#fff" />
            <circle cx={540} cy={900} r={470} fill="#000" />
          </mask>
        </defs>
        <rect width={1080} height={1920} fill="#050505" mask="url(#pmask)" />
        <circle cx={540} cy={900} r={470} fill="url(#lens)" />
        <circle cx={540} cy={900} r={474} fill="none" stroke="#8a8a8a" strokeWidth={16} />
      </svg>
    </div>
  );
};

export const TextLayer: React.FC<{ t: number; hhmm: string }> = ({ t, hhmm }) => (
  <>
    <ClockPill t={t} hhmm={hhmm} />
    <Title t={t} />
    <SuspectBoard t={t} />
    <RuleCard t={t} />
    <Suspicion t={t} />
    <PhoneScreen t={t} />
    <Sticker t={t} a0={EV.cityOff + 0.1} a1={EV.cityOff + 1.6} top={760} text="21:00 — НАЧАЛОСЬ" bg="#e0352f" fg="#fff" size={60} />
    <Sticker t={t} a0={LS("n3") + 0.1} a1={LE("n3") + 0.4} top={380} text="ВАЛЕРА · КВ. 42" bg={SPEAKERS.valera.color} size={60} rot={3} />
    <Sticker t={t} a0={EV.boom + 0.3} a1={EV.boom + 2.6} top={360} text="ВЗРЫВ ВО ДВОРЕ" bg="#ff8a2a" size={58} />
    <Sticker t={t} a0={EV.yard + 0.2} a1={EV.lightOff2 + 0.2} top={430} text="ЕДИНСТВЕННОЕ ОКНО СО СВЕТОМ" bg="#ffd23f" size={48} rot={2} />
    <Sticker t={t} a0={EV.peep + 0.4} a1={EV.peepEnd - 0.1} top={300} text="ФОРМЫ НЕТ. ТАБЛИЧКА ИЗ КАРТОНА" bg="#fff" size={44} rot={-2} />
    <Sticker t={t} a0={EV.gangPass + 0.3} a1={S.rule5 - 0.2} top={360} text="НЕ ДЫШИ…" bg="#1a1a2a" fg="#fff" size={64} />
    <Sticker t={t} a0={EV.chairOff} a1={EV.tackle - 0.2} top={360} text="ОН УБРАЛ СТУЛ!" bg="#e0352f" fg="#fff" size={64} rot={-4} />
    <Stamp t={t} a0={EV.taped - 0.1} a1={LE("v5") + 0.4} top={330} title="ПРЕДАТЕЛЬ" name="ВАЛЕРА" why="сливал банде каждый наш шаг" />
    <Sticker t={t} a0={EV.timelapse + 0.2} a1={S.dawn - 0.2} top={430} text="ЖДЁМ РАССВЕТА…" bg="#2a2a4a" fg="#fff" size={58} />
    <Sticker t={t} a0={LE("v6") + 0.05} a1={S.outro} top={420} text="…ТАК ЗАЧЕМ ОН ПРИШЁЛ?" bg="#ffd23f" size={54} rot={-3} />
    <EndCard t={t} />
    <Subtitle t={t} />
    <Flash t={t} />
  </>
);

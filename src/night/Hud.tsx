import React from "react";
import { Figure, INK, Style } from "../reel/Characters";
import { clamp, easeOut, easeOutBack, inv, spring } from "../reel/math";
import { EV, LE, LINES, LS, S, SCENES, SPEAKERS, Spk } from "./time";

const FONT = "Rubik";
const stroke = (w: number, c = INK): React.CSSProperties => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" });
const win = (t: number, a: number, b: number, fi = 0.2, fo = 0.2) => clamp(inv(a, a + fi, t)) * (1 - clamp(inv(b - fo, b, t)));

const ROLE: Record<string, string> = {
  m1: "сосед-пенсионер",
  g1: "сосед сверху",
  z1: "добрая бабушка",
  l1: "самая умная",
  x1: "главный герой",
  b1: "банда снаружи",
};

/* -------------------------------------------------------------- subtitles */
const Subtitle: React.FC<{ t: number }> = ({ t }) => {
  const l = LINES.find((x) => t >= x.start - 0.05 && t < x.end + 0.25);
  if (!l || t > EV.endCard + 0.1 && l.id !== "n6") return null;
  const a = win(t, l.start - 0.05, l.end + 0.25, 0.12, 0.2);
  const pop = easeOutBack(clamp(inv(l.start - 0.05, l.start + 0.2, t)));
  const sp = SPEAKERS[l.spk as Spk];
  const narr = l.spk === "N";
  const role = ROLE[l.id];
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1440, display: "flex", flexDirection: "column", alignItems: "center", opacity: a }}>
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
          {role && (
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: "#fff", ...stroke(8) }}>{role}</div>
          )}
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
        }}
      >
        <svg width={46} height={46} viewBox="-25 -25 50 50">
          <path d="M6 -20 A20 20 0 1 0 20 6 A15 15 0 1 1 6 -20 Z" fill="#ffe27a" stroke={INK} strokeWidth={3} />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", letterSpacing: 2 }}>{hhmm}</div>
      </div>
    </div>
  );
};

/** Big clock card at the start of every scene. */
const SceneCard: React.FC<{ t: number }> = ({ t }) => {
  for (let i = 1; i < SCENES.length - 1; i++) {
    const s = SCENES[i];
    if (t >= s.at && t < s.at + 1.3) {
      const a = win(t, s.at, s.at + 1.3, 0.1, 0.35);
      const pop = easeOutBack(clamp(inv(s.at, s.at + 0.3, t)), 2.2);
      const h = Number(s.clock.split(":")[0]);
      const left = h >= 21 ? 31 - h : 7 - h;
      const sub = s.id === "dawn" ? "НОЧЬ ОКОНЧЕНА" : `ДО РАССВЕТА ${left} ${left === 1 ? "ЧАС" : left < 5 ? "ЧАСА" : "ЧАСОВ"}`;
      return (
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: a, transform: `scale(${0.5 + 0.5 * pop})` }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 210, color: s.id === "dawn" ? "#ffe27a" : "#ffffff", ...stroke(18), letterSpacing: 6 }}>{s.clock}</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: s.id === "dawn" ? "#ffffff" : "#ff5050", ...stroke(12), marginTop: -10 }}>{sub}</div>
        </div>
      );
    }
  }
  return null;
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
      <div
        style={{
          transform: `rotate(-8deg) scale(${sc})`,
          border: "10px solid #e0352f",
          borderRadius: 20,
          padding: "10px 30px",
          background: "rgba(255,240,230,0.92)",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#e0352f", letterSpacing: 3 }}>{title}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#e0352f", lineHeight: 1 }}>{name}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: INK }}>{why}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------- hook title */
const Title: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, 0.2, 11.4, 0.3, 0.4);
  if (a <= 0) return null;
  const pop = spring(t, 0.2, 1.6, 0.35);
  const shake = t > EV.cityOff && t < EV.cityOff + 0.5 ? Math.sin(t * 80) * 8 : 0;
  return (
    <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", opacity: a, transform: `translateX(${shake}px)` }}>
      <div style={{ fontFamily: "Rubik Wet Paint", fontSize: 168, lineHeight: 0.95, color: "#ff3030", ...stroke(14), transform: `scale(${pop})` }}>
        СУДНАЯ
        <br />
        НОЧЬ
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff", ...stroke(10), marginTop: 18, opacity: inv(1.2, 1.6, t) }}>
        1 НОЧЬ · 5 СОСЕДЕЙ · <span style={{ color: "#ff5050" }}>2 ПРЕДАТЕЛЯ</span>
      </div>
    </div>
  );
};

/* ----------------------------------------------------------- suspect board */
const FACES: [Spk, Style][] = [
  ["max", "cap"],
  ["lena", "ponytail"],
  ["mikh", "old"],
  ["gosha", "beanie"],
  ["zina", "granny"],
];
const Head: React.FC<{ style: Style; t: number }> = ({ style, t }) => (
  <svg width={150} height={150} viewBox="-120 -520 260 260">
    <Figure x={0} y={0} s={1} style={style} pose={{ blink: 0, mouth: "worried", brows: "worried", antenna: false }} t={t} shadow={false} />
  </svg>
);

const SuspectBoard: React.FC<{ t: number }> = ({ t }) => {
  const a0 = LE("b3") + 0.1;
  const a1 = S.dark - 0.2;
  const a = win(t, a0, a1, 0.2, 0.3);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 180, left: 30, right: 30, opacity: a }}>
      <div style={{ background: "rgba(16,14,30,0.9)", border: `6px solid ${INK}`, borderRadius: 30, padding: "14px 10px 18px", boxShadow: `0 0 0 4px #ff3030` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#ff4040", textAlign: "center", ...stroke(6) }}>КТО ПРЕДАТЕЛЬ?</div>
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 6 }}>
          {FACES.map(([spk, st], i) => {
            const k = easeOutBack(clamp(inv(a0 + 0.15 + i * 0.12, a0 + 0.45 + i * 0.12, t)), 2);
            return (
              <div key={spk} style={{ textAlign: "center", transform: `scale(${k})` }}>
                <div style={{ width: 160, height: 160, borderRadius: 80, background: "#2a2648", border: `5px solid ${SPEAKERS[spk].color}`, overflow: "hidden", display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <Head style={st} t={t} />
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: SPEAKERS[spk].color, marginTop: 4 }}>{SPEAKERS[spk].name}</div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#fff", ...stroke(6), marginTop: -4 }}>?</div>
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: "#ffe27a", textAlign: "center", marginTop: 4 }}>Твоя версия — в комменты</div>
      </div>
    </div>
  );
};

/* --------------------------------------------------------------- phone UI */
const PhoneScreen: React.FC<{ t: number }> = ({ t }) => {
  const a0 = EV.gosha - 0.2;
  const a = win(t, a0, a0 + 2.1, 0.15, 0.25);
  if (a <= 0) return null;
  const k = easeOutBack(clamp(inv(a0, a0 + 0.3, t)), 1.6);
  const typed = "ОНИ СПЯТ. ЗАХОДИТЕ".slice(0, Math.floor(clamp(inv(a0 + 0.3, a0 + 1.0, t)) * 18));
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ width: 460, background: "#14161e", border: `8px solid ${INK}`, borderRadius: 50, padding: "26px 22px 30px", transform: `rotate(4deg) scale(${k})`, boxShadow: "0 0 80px #6ac8ff" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: "#9aa", textAlign: "center" }}>Вова (банда)</div>
        <div style={{ marginTop: 16, background: "#2a2e3a", color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 32, borderRadius: 22, padding: "10px 18px", width: "fit-content" }}>Ну что там?</div>
        <div style={{ marginTop: 14, marginLeft: "auto", background: "#2f8cff", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 38, borderRadius: 22, padding: "10px 18px", width: "fit-content", minHeight: 46 }}>
          {typed}
          {typed.length < 18 && <span style={{ opacity: Math.sin(t * 20) > 0 ? 1 : 0 }}>|</span>}
        </div>
      </div>
    </div>
  );
};

/* --------------------------------------------------------------- flashback */
const Flashback: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, EV.flashback - 0.2, EV.endCard, 0.15, 0.2);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 3px, transparent 3px 7px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640 + ((t * 700) % 1300), height: 26, background: "rgba(255,255,255,0.12)" }} />
      <div style={{ position: "absolute", top: 170, left: 60, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#ff3030", ...stroke(10) }}>
        <span style={{ opacity: Math.sin(t * 8) > 0 ? 1 : 0.2 }}>●</span> ◄◄ 0:19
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
    <div style={{ position: "absolute", inset: 0, background: `rgba(10,8,24,${0.82 * a})` }}>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", transform: `scale(${pop(0)})` }}>
        <div style={{ fontFamily: "Rubik Wet Paint", fontSize: 120, color: "#ff3030", ...stroke(12), lineHeight: 1 }}>А ТЫ<br />ВЫЧИСЛИЛ?</div>
      </div>
      <div style={{ position: "absolute", top: 480, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 22 }}>
        {[
          ["ГОША", "предал за деньги", SPEAKERS.gosha.color, 0.4],
          ["ТЁТЯ ЗИНА", "предала ради внука", SPEAKERS.zina.color, 0.7],
          ["МИХАЛЫЧ", "спас всех ловушкой", SPEAKERS.mikh.color, 1.0],
        ].map(([n, w, c, d]) => (
          <div key={n as string} style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${pop(d as number)})` }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, background: c as string, color: INK, border: `6px solid ${INK}`, borderRadius: 18, padding: "4px 20px" }}>{n}</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff", ...stroke(8) }}>{w}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 930, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(1.3)}) translateY(${bob}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, background: "#ffd23f", color: INK, border: `6px solid ${INK}`, borderRadius: 24, padding: "12px 30px", boxShadow: `8px 8px 0 ${INK}`, transform: "rotate(-2deg)" }}>
          ПИШИ В КОММЕНТЫ
        </div>
        <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ marginTop: 10 }}>
          <path d="M-18 -50 H18 V5 H40 L0 50 L-40 5 H-18 Z" fill="#ffd23f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------- flash */
export const Flash: React.FC<{ t: number }> = ({ t }) => {
  const evs: [number, string, number][] = [
    [EV.cityOff, "#ffffff", 0.5],
    [EV.windowScare, "#ffffff", 0.8],
    [EV.genOff, "#ffffff", 0.35],
    [EV.evil, "#ff1020", 0.55],
    [EV.doorBurst, "#ffffff", 0.45],
    [EV.flashback - 0.2, "#ffffff", 0.7],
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

export const TextLayer: React.FC<{ t: number; hhmm: string }> = ({ t, hhmm }) => (
  <>
    <Flashback t={t} />
    <ClockPill t={t} hhmm={hhmm} />
    <Title t={t} />
    <SceneCard t={t} />
    <SuspectBoard t={t} />
    <PhoneScreen t={t} />
    <Sticker t={t} a0={EV.cityOff + 0.1} a1={EV.cityOff + 1.6} top={760} text="21:00 — СВЕТ ВЫРУБИЛИ" bg="#e0352f" fg="#fff" size={54} />
    <Sticker t={t} a0={EV.pills} a1={EV.pills + 1.0} top={330} text="СНОТВОРНОЕ?!" bg="#4ab0ff" size={60} rot={4} />
    <Sticker t={t} a0={EV.fall + 0.5} a1={EV.fall + 3.2} top={300} text="ЛОВУШКА МИХАЛЫЧА" size={58} />
    <Stamp t={t} a0={LS("n3") + 0.2} a1={S.tea - 0.1} top={300} title="ПРЕДАТЕЛЬ №1" name="ГОША" why="продался банде за долю" />
    <Stamp t={t} a0={LS("z3") + 0.6} a1={LE("z4") + 0.3} top={260} title="ПРЕДАТЕЛЬ №2" name="ТЁТЯ ЗИНА" why="главарь банды — её внук" />
    <EndCard t={t} />
    <Subtitle t={t} />
    <Flash t={t} />
  </>
);

import SC from "./script.json";
import LN from "./lines.json";

export const FPS = SC.fps;
export const W = SC.width;
export const H = SC.height;
export const TOTAL = SC.totalSec;
export const TOTAL_FRAMES = Math.round(TOTAL * FPS);

export type Spk = keyof typeof SC.speakers;
export type Line = { id: string; spk: Spk; text: string; fx: string; start: number; end: number; env: string };
export const LINES = LN.lines as Line[];
export const SPEAKERS = SC.speakers as Record<Spk, { name: string; voice: string; color: string }>;

const byId = new Map(LINES.map((l) => [l.id, l]));
/** Start / end of a voice line (seconds). */
export const L = (id: string) => {
  const l = byId.get(id);
  if (!l) throw new Error(`no line ${id}`);
  return l;
};
export const LS = (id: string) => L(id).start;
export const LE = (id: string) => L(id).end;

export const SCENES = SC.scenes;

/** Scene start times. */
export const S = Object.fromEntries(SC.scenes.map((s) => [s.id, s.at])) as Record<
  "hook" | "intro" | "rule1" | "rule2" | "rule3" | "rule4" | "rule5" | "reveal" | "rule6" | "dawn" | "outro",
  number
>;
export const RULES = SC.rules;
/** Time each rule card appears (the narrator's "Правило N" line). */
export const RULE_AT = [1, 2, 3, 4, 5, 6].map((n) => LS(`r${n}`));
/** Line being spoken at time t (if any). */
export const lineAt = (t: number) => LINES.find((l) => t >= l.start && t < l.end) ?? null;

/** Mouth opening 0..3 for a speaker at time t (0 when silent). */
export const mouthOf = (spk: Spk, t: number) => {
  const l = LINES.find((x) => x.spk === spk && t >= x.start && t < x.end);
  if (!l) return 0;
  const i = Math.floor((t - l.start) * FPS);
  return Number(l.env[i] ?? "0");
};

/** Story clock (hh:mm) — minutes run during each scene. */
export const clockAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i].at) k = i;
  const [h, m] = SCENES[k].clock.split(":").map(Number);
  let mins = h * 60 + m;
  if (k === 0) mins += t >= 5 ? 1 : 0; // 20:59 -> 21:00 at the blackout
  else mins += Math.floor((t - SCENES[k].at) / 1.6);
  // time-lapse to dawn (05:0x -> 06:59)
  const tl = LE("m5") + 0.3;
  if (SCENES[k].id === "rule6" && t > tl) mins = Math.min(6 * 60 + 59, Math.floor(5 * 60 + 3 + ((t - tl) / (S.dawn - tl)) * 117));
  mins = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
};

/* ---------------------------------------------------------------- key events */
export const EV = {
  cityOff: 5.0,
  mikhDoor: S.intro + 0.3,
  valeraOut: S.intro + 1.5,
  knock1: LS("v1") - 0.6,
  doorOpen2: LE("v1") + 0.25,
  locks: LS("m1") - 0.2,
  chair: LS("m1") + 1.3,
  boom: LE("m1") + 1.0,
  blanket: LS("l2") + 0.6,
  lightOff: LE("l2") - 0.4,
  valeraOn: LS("v2") - 0.25,
  yard: LS("v2") + 0.4,
  lightOff2: LS("m2") - 0.5,
  knock2: S.rule3 + 0.3,
  peep: LS("b1") - 0.2,
  peepEnd: LE("b1") + 0.3,
  block: LS("x2") - 0.3,
  gangLeave1: LE("x2") + 0.3,
  phonesOff: LS("m3") + 2.0,
  gangPass: LE("v4") + 0.3,
  buzz: LE("l3") + 1.4,
  torchOn: LS("l4") - 0.2,
  bolt: LE("l4") + 0.3,
  chairOff: LE("l4") + 1.7,
  unlock: LE("l4") + 2.1,
  tackle: LE("x3") - 0.4,
  taped: LE("x3") + 0.4,
  chairBack: LE("v5") + 0.4,
  gangGone: LE("m4") + 0.2,
  timelapse: LE("m5") + 0.3,
  sunrise: S.dawn,
  endCard: S.outro,
};

export const darkness = (t: number) => {
  if (t < EV.lightOff) return 0.1;
  if (t >= EV.valeraOn && t < EV.lightOff2) return t < EV.valeraOn + 0.3 && Math.sin(t * 60) > 0 ? 0.5 : 0;
  if (t < S.rule5) return 0.72;
  if (t < S.dawn) return 0.8;
  return 0.8 - 0.74 * Math.min(1, (t - S.dawn) / 2.5);
};

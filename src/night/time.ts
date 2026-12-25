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

/** Scene start times. */
export const S = Object.fromEntries(SC.scenes.map((s) => [s.id, s.at])) as Record<
  "hook" | "intro" | "knock" | "backdoor" | "suspect" | "dark" | "tea" | "trap" | "dawn" | "outro",
  number
>;
export const SCENES = SC.scenes;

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
  if (k === 0) mins += t >= 5 ? 2 : 0; // 20:58 -> 21:00 at the blackout
  else mins += Math.floor((t - SCENES[k].at) / 1.6);
  mins = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
};

/* ---------------------------------------------------------------- key events */
export const EV = {
  cityOff: 5.0, // 21:00 — city lights die
  knock: S.knock + 0.1,
  windowScare: S.backdoor - 1.3,
  handIn: S.backdoor + 0.7,
  doorSlam: S.backdoor + 1.35,
  traitorWord: LS("l2") + 2.3,
  genOff: S.dark + 0.9,
  torchOn: S.dark + 1.8,
  gosha: LS("x4") - 0.4,
  tieUp: LE("g3") + 0.15,
  genOn: LE("g3") + 1.4,
  drowsy: LE("z2") + 0.3,
  pills: LS("l3") - 0.7,
  evil: LS("z3"),
  zinaRun: LE("z4") - 0.2,
  doorBurst: S.trap + 0.25,
  rope: LE("m4") + 0.15,
  fall: LE("m4") + 0.35,
  hatchShut: LE("m4") + 1.45,
  sunrise: S.dawn,
  flashback: S.outro + 0.2,
  endCard: LS("n6") - 0.2,
};

export const darkness = (t: number) => {
  // interior darkness 0..1
  if (t >= EV.genOff && t < EV.genOn) return 0.94;
  let d = 0.12;
  if (t >= EV.evil && t < EV.evil + 2.2) d = 0.35 + 0.35 * (Math.sin(t * 37) > 0.2 ? 1 : 0);
  if (t >= S.dawn) d = 0.06;
  return d;
};

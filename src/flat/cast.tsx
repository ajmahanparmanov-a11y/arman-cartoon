import React from "react";
import { Figure, FigureProps, INK, Pose, gait } from "../reel/Characters";
import { easeInOut, inv, lerp, wobble } from "../reel/math";
import { ARM_X, DOOR42_X, GROUND, WIN_X } from "./Apartment";
import { EV, LE, LS, S, Spk, mouthOf } from "./time";

export const CS = 0.85;

/* ------------------------------------------------------------------ items */
const Phone: React.FC<{ glow?: boolean }> = ({ glow }) => (
  <g transform="rotate(20)">
    <rect x={-16} y={-4} width={32} height={56} rx={6} fill={INK} />
    <rect x={-12} y={2} width={24} height={42} rx={3} fill={glow ? "#9ad8ff" : "#2a3a5a"} />
  </g>
);
const Torch = () => (
  <g>
    <rect x={-10} y={-6} width={20} height={56} rx={6} fill="#3a3a44" stroke={INK} strokeWidth={4} />
    <rect x={-14} y={44} width={28} height={16} rx={4} fill="#ffd23f" stroke={INK} strokeWidth={4} />
  </g>
);
const Tape = () => <circle cx={0} cy={20} r={22} fill="#c8c8d0" stroke={INK} strokeWidth={5} />;
const Bat = () => (
  <g>
    <path d="M-8 -10 L8 -10 L16 120 L-16 120 Z" fill="#b07a44" stroke={INK} strokeWidth={4} />
  </g>
);
/** Hand-written cardboard "police" sign. */
const Sign = () => (
  <g transform="rotate(180) translate(0 -150) scale(0.85)">
    <rect x={-110} y={-10} width={220} height={110} rx={6} fill="#c8a070" stroke={INK} strokeWidth={5} transform="rotate(-4)" />
    <text x={0} y={60} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={40} fill="#1a3aa0" transform="rotate(-6)">
      ПОЛИЦИЯ
    </text>
  </g>
);

/* ------------------------------------------------------------------ poses */
const P = {
  stand: {} as Pose,
  sit: { legF: [88, 88], legB: [84, 92], armF: [30, 40], armB: [20, 40] } as Pose,
  point: { armF: [92, 0], brows: "angry", mouth: "o" } as Pose,
  shout: { armF: [130, 40], armB: [-20, 20], brows: "angry", mouth: "o", lean: 6 } as Pose,
  scared: { armF: [150, 70], armB: [150, 70], brows: "worried", mouth: "o", lean: -6 } as Pose,
  shrug: { armF: [60, 100], armB: [60, 100], brows: "up", mouth: "worried" } as Pose,
  hold: { armF: [70, 50] } as Pose,
  cheer: { armF: [165, 20], armB: [160, 20], mouth: "grin", brows: "up" } as Pose,
  torch: { armF: [86, 4], brows: "worried" } as Pose,
  phone: { armF: [55, 95], look: 0.9, lookY: 0.8 } as Pose,
  thumbs: { armF: [120, 80], mouth: "grin", brows: "up" } as Pose,
  block: { armF: [95, 0], armB: [95, 0], brows: "angry", mouth: "flat", lean: -4 } as Pose,
  shh: { armF: [150, 150], mouth: "shh", brows: "worried" } as Pose,
  reach: { armF: [100, 20], lean: 8 } as Pose,
  up: { armF: [150, 30], armB: [150, 30] } as Pose,
  tied: { tied: true, armF: [-10, 10], armB: [-10, 10] } as Pose,
  sleep: { headTilt: 20, blink: 1, mouth: "flat" } as Pose,
};
const merge = (...ps: Pose[]): Pose => Object.assign({}, ...ps);

export type Ch = FigureProps & { spk?: Spk; key: string };

const walkSeg = (t: number, t0: number, t1: number, x0: number, x1: number, run = 0) => {
  const k = inv(t0, t1, t);
  const x = lerp(x0, x1, run > 0.5 ? k : easeInOut(k));
  const moving = t > t0 && t < t1;
  const phase = Math.abs(x - x0) / (run > 0.5 ? 70 : 55);
  return { x, moving, pose: moving ? gait(phase, 1, run) : {}, facing: (x1 >= x0 ? 1 : -1) as 1 | -1 };
};
const talk = (spk: Spk, t: number, base: Pose): Pose => {
  const m = mouthOf(spk, t);
  if (m === 0) return base;
  return { ...base, mouth: m >= 2 ? "o" : m === 1 ? "shh" : "flat" };
};
const blinkAt = (t: number, seed: number) => ((t + seed * 1.7) % 3.7 < 0.12 ? 1 : 0);
const startle = (t: number, t0: number) => (t > t0 && t < t0 + 0.6 ? 1 - Math.abs(wobble(t, t0, 4, 5)) * 0.25 : 1);
const during = (t: number, id: string, pad = 0.1) => t > LS(id) - pad && t < LE(id) + pad;

const SOFA_SEAT = -120;
const sitY = (seat: number) => seat + 170 * CS * 0.62;
export const SOFA_A = 230;
export const SOFA_B = 460;
export const STOOL_X = 1150;

/* ---------------------------------------------------------------- the cast */
export const castAt = (t: number): Ch[] => {
  const out: Ch[] = [];
  const boom = EV.boom;
  const lookWin = (p: Pose): Pose => (t > boom && t < boom + 2.6 ? merge(P.scared, { squash: startle(t, boom) }) : p);

  /* ---------------- ВАЛЕРА (tracksuit) — the traitor */
  {
    let x = -830;
    let y = 0;
    let f: 1 | -1 = 1;
    let pose: Pose = P.stand;
    let item: React.ReactNode = null;
    let draw = true;
    if (t < S.intro) {
      draw = false;
    } else if (t < S.rule1) {
      if (t < EV.valeraOut) draw = false;
      else if (t < EV.doorOpen2 + 0.2) {
        const w = walkSeg(t, EV.valeraOut, EV.valeraOut + 1.2, DOOR42_X, -1340, 1);
        x = w.x;
        f = 1;
        pose = w.moving ? w.pose : merge({ armF: [100 + (t > EV.knock1 && t < EV.knock1 + 0.6 ? 30 * Math.sin(t * 40) : 0), 70], brows: "worried" });
      } else {
        const w = walkSeg(t, EV.doorOpen2 + 0.2, EV.doorOpen2 + 1.4, -1340, -830, 0);
        x = w.x;
        pose = w.moving ? w.pose : merge(P.stand, { mouth: "smile" });
        if (t > LS("n3") - 0.2) pose = merge(P.stand, { mouth: "grin", look: 1, lookY: 0.2, brows: "angry" });
      }
    } else if (t < S.rule2) {
      x = -830;
      f = -1;
      pose = lookWin(merge(P.stand, { mouth: "smile" }));
    } else if (t < S.rule3) {
      const w = walkSeg(t, S.rule2 + 0.1, S.rule2 + 1.1, -830, -440, 0);
      x = w.x;
      f = w.moving ? 1 : -1;
      pose = w.moving ? w.pose : merge(P.stand, { look: 0.6 });
      const hit = (t0: number) => t > t0 - 0.3 && t < t0 + 0.3;
      if (hit(EV.lightOff) || hit(EV.valeraOn)) pose = merge(P.reach);
      if (during(t, "v2")) pose = merge(P.shrug, { mouth: "grin" });
      if (t > EV.lightOff2 - 0.1) pose = merge(P.scared, { mouth: "worried" });
    } else if (t < S.rule4) {
      x = -900;
      f = -1;
      pose = merge(P.stand, { brows: "worried" });
      if (t > LS("v3") - 0.2) {
        const w = walkSeg(t, LS("v3") - 0.2, LS("v3") + 0.8, -900, -980, 0);
        x = w.x;
        pose = merge(w.moving ? w.pose : {}, P.reach, { brows: "up", mouth: "smile" });
      }
      if (t > EV.block) {
        x = -980;
        pose = merge(P.shrug);
      }
    } else if (t < S.rule5) {
      x = -60;
      f = -1;
      pose = merge(P.stand);
      if (during(t, "v4")) pose = merge(P.shrug, { mouth: "smile", look: 0.5 });
    } else if (t < EV.bolt) {
      x = STOOL_X;
      y = sitY(-130);
      f = 1;
      pose = merge(P.sit, P.sleep);
      if (t > EV.buzz) {
        pose = merge(P.sit, P.phone, { brows: "angry", mouth: "grin" });
        item = <Phone glow />;
      }
      if (t > LS("l4") + 0.3) {
        f = -1;
        pose = merge(P.sit, P.scared, { mouth: "worried" });
        item = null;
      }
    } else if (t < EV.tackle) {
      const w = walkSeg(t, EV.bolt, EV.bolt + 1.3, STOOL_X, -1110, 1);
      x = w.x;
      f = -1;
      pose = w.moving ? merge(w.pose, { brows: "angry", mouth: "grin" }) : merge(P.up, { brows: "angry", mouth: "grin", armF: [150 + 10 * Math.sin(t * 30), 40] });
      if (t > EV.chairOff - 0.2 && t < EV.unlock) pose = merge(P.reach, { brows: "angry" });
    } else if (t < S.rule6) {
      const k = inv(EV.tackle, EV.tackle + 0.3, t);
      x = lerp(-1110, -900, k);
      f = 1;
      pose = t < EV.taped ? merge(P.scared) : merge(P.tied, { brows: "angry", mouth: "flat" });
      if (during(t, "v5")) pose = merge(P.tied, { brows: "worried", lean: 10 });
    } else {
      x = ARM_X;
      y = sitY(-120);
      f = 1;
      pose = merge(P.sit, P.tied, { brows: "angry", mouth: "flat" });
      if (t > S.rule6 + 6 && t < S.dawn) pose = merge(P.sit, P.tied, P.sleep);
      if (during(t, "v6", 0.3) || t > LE("v6")) pose = merge(P.sit, P.tied, { mouth: "grin", look: 1, brows: "angry" });
    }
    if (draw) {
      pose = talk("valera", t, { blink: blinkAt(t, 7), ...pose });
      out.push({ key: "valera", x, y, s: CS, facing: f, style: "tracksuit", pose, t, handItem: item });
    }
  }

  /* ---------------- МИХАЛЫЧ (old) */
  {
    let x = -620;
    let y = 0;
    let f: 1 | -1 = -1;
    let pose: Pose = P.stand;
    let item: React.ReactNode = null;
    let draw = true;
    if (t < S.intro) {
      draw = false;
    } else if (t < S.rule1) {
      if (t < EV.mikhDoor) draw = false;
      const w = walkSeg(t, EV.mikhDoor + 0.2, EV.mikhDoor + 2.2, -1500, -620, 0);
      x = w.x;
      f = w.moving ? 1 : -1;
      pose = w.moving ? w.pose : merge(P.stand, { mouth: "smile" });
      if (t > LS("v1") && t < EV.doorOpen2) pose = merge(P.stand, { brows: "worried" });
    } else if (t < S.rule2) {
      const w = walkSeg(t, S.rule1 + 0.4, EV.locks, -620, -1090, 0);
      x = t < S.rule1 + 0.4 ? -620 : w.x;
      f = -1;
      pose = w.moving ? w.pose : merge(P.stand, { brows: "angry" });
      if (t > EV.locks && t < EV.chair - 0.2) pose = merge(P.up, { brows: "angry", armF: [150 + 12 * Math.sin(t * 22), 30] });
      if (t > EV.chair - 0.2 && t < EV.chair + 0.4) pose = merge({ armF: [60, 40], lean: 14 });
      if (t > EV.chair + 0.6) {
        f = 1;
        pose = merge(P.thumbs);
      }
      if (t > boom) {
        x = -1060;
        pose = lookWin(merge(P.stand, { brows: "angry" }));
      }
    } else if (t < S.rule3) {
      x = -680;
      f = 1;
      pose = merge(P.stand, { brows: "angry", mouth: "flat" });
      if (t > EV.lightOff2 - 0.2) {
        x = lerp(-680, -600, inv(EV.lightOff2 - 0.4, EV.lightOff2, t));
        pose = merge(P.point);
      }
      if (during(t, "m2")) pose = merge(P.shout);
    } else if (t < S.rule4) {
      x = -720;
      f = -1;
      pose = merge(P.stand, { brows: "worried" });
      if (t > LS("v3")) pose = merge(P.stand, { brows: "angry" });
    } else if (t < S.rule5) {
      x = ARM_X;
      y = sitY(-120);
      f = 1;
      pose = merge(P.sit, { brows: "angry" });
      if (during(t, "m3")) pose = merge(P.sit, { armF: [110, 60], brows: "angry" });
      if (t > EV.gangPass) {
        y = 0;
        x = -800;
        f = -1;
        pose = merge(P.stand, { brows: "worried", mouth: "flat" });
      }
    } else if (t < EV.bolt + 0.6) {
      x = ARM_X;
      y = sitY(-120);
      f = 1;
      pose = merge(P.sit, P.sleep);
    } else if (t < S.rule6) {
      const w = walkSeg(t, EV.bolt + 0.6, EV.bolt + 2.4, ARM_X, -720, 1);
      x = w.x;
      f = -1;
      pose = w.moving ? w.pose : merge(P.hold, { brows: "angry" });
      if (t > EV.tackle - 0.3) item = <Tape />;
      if (t > EV.taped + 0.3) item = null;
      if (during(t, "m4")) pose = merge(P.thumbs);
    } else {
      x = -620;
      f = 1;
      pose = merge(P.stand, { brows: "angry" });
      if (during(t, "m5")) pose = merge(P.point, { brows: "angry" });
      if (t > EV.timelapse) pose = merge(P.stand, { armF: [70, 100], armB: [70, 100], brows: "angry", mouth: "flat" });
      if (t > S.dawn) pose = merge(P.stand, { mouth: "smile" });
    }
    if (draw) {
      pose = talk("mikh", t, { blink: blinkAt(t, 1), ...pose });
      out.push({ key: "mikh", x, y, s: CS, facing: f, style: "old", pose, t, handItem: item });
    }
  }

  /* ---------------- ЛЕНА (ponytail) */
  {
    let x = 60;
    let y = 0;
    let f: 1 | -1 = -1;
    let pose: Pose = P.stand;
    let item: React.ReactNode = null;
    if (t < S.intro) {
      x = 120;
      pose = merge(P.stand, { look: -0.6 });
    } else if (t < S.rule2) {
      x = -380;
      f = -1;
      pose = merge(P.stand);
      if (during(t, "l1")) pose = merge({ armF: [100, 30], brows: "up" });
      pose = lookWin(pose);
    } else if (t < S.rule3) {
      x = WIN_X + 30;
      f = -1;
      if (t < EV.blanket + 1.1) {
        f = 1;
        pose = merge(P.up, { look: 0.5, lookY: -0.6 });
      } else pose = merge(P.stand, { brows: "worried" });
      if (t > EV.valeraOn && t < EV.lightOff2) pose = merge(P.scared, { squash: startle(t, EV.valeraOn) });
    } else if (t < S.rule4) {
      x = -500;
      f = -1;
      pose = merge(P.scared);
    } else if (t < S.rule5) {
      x = SOFA_B;
      y = sitY(SOFA_SEAT);
      f = -1;
      pose = merge(P.sit, { brows: "worried" });
    } else if (t < EV.bolt + 0.3) {
      x = SOFA_B + 40;
      y = sitY(SOFA_SEAT);
      f = 1;
      pose = merge(P.sit, { brows: "worried" });
      if (t > LS("l3") + 3.2 && t < EV.buzz) pose = merge(P.sit, { headTilt: 14, blink: 1 });
      if (t > EV.torchOn) {
        pose = merge(P.sit, P.torch, { brows: "angry" });
        item = <Torch />;
      }
    } else if (t < S.rule6) {
      const w = walkSeg(t, EV.bolt + 0.3, EV.bolt + 2.4, SOFA_B + 40, -520, 1);
      x = w.x;
      f = -1;
      pose = w.moving ? merge(w.pose, P.torch) : merge(P.torch, { brows: "angry" });
      item = <Torch />;
    } else {
      x = 200;
      f = -1;
      pose = merge(P.stand, { brows: "worried" });
      if (t > EV.timelapse) {
        x = SOFA_B;
        y = sitY(SOFA_SEAT);
        pose = merge(P.sit, P.sleep);
      }
      if (t > S.dawn) {
        x = 150;
        y = 0;
        pose = merge(P.stand, { mouth: "smile" });
      }
    }
    pose = talk("lena", t, { blink: blinkAt(t, 4), ...pose });
    out.push({ key: "lena", x, y, s: CS * 0.96, facing: f, style: "ponytail", pose, t, handItem: item });
  }

  /* ---------------- МАКС (cap) */
  {
    let x = -1080;
    let y = 0;
    let f: 1 | -1 = -1;
    let pose: Pose = P.stand;
    const item: React.ReactNode = null;
    if (t < S.intro) {
      x = -300;
      f = 1;
      pose = merge(P.stand, { look: 0.6 });
    } else if (t < S.rule1) {
      if (during(t, "x1")) pose = merge(P.thumbs);
      if (t > EV.knock1) pose = merge(P.stand, { squash: startle(t, EV.knock1), brows: "worried" });
      if (t > EV.doorOpen2) pose = merge({ armF: [80, 10] });
      if (t > EV.doorOpen2 + 1.6) {
        f = 1;
        pose = merge(P.stand);
      }
    } else if (t < S.rule2) {
      const w = walkSeg(t, S.rule1 + 0.1, S.rule1 + 1.0, -1080, -960, 0);
      x = w.x;
      f = 1;
      pose = w.moving ? w.pose : lookWin(merge(P.stand));
      if (t > boom) x = -930;
    } else if (t < S.rule3) {
      x = -200;
      f = -1;
      pose = merge(P.stand, { brows: "worried" });
      if (t > EV.valeraOn && t < EV.lightOff2) pose = merge(P.scared, { squash: startle(t, EV.valeraOn) });
    } else if (t < S.rule4) {
      x = -1120;
      f = -1;
      pose = merge(P.stand, { brows: "worried", lean: 10 });
      if (t > EV.peepEnd) {
        f = 1;
        pose = merge(P.stand, { brows: "worried" });
      }
      if (t > EV.block) pose = merge(P.block);
      if (during(t, "x2")) pose = merge(P.block, { mouth: "o" });
    } else if (t < S.rule5) {
      x = SOFA_A;
      y = sitY(SOFA_SEAT);
      f = -1;
      pose = merge(P.sit, { brows: "worried" });
      if (t > EV.gangPass) {
        x = -1090;
        y = 0;
        f = -1;
        pose = merge(P.shh, { lean: 8 });
      }
    } else if (t < EV.bolt + 0.4) {
      x = SOFA_A;
      y = sitY(SOFA_SEAT);
      f = 1;
      pose = merge(P.sit, P.sleep, { headTilt: -16 });
    } else if (t < S.rule6) {
      const w = walkSeg(t, EV.bolt + 0.4, EV.tackle - 0.1, SOFA_A, -980, 1);
      x = w.x;
      f = -1;
      pose = w.moving ? w.pose : merge(P.shout);
      if (t > EV.tackle - 0.1) {
        x = lerp(-980, -1120, inv(EV.tackle, EV.tackle + 0.3, t));
        f = 1;
        pose = merge(P.block);
      }
      if (t > EV.chairBack - 0.4 && t < EV.chairBack + 0.3) {
        f = -1;
        pose = merge({ armF: [60, 40], lean: 14 });
      }
      if (t > EV.chairBack + 0.3) pose = merge(P.stand, { brows: "angry" });
    } else {
      x = -60;
      f = -1;
      pose = merge(P.stand, { brows: "angry" });
      if (t > EV.timelapse) {
        x = SOFA_A;
        y = sitY(SOFA_SEAT);
        pose = merge(P.sit, P.sleep, { headTilt: -14 });
      }
      if (t > S.dawn) {
        x = -60;
        y = 0;
        pose = merge(P.stand, { mouth: "smile" });
      }
      if (t > LS("x4") - 0.2) pose = merge(P.point, { brows: "up", mouth: "smile" });
      if (t > LE("v6")) pose = merge(P.scared, { mouth: "o" });
    }
    pose = talk("max", t, { blink: blinkAt(t, 5), ...pose });
    out.push({ key: "max", x, y, s: CS, facing: f, style: "cap", pose, t, handItem: item });
  }

  /* ---------------- БАНДА */
  const band = (c: string): Pose => ({ cloth: true, clothColor: c, brows: "angry" });
  const gang: [string, "boss" | "thug", string][] = [
    ["boss", "boss", "#d02a2a"],
    ["thug1", "thug", "#5a5a6a"],
    ["thug2", "thug", "#3a6a5a"],
  ];
  gang.forEach(([key, style, col], i) => {
    let x = 0;
    let y = 0;
    let f: 1 | -1 = 1;
    let pose: Pose = band(col);
    let item: React.ReactNode = null;
    let draw = false;
    const spots = [-1340, -1530, -1720];
    if (t > EV.yard - 0.4 && t < EV.lightOff2 + 0.4) {
      // in the yard, staring at the one lit window
      draw = true;
      x = -260 + i * 200;
      y = GROUND;
      f = i === 2 ? -1 : 1;
      pose = merge(i === 0 ? { armF: [150, 10] } : { armF: [130, 10] }, band(col), { look: 0.4, lookY: -1 });
      item = i === 0 ? null : <Torch />;
    } else if (t > EV.knock2 - 0.6 && t < EV.gangLeave1 + 2.0) {
      draw = true;
      x = spots[i];
      const knocking = i === 0 && t < EV.peep + 0.2;
      pose = merge({ armF: [100 + (knocking ? 30 * Math.sin(t * 40) : 0), 70] }, band(col));
      if (i === 1) {
        pose = merge({ armF: [150, 30] }, band(col));
        item = <Sign />;
      }
      if (i === 2) {
        pose = merge({ armF: [75, 15] }, band(col));
        item = <Torch />;
      }
      if (t > EV.gangLeave1) {
        const w = walkSeg(t, EV.gangLeave1 + i * 0.15, EV.gangLeave1 + 1.6, spots[i], -2450 - i * 150, 0);
        x = w.x;
        f = -1;
        pose = merge(w.pose, band(col));
        item = null;
      }
    } else if (t > EV.gangPass - 0.1 && t < S.rule5) {
      draw = true;
      const t0 = EV.gangPass + i * 0.3;
      const w = walkSeg(t, t0, t0 + 1.6, -2450 - i * 150, spots[i] - 60, 0);
      x = w.x;
      f = 1;
      pose = merge(w.moving ? w.pose : { look: 1 }, band(col));
      item = i === 2 ? <Torch /> : i === 1 ? <Bat /> : null;
      if (i === 2) pose = merge(pose, { armF: [80, 10] });
      const back = S.rule5 - 1.2;
      if (t > back) {
        const w2 = walkSeg(t, back, S.rule5 + 0.5, spots[i] - 60, -2450 - i * 150, 0);
        x = w2.x;
        f = -1;
        pose = merge(w2.pose, band(col));
      }
    } else if (t > EV.bolt + 0.4 && t < EV.gangGone + 2.0) {
      draw = true;
      x = spots[i];
      const bang = t < EV.gangGone;
      pose = merge({ armF: [100 + (bang ? 40 * Math.sin(t * (14 + i * 3)) : 0), 60] }, band(col));
      if (i === 1) {
        pose = merge({ armF: [140 + (bang ? 20 * Math.sin(t * 12) : 0), 20] }, band(col));
        item = <Bat />;
      }
      if (i === 2) {
        pose = merge({ armF: [75, 15] }, band(col));
        item = <Torch />;
      }
      if (t > EV.tackle && t < EV.taped + 1 && i === 0) pose = merge(P.cheer, band(col));
      if (t > EV.gangGone) {
        const w = walkSeg(t, EV.gangGone + i * 0.15, EV.gangGone + 1.8, spots[i], -2450 - i * 150, 0);
        x = w.x;
        f = -1;
        pose = merge(w.pose, P.shrug, band(col));
        item = null;
      }
    }
    if (draw) out.push({ key, x, y, s: CS * (i === 0 ? 1.06 : 0.98), facing: f, style, pose: { blink: blinkAt(t, 6 + i), ...pose }, t, handItem: item });
  });

  return out;
};

/** Hand position + forearm direction for beams / glows. */
export const handOf = (c: Ch) => {
  const p = c.pose ?? {};
  const [a1, a2] = p.armF ?? [6, 10];
  const r1 = (a1 * Math.PI) / 180;
  const r2 = ((a1 + a2) * Math.PI) / 180;
  const s = c.s ?? 1;
  const f = c.facing ?? 1;
  const lx = 18 + 70 * Math.sin(r1) + 62 * Math.sin(r2);
  const ly = -282 + 70 * Math.cos(r1) + 62 * Math.cos(r2) + (p.bob ?? 0);
  const dx = Math.sin(r2) * f;
  const dy = Math.cos(r2);
  return { x: c.x + f * s * lx, y: c.y + s * ly, dir: (Math.atan2(dy, dx) * 180) / Math.PI };
};

export const Cast: React.FC<{ chars: Ch[]; only?: (c: Ch) => boolean }> = ({ chars, only }) => (
  <g>
    {chars
      .filter((c) => (only ? only(c) : true))
      .map(({ key, ...c }) => (
        <Figure key={key} {...c} />
      ))}
  </g>
);


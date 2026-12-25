import React from "react";
import { Figure, FigureProps, INK, Pose, gait } from "../reel/Characters";
import { clamp, easeIn, easeInOut, inv, lerp, wobble } from "../reel/math";
import { CELLAR, FUSE_X, KTABLE_X, STOVE_X, WIN_X, X_BACK, X_FRONT } from "./House";
import { EV, LE, LS, S, Spk, mouthOf } from "./time";

export const CS = 0.85; // character scale
export const ZINA_X = -190;

/* ------------------------------------------------------------------ items */
const Hammer = () => (
  <g transform="rotate(90)">
    <rect x={-6} y={-10} width={12} height={70} fill="#a0703a" stroke={INK} strokeWidth={4} />
    <rect x={-26} y={50} width={52} height={24} rx={4} fill="#777" stroke={INK} strokeWidth={4} />
  </g>
);
const Plate = () => (
  <g transform="rotate(120) translate(10 -14)">
    <ellipse cx={20} cy={0} rx={64} ry={13} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M-24 -8 Q -20 -34 2 -36 Q 24 -34 28 -8 Z" fill="#e0a050" stroke={INK} strokeWidth={4} />
    <path d="M14 -10 Q 18 -38 40 -40 Q 62 -38 66 -10 Z" fill="#e8b060" stroke={INK} strokeWidth={4} />
  </g>
);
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
const Kettle = () => (
  <g transform="rotate(120) translate(30 30)">
    <path d="M-40 30 Q -46 -30 0 -36 Q 46 -30 40 30 Z" fill="#e0352f" stroke={INK} strokeWidth={4} />
    <path d="M36 0 q 34 -6 44 -30" fill="none" stroke={INK} strokeWidth={7} />
  </g>
);
const Cup = () => (
  <g transform="rotate(-100)">
    <path d="M-20 0 L-16 -38 L16 -38 L20 0 Z" fill="#fff" stroke={INK} strokeWidth={4} />
  </g>
);
const Walkie = () => (
  <g>
    <rect x={-16} y={-8} width={32} height={54} rx={6} fill="#2a2a2a" stroke={INK} strokeWidth={4} />
    <path d="M8 -8 L10 -50" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <circle cx={10} cy={-52} r={6} fill="#ff3b3b" />
  </g>
);
const Tape = () => <circle cx={0} cy={20} r={22} fill="#c8c8d0" stroke={INK} strokeWidth={5} />;
const Rope = () => <path d="M0 0 Q 30 40 80 30" stroke="#c8a060" strokeWidth={6} fill="none" />;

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
  drink: { armF: [110, 120] } as Pose,
  radio: { armF: [120, 118], mouth: "grin", brows: "angry" } as Pose,
  fist: { armF: [150, 110], brows: "angry", mouth: "flat" } as Pose,
  thumbs: { armF: [120, 80], mouth: "grin", brows: "up" } as Pose,
};
const merge = (...ps: Pose[]): Pose => Object.assign({}, ...ps);

export type Ch = FigureProps & { spk?: Spk; key: string; draw?: boolean };

/** Walking between two spots. */
const walkSeg = (t: number, t0: number, t1: number, x0: number, x1: number, run = 0) => {
  const k = inv(t0, t1, t);
  const x = lerp(x0, x1, run > 0.5 ? k : easeInOut(k));
  const moving = t > t0 && t < t1;
  const phase = (Math.abs(x - x0) / (run > 0.5 ? 70 : 55)) * 1;
  return { x, moving, pose: moving ? gait(phase, 1, run) : {}, facing: (x1 >= x0 ? 1 : -1) as 1 | -1 };
};

const talk = (spk: Spk, t: number, base: Pose): Pose => {
  const m = mouthOf(spk, t);
  if (m === 0) return base;
  return { ...base, mouth: m >= 2 ? "o" : m === 1 ? "shh" : "flat" };
};
const blinkAt = (t: number, seed: number) => {
  const p = (t + seed * 1.7) % 3.7;
  return p < 0.12 ? 1 : 0;
};
const startle = (t: number, t0: number) => (t > t0 && t < t0 + 0.6 ? 1 - Math.abs(wobble(t, t0, 4, 5)) * 0.25 : 1);

/* ---------------------------------------------------------------- the cast */
const SOFA_SEAT = -120;
const CHAIR_SEAT = -110;
const sitY = (seat: number) => seat + 170 * CS * 0.62;

export const castAt = (t: number): Ch[] => {
  const out: Ch[] = [];
  const scare = EV.windowScare;

  /* ---------------- МИХАЛЫЧ (old) */
  {
    let x = -1440;
    let y = 0;
    let f: 1 | -1 = -1;
    let pose: Pose = P.stand;
    let item: React.ReactNode = null;
    if (t < S.knock) {
      if (t < LE("m1") + 0.2) {
        pose = merge({ armF: [110 + 40 * Math.sin(t * 9), 50] });
        item = <Hammer />;
        if (t > LS("m1") + 1.2) f = 1;
        if (t > LS("m1") + 1.2) pose = merge(P.hold);
      } else {
        x = -1300;
        f = 1;
      }
    } else if (t < S.backdoor) {
      x = -1420;
      f = -1;
      pose = t > LS("m2") - 0.1 && t < LE("m2") ? P.shout : merge(P.stand, { brows: "angry", mouth: "flat" });
      if (t > LS("b2")) {
        x = lerp(-1420, -1300, easeInOut(inv(LS("b2"), LS("b2") + 1, t)));
        pose = merge(P.stand, { brows: "worried", mouth: "worried" });
      }
    } else if (t < S.suspect) {
      x = -1250;
      f = 1;
      pose = merge(P.stand, { brows: "worried" });
    } else if (t < S.dark) {
      x = -560;
      f = 1;
      y = sitY(CHAIR_SEAT);
      pose = merge(P.sit, { brows: "angry" });
      if (t > LS("m3") - 0.3) {
        y = 0;
        pose = merge(P.shout);
      }
    } else if (t < S.tea) {
      if (t < EV.tieUp) {
        x = -560;
        y = sitY(CHAIR_SEAT);
        pose = merge(P.sit, { headTilt: 22, blink: 1, mouth: "flat" });
        if (t > EV.genOff + 0.3) pose = merge(P.sit, { brows: "worried", mouth: "o" });
      } else {
        x = -760;
        f = 1;
        pose = merge(P.hold, { brows: "angry" });
        item = <Tape />;
      }
    } else if (t < S.trap) {
      x = KTABLE_X + 150;
      f = -1;
      y = sitY(CHAIR_SEAT);
      const dr = inv(EV.drowsy, EV.drowsy + 1.4, t);
      pose = t < EV.drowsy ? merge(P.sit, P.drink) : merge(P.sit, { headTilt: 28 * dr, blink: dr > 0.5 ? 1 : 0, mouth: "flat" });
      item = t < EV.drowsy ? <Cup /> : null;
    } else if (t < S.dawn) {
      const enter = LS("m4") - 0.4;
      x = t < enter ? -300 : lerp(-300, -760, easeInOut(inv(enter, enter + 0.5, t)));
      f = -1;
      pose = merge(P.hold, { brows: "angry", mouth: "grin" });
      item = <Rope />;
      if (t > EV.rope) pose = merge({ armF: [60, 20], lean: -14, brows: "angry", mouth: "grin" });
      if (t > EV.hatchShut + 0.3) {
        x = -1000;
        pose = merge(P.stand, { mouth: "grin", brows: "up" });
        item = null;
      }
    } else {
      x = -780;
      f = -1;
      pose = merge(P.stand, { mouth: "smile" });
      if (t > LS("m5") && t < LE("m5") + 0.6) pose = merge(P.thumbs, { blink: t > LE("m5") - 0.3 ? 1 : 0 });
    }
    pose = talk("mikh", t, { blink: blinkAt(t, 1), ...pose });
    out.push({ key: "mikh", x, y, s: CS, facing: f, style: "old", pose, t, handItem: item });
  }

  /* ---------------- ГОША (beanie) */
  {
    let x = 330;
    let y = sitY(SOFA_SEAT);
    let f: 1 | -1 = -1;
    let pose: Pose = merge(P.sit, P.phone);
    let item: React.ReactNode = <Phone />;
    if (t < S.knock) {
      if (t > LS("g1") && t < LE("g1") + 0.3) pose = merge(P.sit, { armF: [140, 40], mouth: "grin", brows: "up" });
    } else if (t < S.suspect) {
      x = 330;
      y = 0;
      pose = merge(P.scared);
      item = null;
    } else if (t < S.dark) {
      x = 300;
      y = 0;
      f = -1;
      pose = merge(P.stand, { brows: "worried", mouth: "worried" });
      item = null;
      if (t > LS("g2") - 0.2 && t < LE("x3")) pose = merge(P.point);
    } else if (t < S.tea) {
      if (t < EV.tieUp) {
        x = FUSE_X + 40;
        y = 0;
        f = -1;
        pose = t < EV.genOff ? merge({ armF: [120, 40], look: 0.9, lookY: -0.6 }) : merge(P.phone);
        item = t < EV.genOff ? null : <Phone glow />;
        if (t > EV.gosha) {
          f = 1;
          pose = merge(P.scared, { mouth: "worried" });
          item = null;
        }
      } else {
        x = -560;
        y = sitY(CHAIR_SEAT);
        f = 1;
        pose = merge(P.sit, { tied: true, armF: [-10, 10], armB: [-10, 10], brows: "worried", mouth: "worried" });
        item = null;
      }
    } else {
      x = -560;
      y = sitY(CHAIR_SEAT);
      f = 1;
      pose = merge(P.sit, { tied: true, armF: [-10, 10], armB: [-10, 10], brows: "angry", mouth: "flat" });
      item = null;
    }
    pose = talk("gosha", t, { blink: blinkAt(t, 2), ...pose });
    out.push({ key: "gosha", x, y, s: CS, facing: f, style: "beanie", pose, t, handItem: item });
  }

  /* ---------------- ТЁТЯ ЗИНА (granny) */
  {
    let x = ZINA_X;
    const y = 0;
    let f: 1 | -1 = 1;
    let pose: Pose = merge(P.hold, { antenna: true });
    let item: React.ReactNode = <Plate />;
    let draw = true;
    if (t < S.knock) {
      // intro with pies
    } else if (t < S.suspect) {
      pose = merge(P.scared, { antenna: true });
      item = null;
    } else if (t < S.dark) {
      x = -360;
      pose = merge(P.stand, { antenna: true, armF: [40, 90], armB: [40, 90], brows: "worried" });
      item = null;
    } else if (t < S.tea) {
      draw = false;
    } else if (t < S.trap) {
      x = STOVE_X - 40;
      f = 1;
      pose = merge(P.hold, { antenna: true, mouth: "smile" });
      item = <Kettle />;
      if (t > EV.drowsy) {
        f = -1;
        item = null;
        pose = merge(P.stand, { antenna: true, mouth: "smile" });
      }
      if (t > EV.evil - 0.2) pose = merge(P.stand, { antenna: true, mouth: "grin", brows: "angry", look: 1 });
      if (t > LS("z4") - 0.2) {
        pose = merge(P.radio, { antenna: false });
        item = <Walkie />;
      }
      if (t > EV.zinaRun) {
        const w = walkSeg(t, EV.zinaRun, S.trap, STOVE_X - 40, 300, 1);
        x = w.x;
        f = -1;
        pose = merge(w.pose, { mouth: "grin", brows: "angry" });
        item = null;
      }
    } else if (t < S.dawn) {
      x = t < EV.doorBurst ? -1450 : -1330;
      f = 1;
      pose = merge(P.cheer, { mouth: "grin", brows: "angry" });
      item = null;
      if (t > EV.fall) {
        const k = inv(EV.fall, EV.fall + 0.45, t);
        const yy = Math.min(CELLAR, easeIn(k) * CELLAR);
        out.push({ key: "zina", x: x + 10, y: yy, s: CS, facing: f, style: "granny", pose: merge(P.scared, { mouth: "o" }), t, rot: k < 1 ? k * 40 : 80 });
        draw = false;
      }
    } else {
      // in the cellar
      out.push({ key: "zina", x: -1340, y: CELLAR, s: CS, facing: 1, style: "granny", pose: merge(P.fist, { mouth: "worried" }), t });
      draw = false;
    }
    if (draw) {
      pose = talk("zina", t, { blink: blinkAt(t, 3), ...pose });
      out.push({ key: "zina", x, y, s: CS, facing: f, style: "granny", pose, t, handItem: item });
    }
  }

  /* ---------------- ЛЕНА (ponytail) */
  {
    let x = WIN_X - 40;
    let y = 0;
    let f: 1 | -1 = -1;
    let pose: Pose = merge(P.stand, { look: 1, lookY: -0.3 });
    if (t < S.knock) {
      if (t > LS("l1") - 0.2) pose = merge({ armF: [100, 30], brows: "angry" });
    } else if (t < S.backdoor) {
      x = WIN_X + 150;
      pose = merge(P.scared);
      if (t > scare) pose = merge(P.scared, { squash: startle(t, scare) });
    } else if (t < S.suspect) {
      const w = walkSeg(t, LE("x2") - 0.3, LE("x2") + 0.5, 600, 1420, 1);
      x = t < LE("x2") - 0.3 ? 600 : w.x;
      f = 1;
      pose = w.moving ? w.pose : merge({ armF: [90, 60], look: 1, lookY: 0.4 });
      if (t > EV.traitorWord - 0.3) {
        f = -1;
        pose = merge(P.stand, { brows: "angry", mouth: "flat" });
      }
    } else if (t < S.dark) {
      x = 530;
      f = -1;
      pose = merge(P.stand, { brows: "worried", armF: [40, 100] });
    } else if (t < S.tea) {
      if (t < EV.tieUp) {
        x = 560;
        y = sitY(SOFA_SEAT);
        pose = merge(P.sit, { headTilt: 18, blink: 1, mouth: "flat" });
        if (t > EV.genOff + 0.2) pose = merge(P.sit, P.scared);
      } else {
        x = -260;
        f = -1;
        pose = merge(P.stand, { brows: "angry", armF: [40, 100], armB: [40, 100] });
      }
    } else if (t < S.trap) {
      const w = walkSeg(t, EV.pills - 1.6, EV.pills - 0.4, 560, 780, 0);
      x = t < EV.pills - 1.6 ? 560 : w.x;
      f = 1;
      pose = w.moving ? w.pose : merge(P.stand, { look: 1, lookY: -0.8 });
      if (t > LS("l3") - 0.1) pose = merge(P.point, { brows: "worried" });
      if (t > EV.evil) pose = merge(P.scared);
    } else if (t < S.dawn) {
      x = -600;
      f = -1;
      pose = merge(P.stand, { brows: "worried", mouth: "worried" });
      if (t > EV.hatchShut) pose = merge(P.cheer);
    } else {
      x = -1150;
      f = 1;
      pose = merge(P.stand, { mouth: "smile" });
    }
    pose = talk("lena", t, { blink: blinkAt(t, 4), ...pose });
    out.push({ key: "lena", x, y, s: CS * 0.96, facing: f, style: "ponytail", pose, t });
  }

  /* ---------------- МАКС (cap) */
  {
    let x = -540;
    let y = 0;
    let f: 1 | -1 = 1;
    let pose: Pose = P.stand;
    let item: React.ReactNode = null;
    if (t < S.knock) {
      if (t > LS("x1") - 0.1) pose = merge(P.thumbs);
    } else if (t < S.backdoor) {
      x = -600;
      f = -1;
      pose = merge(P.scared);
      if (t > scare) {
        f = 1;
        pose = merge(P.scared, { squash: startle(t, scare) });
      }
    } else if (t < S.suspect) {
      const w = walkSeg(t, S.backdoor, EV.doorSlam - 0.15, 700, X_BACK - 120, 1);
      x = w.x;
      f = 1;
      pose = w.moving ? w.pose : merge({ armF: [95, 0], lean: 10, brows: "angry" });
      if (t > EV.doorSlam + 0.25) {
        f = -1;
        pose = merge(P.shout);
      }
      if (t > LE("x2") + 0.2) {
        x = 1240;
        pose = merge(P.stand, { brows: "worried" });
      }
      if (t > EV.traitorWord) pose = merge(P.scared, { mouth: "o" });
    } else if (t < S.dark) {
      x = -60;
      f = 1;
      pose = merge(P.stand, { brows: "worried" });
      if (t > LS("x3") - 0.1 && t < LE("x3") + 0.5) pose = merge(P.shrug, { brows: "angry" });
    } else if (t < S.tea) {
      if (t < EV.torchOn) {
        x = 320;
        y = sitY(SOFA_SEAT);
        pose = merge(P.sit, { headTilt: -14, blink: 1, mouth: "flat" });
        if (t > EV.genOff + 0.25) pose = merge(P.sit, P.scared);
      } else if (t < EV.tieUp) {
        const w = walkSeg(t, EV.torchOn + 0.3, EV.gosha, 320, FUSE_X + 280, 0);
        x = w.x;
        f = -1;
        pose = merge(w.pose, P.torch);
        item = <Torch />;
      } else {
        x = -420;
        f = -1;
        pose = merge(P.stand, { brows: "angry", armF: [60, 100], armB: [60, 100] });
      }
    } else if (t < S.trap) {
      x = KTABLE_X - 150;
      f = 1;
      y = sitY(CHAIR_SEAT);
      const dr = inv(EV.drowsy, EV.drowsy + 1.2, t);
      pose = t < EV.drowsy ? merge(P.sit, P.drink) : merge(P.sit, { headTilt: 32 * dr, blink: dr > 0.4 ? 1 : 0, mouth: "flat" });
      item = t < EV.drowsy ? <Cup /> : null;
    } else if (t < S.dawn) {
      const enter = EV.hatchShut + 0.2;
      const w = walkSeg(t, enter, enter + 0.9, -200, -840, 1);
      x = t < enter ? -200 : w.x;
      f = -1;
      pose = w.moving ? w.pose : merge(P.stand, { brows: "up", mouth: "o", blink: t < enter ? 1 : 0 });
      if (t > enter + 1.5) pose = merge(P.cheer);
    } else {
      x = -900;
      f = 1;
      pose = merge(P.stand, { mouth: "smile", brows: "up" });
    }
    pose = talk("max", t, { blink: blinkAt(t, 5), ...pose });
    out.push({ key: "max", x, y, s: CS, facing: f, style: "cap", pose, t, handItem: item });
  }

  /* ---------------- БАНДА */
  const bandana = (c: string): Pose => ({ cloth: true, clothColor: c, brows: "angry" });
  const gang: [string, "boss" | "thug", string][] = [
    ["boss", "boss", "#d02a2a"],
    ["thug1", "thug", "#5a5a6a"],
    ["thug2", "thug", "#3a6a5a"],
  ];
  gang.forEach(([key, style, col], i) => {
    let x = -1750 - i * 170;
    let y = 0;
    const f: 1 | -1 = 1;
    let pose: Pose = merge({ armF: [70 + 12 * Math.sin(t * 1.3 + i), 20] }, bandana(col));
    let item: React.ReactNode = i > 0 ? <Torch /> : null;
    let rot = 0;
    let draw = t > S.knock - 1 && t < S.backdoor;
    if (i === 0 && t < S.backdoor) {
      const knocking = t > EV.knock && t < EV.knock + 0.9;
      pose = merge({ armF: [100 + (knocking ? 30 * Math.sin(t * 40) : 0), 70] }, bandana(col));
      if (t > LS("b2")) pose = merge({ armF: [40, 20] }, bandana(col), { lean: -4 });
    }
    if (t >= S.trap && t < S.dawn + 30) {
      draw = true;
      const spots = [-1240, -1130, -1030];
      const t0 = EV.doorBurst + 0.05 + i * 0.12;
      const w = walkSeg(t, t0, t0 + 0.7, X_FRONT - 260 - i * 160, spots[i], 1);
      x = w.x;
      pose = merge(w.moving ? w.pose : i === 0 ? merge(P.cheer) : { armF: [80, 10] }, bandana(col));
      if (i === 0 && t > LS("b4") && t < LE("b4") + 0.3) pose = merge({ armF: [120, 70], armB: [120, 70] }, bandana(col));
      if (t > EV.fall) {
        const k = inv(EV.fall + i * 0.05, EV.fall + 0.45 + i * 0.05, t);
        y = Math.min(CELLAR, easeIn(k) * CELLAR);
        rot = k < 1 ? (i % 2 ? -1 : 1) * k * 50 : 0;
        pose = merge(P.scared, bandana(col));
        item = null;
        if (k >= 1) {
          y = CELLAR;
          x = spots[i] + (i - 1) * 20;
          pose = merge(i === 0 ? P.fist : P.shrug, bandana(col));
        }
      }
      if (t < EV.doorBurst) draw = false;
    }
    if (draw) out.push({ key, x, y, s: CS * (i === 0 ? 1.06 : 0.98), facing: f, style, pose: { blink: blinkAt(t, 6 + i), ...pose }, t, handItem: item, rot });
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

/** The thug's arm sneaking through the back door. */
export const SneakArm: React.FC<{ t: number }> = ({ t }) => {
  if (t < EV.handIn || t > EV.doorSlam + 0.35) return null;
  const k = t < EV.doorSlam ? easeInOut(inv(EV.handIn, EV.handIn + 0.5, t)) : 1 - inv(EV.doorSlam, EV.doorSlam + 0.25, t);
  const x = X_BACK + 40 - k * 170;
  return (
    <g>
      <rect x={x} y={-282} width={220} height={40} rx={18} fill="#2a2a34" stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={-262} r={24} fill="#c49070" stroke={INK} strokeWidth={5} />
      <path d={`M${x - 20} -276 l-22 -8 M${x - 22} -262 l-26 0 M${x - 20} -248 l-22 8`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** The boss's face at the boarded window (drawn inside the window clip). */
export const WindowFace: React.FC<{ t: number }> = ({ t }) => {
  const t0 = EV.windowScare;
  if (t < t0 - 0.05 || t > t0 + 1.3) return null;
  const k = clamp((t - t0) / 0.12);
  return (
    <g transform={`translate(${WIN_X - 30} ${70 + (1 - k) * 200})`}>
      <Figure x={0} y={0} s={1.05} facing={-1} style="boss" pose={{ cloth: true, clothColor: "#d02a2a", brows: "angry", look: 1 }} t={t} shadow={false} />
      <circle cx={30} cy={-400} r={220} fill="#fff6c8" opacity={0.12} />
    </g>
  );
};


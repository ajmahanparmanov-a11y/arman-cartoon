import { clamp, colorKeys, easeInOut, inv, lerp, numKeys } from "./math";

/** Time of day: the whole reel is one day of a survivor, outbreak → day → night → dawn. */
export const skyTop = (t: number) =>
  colorKeys(
    [
      [0, "#16040c"],
      [7.6, "#3a0c18"],
      [8.15, "#86bfe2"],
      [38.4, "#8cc6e6"],
      [43.6, "#3b2f6e"],
      [49.6, "#111233"],
      [50.4, "#050818"],
      [62.6, "#060a1e"],
      [66, "#33407e"],
      [67.8, "#5d8fd0"],
      [70, "#6fb0e6"],
    ],
    t,
  );

export const skyBot = (t: number) =>
  colorKeys(
    [
      [0, "#7a1418"],
      [7.6, "#d23a2a"],
      [8.15, "#f2ecc6"],
      [38.4, "#f4ecc4"],
      [43.6, "#ff8c4a"],
      [49.6, "#7a3f7e"],
      [50.4, "#1a2452"],
      [62.6, "#1a2452"],
      [66, "#ff9e6a"],
      [67.8, "#ffc98a"],
      [70, "#ffe2a6"],
    ],
    t,
  );

/** Multiply tint applied to the world layers. */
export const worldTint = (t: number) =>
  colorKeys(
    [
      [0, "#ff9c8c"],
      [7.6, "#ffb3a3"],
      [8.15, "#ffffff"],
      [38.4, "#ffffff"],
      [43.6, "#ffc49c"],
      [49.6, "#6f74b4"],
      [50.4, "#5462a6"],
      [62.6, "#5462a6"],
      [66, "#ffc7b0"],
      [67.8, "#ffe9d8"],
      [70, "#fff6ec"],
    ],
    t,
  );

/** 0 = day, 1 = deep night. */
export const night = (t: number) =>
  numKeys(
    [
      [0, 0.25],
      [7.6, 0.25],
      [8.15, 0],
      [42, 0],
      [49.6, 0.75],
      [50.4, 1],
      [62.6, 1],
      [66.5, 0],
    ],
    t,
  );

export type Sun = { x: number; y: number; r: number; color: string; glow: string; moon: number; visible: number };

export const sun = (t: number): Sun => {
  if (t < 8) {
    return { x: 560, y: 1000, r: 210, color: "#ff5a3c", glow: "#ff2a1a", moon: 0, visible: 1 };
  }
  if (t < 38) {
    return { x: 840, y: 330, r: 90, color: "#fff6c8", glow: "#fff1a0", moon: 0, visible: 1 };
  }
  if (t < 50) {
    const k = easeInOut(inv(38.4, 43.8, t));
    const x = lerp(840, 170, k);
    const y = 330 + Math.sin(k * Math.PI * 0.5) * 900;
    const set = inv(43.8, 46, t);
    return {
      x,
      y: y + set * 400,
      r: lerp(90, 150, k),
      color: k > 0.5 ? "#ffb26b" : "#fff2b8",
      glow: "#ff9a4a",
      moon: 0,
      visible: 1 - set,
    };
  }
  if (t < 62.6) {
    return { x: 540, y: 1600, r: 1, color: "#000000", glow: "#000000", moon: 0, visible: 0 };
  }
  const k = easeInOut(inv(63.6, 67.6, t));
  const k2 = easeInOut(inv(68, 76, t));
  return {
    x: 540,
    y: lerp(1450, 960, k) - k2 * 120,
    r: lerp(170, 140, k),
    color: "#ffd36b",
    glow: "#ffa54a",
    moon: 0,
    visible: clamp(inv(63, 64.5, t)),
  };
};

export const moon = (t: number) => {
  const rise = easeInOut(inv(49, 52, t));
  const set = easeInOut(inv(62.4, 65, t));
  return { x: 800 - set * 120, y: lerp(760, 330, rise) + set * 500, r: 82, visible: rise * (1 - set) };
};

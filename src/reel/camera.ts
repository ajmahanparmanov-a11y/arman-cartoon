import {
  FPS,
  INTRO,
  N_RULES,
  TOTAL_SEC,
  clamp,
  easeInOut,
  monotone,
  sceneAt,
  sceneDur,
  sceneStart,
  stationX,
  wobble,
} from "./math";

/** Camera keyframes: slow drift through every station, fast whip pans between them. */
const xKeys: [number, number][] = [];
xKeys.push([0, -130]);
xKeys.push([INTRO - 0.35, 150]);
for (let i = 1; i <= N_RULES + 1; i++) {
  const s = sceneStart(i);
  const d = sceneDur(i);
  const X = stationX(i);
  xKeys.push([s + 0.25, X - 90]);
  if (i <= N_RULES) xKeys.push([s + d - 0.35, X + 90]);
  else xKeys.push([TOTAL_SEC, X + 70]);
}
const xCurve = monotone(xKeys);

export const camX = (t: number) => xCurve(t);
/** Camera horizontal velocity, world px per frame. */
export const camVX = (t: number) => (camX(t + 0.5 / FPS) - camX(t - 0.5 / FPS));

/** Vertical camera: negative = looking up into the sky. */
export const camY = (t: number) => {
  const o = sceneStart(N_RULES + 1);
  if (t < INTRO) {
    const k = easeInOut(clamp((t - 0.6) / 2.8));
    return -1050 * (1 - k);
  }
  if (t > o + 2.6) {
    const k = easeInOut(clamp((t - o - 2.6) / 5));
    return -380 * k;
  }
  return 0;
};

export const camZoom = (t: number) => {
  const i = sceneAt(t);
  const s = sceneStart(i);
  const d = sceneDur(i);
  const local = t - s;
  let z = 1 + 0.06 * clamp(local / d);
  if (i >= 1 && i <= N_RULES) z += 0.035 * Math.exp(-6 * Math.max(0, local - 0.05)) * (local > 0.05 ? 1 : 0);
  if (i === 4) z += 0.12 * easeInOut(clamp((local - 0.8) / 1.2)) * (1 - easeInOut(clamp((local - 4.9) / 0.6)));
  if (i === N_RULES + 1) z = 1.04 - 0.08 * easeInOut(clamp((local - 2.5) / 5.5));
  return z;
};

export const camRot = (t: number) => {
  const v = camVX(t);
  return clamp(v * 0.022, -3.2, 3.2) + Math.sin(t * 0.9) * 0.35;
};

/** Screen shake (x, y) in px for impacts. */
export const camShake = (t: number): [number, number] => {
  const i = sceneAt(t);
  const local = t - sceneStart(i);
  let y = 0;
  let x = 0;
  if (i >= 1 && i <= N_RULES) y += 12 * wobble(local, 0.05, 9, 7);
  if (i === 0) {
    y += 14 * wobble(local, 1.0, 9, 7) + 10 * wobble(local, 2.5, 9, 7) + 18 * wobble(local, 4.0, 11, 5);
  }
  if (i === 1) x += 9 * wobble(local, 2.3, 10, 8);
  if (i === 3) y += 10 * wobble(local, 2.0, 8, 7);
  if (i === 9) x += 7 * (wobble(local, 1.5, 12, 9) + wobble(local, 2.0, 12, 9) + wobble(local, 2.5, 12, 9));
  if (i === N_RULES + 1) y += 10 * wobble(local, 0.6, 9, 7);
  return [x, y];
};

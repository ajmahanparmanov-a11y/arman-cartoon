import tl from "./timeline.json";
export const TL = tl;
export const SC = tl.scenes;
export const BEAT = tl.beat;
export const V = tl.voice;
/** Абсолютное время i-го слова реплики */
export const word = (k: keyof typeof V, i: number) => V[k].at + (V[k].words[i][1] as number);

/** Печать первого промта: общая для начала и конца, чтобы петля сошлась */
export const hookText = (t: number) => "сделай крутое видео".slice(0, Math.max(0, Math.floor(Math.min(1, (t + 1) / 3.2) * 19)));

export const C = {
  ink: "#1D1230", orange: "#FF7A1F", dark: "#D4430C", cream: "#FFEBD2", red: "#E8264F", pink: "#FF8FB8",
  blue: "#2F5BF2", sky: "#6FD3FF", yellow: "#FFCB1F", violet: "#7A3FF2", green: "#12B886", white: "#FFFFFF",
  grey: "#B9B9C3", teal: "#19D3C5",
};
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const inOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const outC = (p: number) => 1 - Math.pow(1 - p, 3);
export const outExpo = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
export const inC = (p: number) => p * p * p;
export const back = (p: number, s = 2.2) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
export const pr = (t: number, a: number, d: number, e: (p: number) => number = (p) => p) => e(clamp((t - a) / d));
/** Появление с перелётом */
export const pop = (t: number, a: number, d = 0.35, s = 2.6) => (t <= a ? 0 : back(clamp((t - a) / d), s));
/** Затухающее колебание после удара */
export const wob = (t: number, a: number, f = 4, k = 6) => (t < a ? 0 : Math.exp(-k * (t - a)) * Math.sin((t - a) * f * Math.PI * 2));
export const hit = (t: number, a: number, k = 8) => (t < a ? 0 : Math.exp(-k * (t - a)));
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const mix = (a: string, b: string, p: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return "#" + x.map((v, i) => Math.round(lerp(v, y[i], clamp(p))).toString(16).padStart(2, "0")).join("");
};
/** Плавная кривая по ключам [время, значение] */
export const keys = (t: number, ks: [number, number][], e = inOut) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], e((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
};

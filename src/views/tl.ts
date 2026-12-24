import tl from "./timeline.json";
export const SC = tl.scenes;
export const BEAT = tl.beat;
export const V = tl.voice;
export const word = (k: keyof typeof V, i: number) => V[k].at + (V[k].words[i][1] as number);

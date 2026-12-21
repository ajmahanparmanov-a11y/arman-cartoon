import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const faces: [string, string, string][] = [
  ["Rubik", "rubik-cyrillic-700-normal.woff2", "700"],
  ["Rubik", "rubik-latin-700-normal.woff2", "700"],
  ["Rubik", "rubik-cyrillic-900-normal.woff2", "900"],
  ["Rubik", "rubik-latin-900-normal.woff2", "900"],
  ["Rubik Wet Paint", "rubik-wet-paint-cyrillic-400-normal.woff2", "400"],
  ["Rubik Wet Paint", "rubik-wet-paint-latin-400-normal.woff2", "400"],
];

export const fontsReady = Promise.all(
  faces.map(([family, file, weight]) => loadFont({ family, url: staticFile(`fonts/${file}`), weight })),
);

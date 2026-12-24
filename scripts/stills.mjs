// Usage: [COMP=<composition id>] node scripts/stills.mjs outDir scale t1 t2 ...  (times in seconds)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, scale, ...times] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const candidate = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = fs.existsSync(candidate) ? candidate : undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? "ZombieReelSilent", browserExecutable });
for (const ts of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(ts) * composition.fps));
  const output = path.join(outDir, `f_${String(frame).padStart(5, "0")}.jpg`);
  await renderStill({ serveUrl, composition, frame, output, scale: parseFloat(scale), imageFormat: "jpeg", jpegQuality: 85, browserExecutable });
  console.log(output);
}

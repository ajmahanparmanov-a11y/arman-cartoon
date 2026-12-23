// node tools/shots.mjs out.png 6 0.5 1.2 3.4 ...  — контактный лист кадров по секундам (COMP=Views300 для другого ролика)
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "child_process"; import { mkdtempSync } from "fs"; import { tmpdir } from "os"; import path from "path";
const [out, cols, ...ts] = process.argv.slice(2), exe = process.env.CHROME ?? "/opt/pw-browsers/chromium";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") }), inputProps = { audio: false };
const br = await openBrowser("chrome", { browserExecutable: exe }), dir = mkdtempSync(path.join(tmpdir(), "shots-"));
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? "Reel", inputProps, puppeteerInstance: br }); let i = 0;
const work = async () => { while (i < ts.length) { const k = i++; await renderStill({ serveUrl, composition, inputProps, puppeteerInstance: br, frame: Math.min(composition.durationInFrames - 1, Math.round(+ts[k] * 60)), scale: 0.4, imageFormat: "png", output: `${dir}/${String(k).padStart(3, "0")}.png`, browserExecutable: exe }); } };
await Promise.all([work(), work(), work(), work()]); await br.close({ silent: true });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/%03d.png`, "-vf", `tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6:color=white`, "-frames:v", "1", out]);
process.exit(0);

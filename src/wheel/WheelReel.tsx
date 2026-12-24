import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, inOut, keys, outExpo, pr } from "../reel/lib";
import { Defs } from "../reel/material";
import { At, useFonts } from "../reel/Reel";
import { wipe, WipeEdge } from "../reel/scenes1";
import { makeCaptions } from "../reel/ui";
import { Hud } from "./parts";
import { Cta, Fact, Mask, Night, Plague, Port, Rule, Sacks, Spin, T, Win } from "./scenes";
import { SC, V, word } from "./tl";

export const WHEEL_SECONDS = SC.end;
const Captions = makeCaptions(V);
const E = 1e9;
export const WheelReel: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  useFonts();
  const t = useCurrentFrame() / useVideoConfig().fps;
  const tr = (at: number) => pr(t, at - 0.14, 0.28, inOut), mb = (p: number) => (p > 0 && p < 1 ? `blur(${Math.sin(p * Math.PI) * 14}px)` : undefined);
  const wa = tr(SC.a), wb = tr(SC.b), wc = tr(SC.c), wd = tr(SC.d), wf = tr(SC.fact), punch = (a: number) => `scale(${1 + 0.35 * (1 - outExpo(clamp((t - a) / 0.35)))})`;
  const hour = keys(t, [[SC.a, 6], [SC.b - 0.4, 9], [SC.b + 0.3, 12], [SC.c - 0.4, 15], [SC.c + 0.3, 18], [SC.d - 0.4, 21], [SC.d + 0.3, 24], [SC.win - 0.4, 28], [SC.win + 0.4, 30], [E, 30]]);
  const f = T.aFlea, r = V.c2.at, j = T.dJug;
  return <AbsoluteFill style={{ background: "#1D1230", overflow: "hidden" }}>
    <Defs seed={Math.floor(t * 12)} />
    <At on={t < SC.plague}><Spin t={t} /></At>
    <At on={t >= SC.plague && t < SC.rule}><Plague t={t} /></At>
    <At on={t >= SC.rule && t < SC.a + 0.15} style={{ transform: t < SC.rule + 0.4 ? punch(SC.rule) : undefined }}><Rule t={t} /></At>
    <At on={t >= SC.a - 0.14 && t < SC.b + 0.14} style={{ clipPath: wa < 1 ? wipe(wa) : undefined, transform: `translateX(${-wb * 1080}px)`, filter: mb(wb) }}><Port t={t} /></At>
    <WipeEdge p={t < SC.a + 0.2 ? wa : 0} />
    <At on={t >= SC.b - 0.14 && t < SC.c + 0.15} style={{ transform: `translateX(${(1 - wb) * 1080}px)`, filter: mb(wb) }}><Mask t={t} /></At>
    <At on={t >= SC.c - 0.14 && t < SC.d + 0.14} style={{ clipPath: wc < 1 ? wipe(wc) : undefined, transform: `translateX(${-wd * 1080}px)`, filter: mb(wd) }}><Sacks t={t} /></At>
    <WipeEdge p={t < SC.c + 0.2 ? wc : 0} />
    <At on={t >= SC.d - 0.14 && t < SC.win} style={{ transform: `translateX(${(1 - wd) * 1080}px)`, filter: mb(wd) }}><Night t={t} /></At>
    <At on={t >= SC.win && t < SC.fact + 0.15} style={{ transform: t < SC.win + 0.4 ? punch(SC.win) : undefined }}><Win t={t} /></At>
    <At on={t >= SC.fact - 0.14 && t < SC.cta} style={{ clipPath: wf < 1 ? wipe(wf) : undefined }}><Fact t={t} /></At>
    <WipeEdge p={t < SC.fact + 0.2 ? wf : 0} />
    <At on={t >= SC.cta}><Cta t={t} /></At>
    <Hud t={t} at={SC.a - 0.05} out={SC.fact - 0.15} hour={hour} vals={[[[0, 100], [f, 100], [f + 0.4, 70], [r, 70], [r + 0.4, 45], [word("win", 1), 45], [word("win", 1) + 0.5, 80]], [[0, 10], [T.dCough, 10], [T.dCough + 0.5, 60]], [[0, 40], [j, 40], [j + 0.6, 20]], [[0, 30], [T.cGo, 30], [T.cGo + 0.5, 60], [SC.d, 60], [SC.d + 0.6, 90]]]} />
    <Captions t={t} />
    {audio && <Audio src={staticFile("wheel-mix.m4a")} />}
  </AbsoluteFill>;
};

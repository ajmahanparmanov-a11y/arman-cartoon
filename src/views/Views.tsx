import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, inC, inOut, outExpo, pr } from "../reel/lib";
import { Defs } from "../reel/material";
import { At, useFonts } from "../reel/Reel";
import { wipe, WipeEdge } from "../reel/scenes1";
import { makeCaptions } from "../reel/ui";
import { Ban, Cta, Four, HallScene, One, Three, Two, Wall, Win } from "./scenes";
import { SC, V } from "./tl";

export const VIEWS_SECONDS = SC.end;
const Captions = makeCaptions(V);
export const Views: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  useFonts();
  const t = useCurrentFrame() / useVideoConfig().fps;
  const slam = pr(t, SC.ban - 0.16, 0.16, inC), up = pr(t, SC.hall - 0.14, 0.28, inOut), w1 = pr(t, SC.two - 0.14, 0.28, inOut), whip = pr(t, SC.three - 0.14, 0.27, inOut), w2 = pr(t, SC.four - 0.14, 0.28, inOut), side = pr(t, SC.win - 0.14, 0.27, inOut), punch = 1 + 0.35 * (1 - outExpo(clamp((t - SC.cta) / 0.35)));
  const mb = (p: number) => (p > 0 && p < 1 ? `blur(${Math.sin(p * Math.PI) * 14}px)` : undefined);
  return <AbsoluteFill style={{ background: "#1D1230", overflow: "hidden" }}>
    <Defs seed={Math.floor(t * 12)} />
    <At on={t < SC.ban}><Wall t={t} /></At>
    <At on={t >= SC.ban - 0.16 && t < SC.hall + 0.15} style={{ transform: `translateY(${(slam - 1) * 1920 - up * 1920}px)` }}><Ban t={t} /></At>
    <At on={t >= SC.hall - 0.14 && t < SC.one} style={{ transform: `translateY(${(1 - up) * 1920}px)` }}><HallScene t={t} /></At>
    <At on={t >= SC.one && t < SC.two + 0.15}><One t={t} /></At>
    <At on={t >= SC.two - 0.14 && t < SC.three + 0.14} style={{ clipPath: w1 < 1 ? wipe(w1) : undefined, transform: `translateX(${-whip * 1080}px)`, filter: mb(whip) }}><Two t={t} /></At>
    <WipeEdge p={t < SC.two + 0.2 ? w1 : 0} />
    <At on={t >= SC.three - 0.14 && t < SC.four + 0.15} style={{ transform: `translateX(${(1 - whip) * 1080}px)`, filter: mb(whip) }}><Three t={t} /></At>
    <At on={t >= SC.four - 0.14 && t < SC.win + 0.14} style={{ clipPath: w2 < 1 ? wipe(w2) : undefined, transform: `translateX(${-side * 1080}px)`, filter: mb(side) }}><Four t={t} /></At>
    <WipeEdge p={t < SC.four + 0.2 ? w2 : 0} />
    <At on={t >= SC.win - 0.14 && t < SC.cta} style={{ transform: `translateX(${(1 - side) * 1080}px)`, filter: mb(side) }}><Win t={t} /></At>
    <At on={t >= SC.cta} style={{ transform: `scale(${punch})` }}><Cta t={t} /></At>
    <Captions t={t} />
    {audio && <Audio src={staticFile("views-mix.m4a")} />}
  </AbsoluteFill>;
};

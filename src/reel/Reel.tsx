import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/dela-gothic-one/cyrillic-400.css";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/golos-text/index.css";
import "@fontsource/pixelify-sans/cyrillic-700.css";
import "@fontsource/pixelify-sans/latin-700.css";
import { clamp, inC, inOut, lerp, outExpo, pr, SC } from "./lib";
import { Defs } from "./material";
import { Boom, Code, Hero, Hook, StyleScene, wipe, WipeEdge } from "./scenes1";
import { BREAK, Crash, Cta, Format, Full, Iter, Move, Shards } from "./scenes2";
import { Captions } from "./ui";

export const REEL_SECONDS = SC.end;
export const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { Promise.all(["400 40px 'Dela Gothic One'", "900 40px 'Golos Text Variable'", "700 40px 'Golos Text Variable'", "700 40px 'Pixelify Sans'"].map((f) => document.fonts.load(f, "Жя 1a"))).then(() => continueRender(h)); }, [h]);
};
export const At: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; on: boolean }> = ({ children, style, on }) => (on ? <AbsoluteFill style={{ overflow: "hidden", ...style }}>{children}</AbsoluteFill> : null);

export const Reel: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  useFonts();
  const t = useCurrentFrame() / useVideoConfig().fps;
  const sw = pr(t, SC.boom - 0.3, 0.3, inOut), slam = pr(t, SC.code - 0.16, 0.16, inC), down = pr(t, SC.hero - 0.25, 0.3, inOut);
  const w1 = pr(t, SC.style - 0.14, 0.28, inOut), punch = 1 + 0.35 * (1 - outExpo(clamp((t - SC.move) / 0.35))), whip = pr(t, SC.crash - 0.15, 0.27, inOut), side = pr(t, SC.cta - 0.12, 0.26, inOut);
  return <AbsoluteFill style={{ background: "#1D1230", overflow: "hidden" }}>
    <Defs seed={Math.floor(t * 12)} />
    <At on={t < SC.boom + 0.01} style={{ transform: `translateY(${-sw * 1920}px)` }}><Hook t={t} /></At>
    <At on={t >= SC.boom - 0.3 && t < SC.code} style={{ transform: `translateY(${(1 - sw) * 1920}px)` }}><Boom t={t} /></At>
    <At on={t >= SC.code - 0.16 && t < SC.hero + 0.06} style={{ transform: `translateY(${(slam - 1) * 1920 - down * 1920}px)` }}><Code t={t} /></At>
    <At on={t >= SC.hero - 0.25 && t < SC.style + 0.16} style={{ transform: `translateY(${(1 - down) * 1920}px)` }}><Hero t={t} /></At>
    <At on={t >= SC.style - 0.14 && t < SC.move} style={{ clipPath: w1 < 1 ? wipe(w1) : undefined }}><StyleScene t={t} /></At>
    <WipeEdge p={t < SC.style + 0.2 ? w1 : 0} />
    <At on={t >= SC.move && t < SC.crash + 0.12} style={{ transform: `translateX(${-whip * 1080}px) scale(${punch})`, filter: whip > 0 && whip < 1 ? `blur(${Math.sin(whip * Math.PI) * 14}px)` : undefined }}><Move t={t} /></At>
    <At on={t >= SC.crash - 0.15 && t < BREAK} style={{ transform: `translateX(${(1 - whip) * 1080}px)`, filter: whip < 1 ? `blur(${Math.sin(whip * Math.PI) * 14}px)` : undefined }}><Crash t={t} /></At>
    <At on={t >= BREAK && t < SC.full}><Format t={t} /></At>
    <At on={t >= BREAK && t < BREAK + 1.3}><Shards t={t} /></At>
    <At on={t >= SC.iter - 0.22 && t < SC.cta + 0.15}><Iter t={t} /></At>
    <At on={t >= SC.full && t < SC.iter + 0.02} style={{ clipPath: t > SC.iter - 0.22 ? `inset(0 0 ${lerp(0, 100, pr(t, SC.iter - 0.22, 0.24, inC))}% 0)` : undefined }}><Full t={t} /></At>
    <At on={t >= SC.cta - 0.12} style={{ transform: `translateX(${(1 - side) * 1080}px)` }}><Cta t={t} /></At>
    <Captions t={t} />
    {audio && <Audio src={staticFile("reel-mix.m4a")} />}
  </AbsoluteFill>;
};

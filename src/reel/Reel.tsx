import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { camRot, camShake, camVX, camX, camY, camZoom } from "./camera";
import { Figure, GlowDefs } from "./Characters";
import { fontsReady } from "./fonts";
import { FPS, GROUND, N_RULES, clamp, sceneStart, stationX } from "./math";
import { Darkness, MapOverlay, Lonely, SunTrail, Vignette, darkAt } from "./Overlays";
import { Actor, friendAt, heroAt, localOf, manholeZombie, station, stationsInView } from "./scenes";
import { TextLayer } from "./TextLayer";
import { worldTint } from "./tod";
import { Cam, FarCity, Foreground, Haze, LayerFilter, MidCity, Sky, Street, layerTransform } from "./World";

const BLUR = 0.3;

export const Reel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => continueRender(handle)).catch((e) => {
      console.error(e);
      continueRender(handle);
    });
  }, [handle]);

  const [shx, shy] = camShake(t);
  const c: Cam = {
    x: camX(t),
    y: camY(t),
    zoom: camZoom(t),
    rot: camRot(t),
    shx,
    shy,
    vx: camVX(t),
    t,
    tint: worldTint(t),
  };
  const vy = camY(t + 0.5 / FPS) - camY(t - 0.5 / FPS);
  const mb = (p: number, py: number) => ({ x: Math.min(70, Math.abs(c.vx * p * c.zoom) * BLUR), y: Math.min(40, Math.abs(vy * py) * BLUR) });

  // survivors (tracked by the camera during whips)
  // each survivor gets its own motion blur from its velocity relative to the camera
  const hero = heroAt(t);
  const survivors: (Actor & { bx: number; by: number })[] = [];
  const relBlur = (at: (tt: number) => { x: number; y: number }) => {
    const a = at(t - 0.5 / FPS);
    const b = at(t + 0.5 / FPS);
    return {
      bx: Math.min(70, Math.abs((b.x - a.x - c.vx) * c.zoom) * BLUR),
      by: Math.min(10, Math.abs((b.y - a.y) * c.zoom) * BLUR * 0.5 + Math.abs(vy) * BLUR),
    };
  };
  if (hero.present) survivors.push({ ...hero, key: "hero", t, depth: hero.y + 1, ...relBlur(heroAt) });
  ([1, 2] as const).forEach((id) => {
    const f = friendAt(id, t);
    if (f.present) survivors.push({ ...f, key: `f${id}`, t, depth: f.y, ...relBlur((tt) => friendAt(id, tt)) });
  });

  const back: React.ReactNode[] = [];
  const front: React.ReactNode[] = [];
  const emissive: React.ReactNode[] = [];
  let actors: Actor[] = [];
  stationsInView(t).forEach((i) => {
    const tt = sceneStart(i) + localOf(i, t);
    const s = station(i, tt);
    back.push(<g key={`b${i}`}>{s.back}</g>);
    front.push(<g key={`f${i}`}>{s.front}</g>);
    emissive.push(<g key={`e${i}`}>{s.emissive}</g>);
    actors = actors.concat(s.actors);
  });
  actors.sort((a, b) => a.depth - b.depth);
  survivors.sort((a, b) => a.depth - b.depth);
  const mh = manholeZombie(t);
  const glowing = [...actors, ...survivors].filter((a) => (a.pose?.eyesGlow ?? 0) > 0.02);

  const sFar = mb(0.12, 0.35);
  const sMid = mb(0.45, 0.7);
  const sStreet = mb(1, 1);
  const sFg = mb(1.6, 1.25);

  const T1 = layerTransform(c, 1, 1);
  const showMap = t > sceneStart(4) && t < sceneStart(5);
  const showLonely = t > sceneStart(5) && t < sceneStart(6);
  const heroScreenX = (hero.x - c.x) * c.zoom + 540;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <GlowDefs />
        <defs>
          <LayerFilter id="f-far" tint={c.tint} blurX={sFar.x} blurY={sFar.y} dof={1.6} />
          <LayerFilter id="f-mid" tint={c.tint} blurX={sMid.x} blurY={sMid.y} dof={0.6} />
          <LayerFilter id="f-midE" blurX={sMid.x} blurY={sMid.y} dof={0.6} />
          <LayerFilter id="f-street" tint={c.tint} blurX={sStreet.x} blurY={sStreet.y} />
          {survivors.map((a) => (
            <LayerFilter key={a.key} id={`f-${a.key}`} tint={c.tint} blurX={a.bx} blurY={a.by} />
          ))}
          <LayerFilter id="f-fg" tint={c.tint} blurX={sFg.x} blurY={sFg.y} dof={7} />
          <LayerFilter id="f-emis" blurX={sStreet.x} blurY={sStreet.y} />
          <clipPath id="mhclip">
            <rect x={stationX(N_RULES + 1) + 330 - 400} y={GROUND + 120 - 1200} width={800} height={1200} />
          </clipPath>
        </defs>

        <Sky t={t} camY={c.y} />
        <SunTrail t={t} />
        <g filter="url(#f-far)">
          <g transform={layerTransform(c, 0.12, 0.35)}>
            <FarCity c={c} />
          </g>
        </g>
        <Haze t={t} camY={c.y} />
        <g filter="url(#f-mid)">
          <g transform={layerTransform(c, 0.45, 0.7)}>
            <MidCity c={c} />
          </g>
        </g>
        <g filter="url(#f-midE)">
          <g transform={layerTransform(c, 0.45, 0.7)}>
            <MidCity c={c} emissive />
          </g>
        </g>
        <g filter="url(#f-street)">
          <g transform={T1}>
            <Street c={c} />
            {back}
            {actors.map((a) => (
              <Figure {...a} key={a.key} />
            ))}
            {mh && (
              <g clipPath="url(#mhclip)">
                <Figure {...mh} />
              </g>
            )}
          </g>
        </g>
        {survivors.map((a) => (
          <g key={a.key} filter={`url(#f-${a.key})`}>
            <g transform={T1}>
              <Figure {...a} key={undefined} />
            </g>
          </g>
        ))}
        <g filter="url(#f-street)">
          <g transform={T1}>{front}</g>
        </g>
        <g filter="url(#f-fg)">
          <g transform={layerTransform(c, 1.6, 1.25)}>
            <Foreground c={c} />
          </g>
        </g>

        <Darkness amount={darkAt(t)} />
        <g filter="url(#f-emis)">
          <g transform={T1}>
            {emissive}
            {glowing.map((a) => (
              <Figure {...a} key={`g-${a.key}`} emissiveOnly />
            ))}
          </g>
        </g>

        {showLonely && <Lonely L={t - sceneStart(5)} heroScreenX={clamp(heroScreenX, 0, 1080)} />}
        {showMap && <MapOverlay L={t - sceneStart(4)} />}
        <Vignette />
      </svg>
      <TextLayer t={t} />
      {withAudio && <Audio src={staticFile("audio/soundtrack.wav")} />}
    </AbsoluteFill>
  );
};

import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { camRot, camShake, camVX, camX, camY, camZoom } from "./camera";
import { Figure, GlowDefs } from "./Characters";
import { fontsReady } from "./fonts";
import { Bolt, GlitchFace, HorrorDefs, Interlude, Static, flashAt } from "./Horror";
import { FPS, GROUND, N_RULES, clamp, easeIn, inv, lerp, mix, sceneStart, stationX, worldTime } from "./math";
import { Darkness, MapOverlay, Lonely, SunTrail, Vignette, darkAt } from "./Overlays";
import { Actor, friendAt, heroAt, localOf, manholeZombie, phantomAt, station, stationsInView } from "./scenes";
import { TextLayer } from "./TextLayer";
import { worldTint } from "./tod";
import { Cam, CityEyes, FarCity, Foreground, Haze, LayerFilter, MidCity, Sky, Street, layerTransform } from "./World";

const BLUR = 0.3;

export const Reel: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { tw: t, ins } = worldTime(frame / FPS);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => continueRender(handle)).catch((e) => {
      console.error(e);
      continueRender(handle);
    });
  }, [handle]);

  const audio = withAudio ? <Audio src={staticFile("audio/soundtrack.wav")} /> : null;
  if (ins) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {audio}
        <Interlude id={ins.id} L={ins.L} frame={frame} />
      </AbsoluteFill>
    );
  }

  // lightning flashes inside the world (intro + rule 8)
  const LIGHTNING = [1.55, sceneStart(8) + 2.6];
  const flash = flashAt(t, LIGHTNING);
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
    tint: mix(worldTint(t), "#e8eeff", clamp(flash) * 0.85),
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

  // rule 6: long sunset shadows — and one shadow that belongs to nobody
  const L6 = t - sceneStart(6);
  let shadows: React.ReactNode = null;
  if (L6 > 0 && L6 < 6.2) {
    const k = lerp(0.35, -1.1, inv(0.4, 5.6, L6));
    const d = lerp(-0.5, -0.78, inv(0.4, 5.6, L6));
    const op = inv(0.3, 0.9, L6) * (1 - inv(5.6, 6.0, L6));
    const ph = phantomAt(t);
    const cast = (a: Actor, eyes: boolean) => {
      const m = `translate(${a.x} ${GROUND}) matrix(1 0 ${k} ${d} 0 0) translate(${-a.x} ${-GROUND})`;
      return (
        <g key={`sh-${a.key}`} transform={m}>
          <g filter="url(#sil)">
            <Figure {...a} key={undefined} shadow={false} />
          </g>
          {eyes && <Figure {...a} key={undefined} emissiveOnly />}
        </g>
      );
    };
    shadows = (
      <g opacity={op}>
        {survivors.map((a) => cast(a, false))}
        {ph && <g opacity={ph.opacity}>{cast(ph.actor, true)}</g>}
      </g>
    );
  }

  // outro: final jump scare
  const Lo = t - sceneStart(N_RULES + 1);
  const scare = inv(7.42, 7.9, Lo);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {audio}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <GlowDefs />
        <HorrorDefs seed={frame % 97} />
        <defs>
          <LayerFilter id="f-far" tint={c.tint} blurX={sFar.x} blurY={sFar.y} dof={1.6} />
          <LayerFilter id="f-farE" blurX={sFar.x} blurY={sFar.y} dof={0.8} />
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
        <Bolt x={760} y={-60} len={1250} seed={7} opacity={t > 1.5 && t < 1.85 ? clamp(flash * 1.4) : 0} />
        <Bolt x={260} y={-60} len={1150} seed={11} opacity={Math.abs(t - LIGHTNING[1] - 0.12) < 0.2 ? clamp(flash * 1.4) : 0} />
        <g filter="url(#f-far)">
          <g transform={layerTransform(c, 0.12, 0.35)}>
            <FarCity c={c} />
          </g>
        </g>
        <g filter="url(#f-farE)">
          <g transform={layerTransform(c, 0.12, 0.35)}>
            <CityEyes c={c} />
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
            {shadows}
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

        <Darkness amount={darkAt(t) * (1 - clamp(flash))} />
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
        <rect x={0} y={0} width={1080} height={1920} fill="#eef2ff" opacity={clamp(flash) * 0.3} />
      </svg>
      <TextLayer t={t} />
      {Lo > 7.2 && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <HorrorDefs seed={frame % 97} />
          <Static amount={inv(7.2, 7.42, Lo) * 0.8 * (1 - scare * 0.6)} />
          {scare > 0 && <GlitchFace open={0.5 + scare * 0.5} t={Lo} split={20 + scare * 40} s={lerp(0.6, 2.1, easeIn(scare))} y={lerp(980, 1080, scare)} />}
          {Lo > 7.9 && <rect x={0} y={0} width={1080} height={1920} fill="#000" />}
        </svg>
      )}
    </AbsoluteFill>
  );
};

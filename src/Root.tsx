import { Composition } from "remotion";
import { FPS, H, TOTAL_FRAMES, W } from "./reel/math";
import { Reel } from "./reel/Reel";
import { TOTAL_FRAMES as WHEEL_FRAMES } from "./wheel/time";
import { WheelReel } from "./wheel/WheelReel";
import { NightReel } from "./night/NightReel";
import { TOTAL_FRAMES as NIGHT_FRAMES } from "./night/time";
import { FlatReel } from "./flat/FlatReel";
import { TOTAL_FRAMES as FLAT_FRAMES } from "./flat/time";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ZombieReel"
        component={Reel}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="ZombieReelSilent"
        component={Reel}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: false }}
      />
      <Composition
        id="DisasterWheel"
        component={WheelReel}
        durationInFrames={WHEEL_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="DisasterWheelSilent"
        component={WheelReel}
        durationInFrames={WHEEL_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: false }}
      />
      <Composition
        id="JudgmentNight"
        component={NightReel}
        durationInFrames={NIGHT_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="JudgmentNightSilent"
        component={NightReel}
        durationInFrames={NIGHT_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: false }}
      />
      <Composition
        id="FlatNight"
        component={FlatReel}
        durationInFrames={FLAT_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="FlatNightSilent"
        component={FlatReel}
        durationInFrames={FLAT_FRAMES}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ withAudio: false }}
      />
    </>
  );
};

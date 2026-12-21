import { Composition } from "remotion";
import { FPS, H, TOTAL_FRAMES, W } from "./reel/math";
import { Reel } from "./reel/Reel";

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
    </>
  );
};

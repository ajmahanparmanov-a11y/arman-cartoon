import { Composition, Still } from "remotion";
import { Reel, REEL_SECONDS } from "./reel/Reel";
import { Sheet } from "./reel/Sheet";

const FPS = 60;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={REEL_SECONDS * FPS} fps={FPS} width={1080} height={1920} defaultProps={{ audio: true }} />
    <Still id="Sheet" component={Sheet} width={1080} height={1920} />
  </>
);

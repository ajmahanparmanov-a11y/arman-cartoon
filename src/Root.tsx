import { Composition, Still } from "remotion";
import { Reel, REEL_SECONDS } from "./reel/Reel";
import { Sheet } from "./reel/Sheet";
import { Views, VIEWS_SECONDS } from "./views/Views";
import { WHEEL_SECONDS, WheelReel } from "./wheel/WheelReel";

const FPS = 60;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={REEL_SECONDS * FPS} fps={FPS} width={1080} height={1920} defaultProps={{ audio: true }} />
    <Composition id="Views300" component={Views} durationInFrames={Math.round(VIEWS_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ audio: true }} />
    <Composition id="Wheel24" component={WheelReel} durationInFrames={Math.round(WHEEL_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ audio: true }} />
    <Still id="Sheet" component={Sheet} width={1080} height={1920} />
  </>
);

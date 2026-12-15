// Glass Drop Short · Remotion compositions
import React from "react";
import { Composition } from "remotion";
import { GlassDrop } from "./GlassDrop";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition
      id="GlassDrop"
      component={GlassDrop}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ hour: "afternoon" as const, setStill: false, skeleton: false, captions: true, withAudio: true }}
    />
    <Composition
      id="GlassDropSetStill"
      component={GlassDrop}
      durationInFrames={30}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ hour: "afternoon" as const, setStill: true, skeleton: false, captions: false, withAudio: false }}
    />
    <Composition
      id="GlassDropNoCaptions"
      component={GlassDrop}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ hour: "afternoon" as const, setStill: false, skeleton: false, captions: false, withAudio: false }}
    />
    <Composition
      id="GlassDropSkeleton"
      component={GlassDrop}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ hour: "afternoon" as const, setStill: false, skeleton: true, captions: false, withAudio: false }}
    />
  </>
);

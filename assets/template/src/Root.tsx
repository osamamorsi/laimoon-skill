import React from "react";
import { Composition } from "remotion";
import { Main, plan, type MainProps } from "./Main";

const defaults: MainProps = { fps: plan.meta.fps, blur: false, samples: 8 };

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Main"
    component={Main}
    width={plan.meta.width}
    height={plan.meta.height}
    fps={plan.meta.fps}
    durationInFrames={Math.round(plan.meta.duration * plan.meta.fps)}
    defaultProps={defaults}
    calculateMetadata={({ props }: { props: MainProps }) => ({
      fps: props.fps,
      durationInFrames: Math.round(plan.meta.duration * props.fps),
    })}
  />
);

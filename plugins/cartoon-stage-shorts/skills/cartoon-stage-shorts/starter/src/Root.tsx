import React from "react";
import { Composition } from "remotion";
import { Shot } from "./Shot";
import { SHOT } from "./direction";

const size = { fps: 30, width: 1080, height: 1920 } as const;

export const Root: React.FC = () => (
  <>
    {/* Your short. It starts as an empty stage. */}
    <Composition id="Stage" component={Shot} defaultProps={{ lineup: false }} durationInFrames={SHOT.frames} {...size} />
    {/* The four images of step 2: shapes, clay, paint and light. */}
    <Composition id="Looks" component={Shot} defaultProps={{ lineup: false, looks: true }} durationInFrames={4} {...size} />
    {/* The same stage with two bare mannequins: proves the puppet kit works before you design a character. */}
    <Composition id="Lineup" component={Shot} defaultProps={{ lineup: true }} durationInFrames={30} {...size} />
  </>
);

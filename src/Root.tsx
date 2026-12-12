import React from "react";
import { Composition } from "remotion";
import { ToolForgeFilm } from "./ToolForgeFilm";
import { DEV_CATALOG } from "./dev/catalog";
import { FPS, STAGE, TOTAL } from "./config/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ToolForgeFilm" component={ToolForgeFilm} durationInFrames={TOTAL} fps={FPS} width={STAGE.w} height={STAGE.h} />
    <Composition
      id="ToolForgeFilm-Preview"
      component={ToolForgeFilm}
      durationInFrames={TOTAL}
      fps={FPS}
      width={STAGE.w / 2}
      height={STAGE.h / 2}
    />
    {DEV_CATALOG.map((d) => (
      <Composition key={d.id} id={d.id} component={d.component} durationInFrames={d.frames} fps={FPS} width={STAGE.w} height={STAGE.h} />
    ))}
  </>
);

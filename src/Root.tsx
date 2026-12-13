import React from "react";
import { Composition } from "remotion";
import { ToolForgeCut } from "./ToolForgeCut";
import { DECK_FRAMES, ToolForgeDeck } from "./ToolForgeDeck";
import { ToolForgeFilm } from "./ToolForgeFilm";
import { DEV_CATALOG } from "./dev/catalog";
import { CUT_TOTAL } from "./config/edit";
import { FPS, STAGE, TOTAL } from "./config/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ToolForgeCut" component={ToolForgeCut} durationInFrames={CUT_TOTAL} fps={FPS} width={STAGE.w} height={STAGE.h} />
    <Composition
      id="ToolForgeCut-Preview"
      component={ToolForgeCut}
      durationInFrames={CUT_TOTAL}
      fps={FPS}
      width={STAGE.w / 2}
      height={STAGE.h / 2}
    />
    <Composition id="ToolForgeFilm" component={ToolForgeFilm} durationInFrames={TOTAL} fps={FPS} width={STAGE.w} height={STAGE.h} />
    <Composition
      id="ToolForgeFilm-Preview"
      component={ToolForgeFilm}
      durationInFrames={TOTAL}
      fps={FPS}
      width={STAGE.w / 2}
      height={STAGE.h / 2}
    />
    <Composition id="ToolForgeDeck" component={ToolForgeDeck} durationInFrames={DECK_FRAMES} fps={FPS} width={STAGE.w} height={STAGE.h} />
    {DEV_CATALOG.map((d) => (
      <Composition key={d.id} id={d.id} component={d.component} durationInFrames={d.frames} fps={FPS} width={STAGE.w} height={STAGE.h} />
    ))}
  </>
);

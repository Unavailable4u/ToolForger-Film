import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "./config/theme";
import { SLIDES } from "./gfx/deck/slides";
import { FontsReady } from "./lib/fonts";

export const DECK_FRAMES = SLIDES.length;

export const ToolForgeDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const slide = SLIDES[frame];
  if (!slide) throw new Error(`ToolForgeDeck: there is no slide at frame ${frame}`);
  const { Component } = slide;
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <Component number={frame + 1} total={SLIDES.length} />
      </AbsoluteFill>
    </FontsReady>
  );
};

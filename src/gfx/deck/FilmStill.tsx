import React, { useLayoutEffect, useRef } from "react";
import { Freeze, Sequence } from "remotion";
import { CUT_TOTAL, segmentAt, toSource } from "../../config/edit";
import { globalCopy } from "../../config/copy/global";
import { fonts, theme } from "../../config/theme";
import { ToolForgeFilm } from "../../ToolForgeFilm";
import { FULL_STAGE, Viewport, type CropRect } from "./Viewport";

export interface FilmStillProps {
  at: number;
  x: number;
  y: number;
  w: number;
  crop?: CropRect;
  badge?: boolean;
}

const SharpWhenScaled: React.FC<{ scaled: boolean; children: React.ReactNode }> = ({ scaled, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!scaled) return;
    ref.current?.querySelectorAll<HTMLElement>("*").forEach((el) => {
      if (!el.style.backdropFilter) return;
      el.style.backdropFilter = "none";
      el.style.setProperty("-webkit-backdrop-filter", "none");
    });
  });
  return <div ref={ref}>{children}</div>;
};

export const FilmStill: React.FC<FilmStillProps> = ({ at, x, y, w, crop = FULL_STAGE, badge = true }) => {
  if (at < 0 || at >= CUT_TOTAL) throw new Error(`FilmStill: output frame ${at} is not in the cut`);
  const source = toSource(at);
  if (segmentAt(at).segment.kind === "insert" || source === null) {
    throw new Error(`FilmStill: output frame ${at} is inside an insert, pick a film frame`);
  }
  return (
    <>
      <Viewport x={x} y={y} w={w} crop={crop}>
        <SharpWhenScaled scaled={w !== crop.w}>
          <Freeze frame={0}>
            <Sequence from={-source} layout="none">
              <ToolForgeFilm audio={false} />
            </Sequence>
          </Freeze>
        </SharpWhenScaled>
      </Viewport>
      {badge ? (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y + (crop.h * w) / crop.w + 12,
            fontFamily: fonts.mono,
            fontSize: 22,
            lineHeight: "30px",
            color: theme.ink3,
            whiteSpace: "nowrap",
          }}
        >
          {globalCopy.renderedBadge}
        </div>
      ) : null}
    </>
  );
};

import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { FilmAudio } from "./audio/FilmAudio";
import { CUT, outStarts, segmentLength, type FilmSegment, type InsertId } from "./config/edit";
import { fonts, theme } from "./config/theme";
import { STAGE } from "./config/timeline";
import { Grain } from "./fx/Grain";
import { StageBackground } from "./fx/StageBackground";
import { BOXLITE, OPEN, SANDCOVERY, WELLKNOWN, type InsertModule } from "./inserts";
import { railRowAt } from "./config/rail";
import { PartnerRail } from "./gfx/partners/PartnerRail";
import { FontsReady } from "./lib/fonts";
import { ToolForgeFilm } from "./ToolForgeFilm";

const INSERTS: Record<InsertId, InsertModule> = {
  open: OPEN,
  wellknown: WELLKNOWN,
  sandcovery: SANDCOVERY,
  boxlite: BOXLITE,
};

const PaperStage: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { width } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: STAGE.w,
        height: STAGE.h,
        transform: `scale(${width / STAGE.w})`,
        transformOrigin: "0 0",
        overflow: "hidden",
        background: theme.paper,
        fontFamily: fonts.sans,
      }}
    >
      <StageBackground />
      {children}
      <Grain />
    </div>
  );
};

const InsertClip: React.FC<{ id: InsertId }> = ({ id }) => {
  const frame = useCurrentFrame();
  const Overlay = INSERTS[id].overlay;
  return (
    <FontsReady>
      <PaperStage>
        <Overlay frame={frame} />
      </PaperStage>
    </FontsReady>
  );
};

const RailLayer: React.FC<{ barFrom: number }> = ({ barFrom }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const row = railRowAt(frame);
  if (!row) return null;
  return (
    <FontsReady>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: STAGE.w,
          height: STAGE.h,
          transform: `scale(${width / STAGE.w})`,
          transformOrigin: "0 0",
          pointerEvents: "none",
        }}
      >
        <PartnerRail frame={frame} row={row} barFrom={barFrom} />
      </div>
    </FontsReady>
  );
};

const FadeToPaper: React.FC<{ length: number; frames: number }> = ({ length, frames }) => {
  const frame = useCurrentFrame();
  const opacity = (frame - (length - frames) + 1) / frames;
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, opacity) }}>
      <PaperStage />
    </AbsoluteFill>
  );
};

const FilmClip: React.FC<{ segment: FilmSegment }> = ({ segment }) => (
  <>
    <Sequence from={-segment.from}>
      <ToolForgeFilm audio={false} />
      <RailLayer barFrom={segment.from} />
    </Sequence>
    {segment.fadeOut ? <FadeToPaper length={segmentLength(segment)} frames={segment.fadeOut} /> : null}
  </>
);

export const ToolForgeCut: React.FC = () => (
  <AbsoluteFill style={{ background: theme.paper }}>
    {CUT.map((segment, i) => (
      <Sequence key={outStarts[i]} from={outStarts[i]} durationInFrames={segmentLength(segment)}>
        {segment.kind === "film" ? <FilmClip segment={segment} /> : <InsertClip id={segment.id} />}
      </Sequence>
    ))}
    <FilmAudio />
  </AbsoluteFill>
);

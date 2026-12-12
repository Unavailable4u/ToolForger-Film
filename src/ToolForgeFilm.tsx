import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts, theme } from "./config/theme";
import { LOGICAL, SCENE_ORDER, SCENES, STAGE } from "./config/timeline";
import { FontsReady } from "./lib/fonts";
import { Camera, getCameraState } from "./fx/Camera";
import { Cursor } from "./fx/Cursor";
import { Grain } from "./fx/Grain";
import { StageBackground } from "./fx/StageBackground";
import { Vignette } from "./fx/Vignette";
import { ForgeDesk } from "./ui/ForgeDesk";
import { FILM_CAMERA, FILM_CURSOR, SCENE_MODULES, deskLookAt, deskRevealAt } from "./scenes";
import { FilmAudio } from "./audio/FilmAudio";

const Stage: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { width } = useVideoConfig();
  const scale = width / STAGE.w;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div
        style={{
          position: "relative",
          flex: "none",
          width: STAGE.w,
          height: STAGE.h,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          overflow: "hidden",
          background: theme.stageGradient,
          fontFamily: fonts.sans,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const ToolForgeFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = getCameraState(frame, FILM_CAMERA, fps);
  const reveal = deskRevealAt(frame);
  const look = deskLookAt(frame);
  const blurLocal = look.blurPx / cam.scale;

  return (
    <FontsReady>
      <Stage>
        <StageBackground />
        <Camera keyframes={FILM_CAMERA}>
          {reveal.mounted && (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: LOGICAL.w,
                height: LOGICAL.h,
                opacity: reveal.opacity * (1 - look.dim),
                transform: `translateY(${reveal.dy.toFixed(2)}px)`,
                filter: blurLocal > 0.05 ? `blur(${blurLocal.toFixed(2)}px)` : undefined,
              }}
            >
              <ForgeDesk frame={frame} />
            </div>
          )}
          {FILM_CURSOR.length > 0 && <Cursor waypoints={FILM_CURSOR} zoom={cam.scale} />}
        </Camera>
        {SCENE_ORDER.map((id) => {
          const s = SCENES[id];
          if (frame < s.start || frame > s.end) return null;
          const Overlay = SCENE_MODULES[id].overlay;
          return <Overlay key={id} frame={frame} />;
        })}
        <Grain />
        <Vignette />
      </Stage>
      <FilmAudio />
    </FontsReady>
  );
};

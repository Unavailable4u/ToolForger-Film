import React from "react";
import { alpha, fonts, theme } from "../config/theme";
import { STAGE } from "../config/timeline";
import { toolLabels, submission, toolStatusAt } from "../data/select";
import { clamp01, signature, stepPulse } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";
import { PackageCard } from "../gfx/PackageCard";
import { Shelf } from "../gfx/Shelf";
import { KineticText } from "../fx/KineticText";
import { kf } from "../config/camera";
import type { SceneModule, SceneOverlay } from "./types";
import { DESK_HIDDEN } from "./types";
import { s0Copy } from "../config/copy/s0";

const firstToolLabel = toolLabels()[0];
if (!firstToolLabel) throw new Error("S0 requires a recorded tool submission");

const firstSubmission = submission(firstToolLabel);
const packageFiles = firstSubmission.files.map(({ path, bytes, lines }) => ({ path, bytes, lines }));
const packageSizeBytes = packageFiles.reduce((total, file) => total + file.bytes, 0);
const packageStatus = toolStatusAt(firstToolLabel, 0);

const SHELF = { x: 300, y: 700, w: 1320 };
const PACKAGE = { x: 580, y: 279, w: 760, bodyWidth: 760, bodyHeight: 525 };

const Overlay: SceneOverlay = ({ frame }) => {
  const push = 1 + 0.03 * clamp01(frame / 299);
  const fade = 1 - signature(clamp01((frame - 285) / 14));
  const shelfOpacity = signature(clamp01((frame - 60) / 18));
  const pulse = stepPulse(frame, 240, 30);
  const packageRise = riseProgress(frame, 150, 12);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fade,
        transform: `scale(${push})`,
        transformOrigin: "center center",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 210, width: STAGE.w, display: "flex", justifyContent: "center" }}>
        <KineticText text={s0Copy.line1} startFrame={60} endFrame={165} fontSize={60} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 155, width: STAGE.w, display: "flex", justifyContent: "center" }}>
        <KineticText text={s0Copy.line2} startFrame={180} endFrame={240} fontSize={72} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 155, width: STAGE.w, display: "flex", justifyContent: "center" }}>
        <KineticText text={s0Copy.line3} startFrame={240} fontSize={72} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: shelfOpacity }}>
        <Shelf frame={frame} {...SHELF} tools={[]} empty emptyLabel={s0Copy.emptyShelf} />
      </div>
      {frame >= 150 ? (
        <>
          <PackageCard
            frame={frame}
            x={PACKAGE.x}
            y={PACKAGE.y}
            w={PACKAGE.w}
            name={firstSubmission.name}
            version={firstSubmission.version}
            files={packageFiles}
            sizeBytes={packageSizeBytes}
            state={packageStatus}
            withheld
            codeRows={6}
            start={150}
          />
          <div
            style={{
              position: "absolute",
              left: PACKAGE.x + PACKAGE.bodyWidth + 28,
              top: PACKAGE.y + 52,
              padding: "8px 10px",
              border: `1px solid ${alpha(theme.warn, 0.5)}`,
              borderRadius: 4,
              background: theme.warnWash,
              color: theme.warn,
              fontFamily: fonts.mono,
              fontSize: 18,
              letterSpacing: "0.04em",
              ...riseStyle(packageRise, 6),
            }}
          >
            {s0Copy.unverified}
          </div>
          <div
            style={{
              position: "absolute",
              left: PACKAGE.x,
              top: PACKAGE.y + 40,
              width: PACKAGE.bodyWidth,
              height: PACKAGE.bodyHeight,
              boxSizing: "border-box",
              border: `${1 + 3 * pulse}px solid ${alpha(theme.warn, pulse)}`,
              borderRadius: "0 14px 14px 14px",
              pointerEvents: "none",
            }}
          />
        </>
      ) : null}
    </div>
  );
};

export const S0: SceneModule = {
  overlay: Overlay,
  camera: [kf(0, "fullDesk"), kf(299, "fullDesk")],
  cursor: [],
  reveal: () => DESK_HIDDEN,
  cues: [],
};

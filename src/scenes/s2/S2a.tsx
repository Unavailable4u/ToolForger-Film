import React from "react";
import { s2aCopy } from "../../config/copy/s2a";
import { kf } from "../../config/camera";
import type { Rect } from "../../config/focus";
import { S2A_SCRIPT } from "../../config/script/s2a";
import { layout } from "../../config/theme";
import { FPS, PARTS, STAGE } from "../../config/timeline";
import { act, submission } from "../../data/select";
import { Caption } from "../../fx/Caption";
import { PackageCard } from "../../gfx/PackageCard";
import { Shelf } from "../../gfx/Shelf";
import { clamp01, mapRange, signature } from "../../lib/ease";
import { spr } from "../../lib/spring";
import { anchor } from "../../state/anchors";
import { entryKf, exitKf } from "../handoff";
import type { DeskReveal, SceneModule, SceneOverlay } from "../types";

const { start: START, end: END } = PARTS.S2a;

const markerFrame = (id: string): number => {
  const marker = S2A_SCRIPT.markers.find((item) => item.id === id);
  if (!marker) throw new Error(`S2a has no ${id} marker`);
  return marker.frame;
};

const SUBMIT_AT = markerFrame("submit");
const SHELF_AT = 690;
const FORGE_AT = 750;

const submittedLabel = act("forge").submissions[0]?.tool;
if (!submittedLabel) throw new Error("S2a requires the Act 1 submission");
const submitted = submission(submittedLabel);
const files = submitted.files.map(({ path, bytes, lines }) => ({ path, bytes, lines }));
const sizeBytes = files.reduce((total, file) => total + file.bytes, 0);

const HEAD: Rect = { x: -340, y: 64, w: 1020, h: 430 };

const COLUMN = { x: layout.safeMargin, w: 500 };
const COLUMN_SHIFT = COLUMN.x + COLUMN.w / 2 - STAGE.w / 2;
const CAPTION_LIFT = 350;
const CAPTION_SIZE = 56;
const SHELF = { x: COLUMN.x + 40, y: 772, w: 420 };

const CARD_W = 520;
const CARD_FROM = { x: 700, y: 700, scale: 0.9 };
const CARD_TO = { x: 1330, y: 590, scale: 0.72 };
const CARD_MOVE_AT = SUBMIT_AT + 12;
const CARD_MOVE_FRAMES = 36;
const CARD_GONE_AT = END - 3;

const CAPTIONS = [
  { text: s2aCopy.cap1, start: SHELF_AT, end: FORGE_AT },
  { text: s2aCopy.cap2, start: FORGE_AT, end: SUBMIT_AT },
  { text: s2aCopy.cap3, start: SUBMIT_AT, end: END },
];

const Overlay: SceneOverlay = ({ frame }) => {
  const shelfIn = signature(clamp01((frame - SHELF_AT) / 15));
  const shelfOut = signature(clamp01((frame - (SUBMIT_AT - 15)) / 15));
  const travel = mapRange(frame, CARD_MOVE_AT, CARD_MOVE_AT + CARD_MOVE_FRAMES, 0, 1, signature);
  const cardOut = mapRange(frame, CARD_GONE_AT - 12, CARD_GONE_AT, 0, 1, signature);
  const between = (from: number, to: number) => from + (to - from) * travel;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {frame >= SHELF_AT && shelfOut < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: shelfIn * (1 - shelfOut) }}>
          <Shelf frame={frame} {...SHELF} tools={[]} empty emptyLabel={s2aCopy.emptyShelf} searching={clamp01((frame - SHELF_AT) / 30)} />
        </div>
      ) : null}

      {frame >= SUBMIT_AT && cardOut < 1 ? (
        <div
          style={{
            position: "absolute",
            left: between(CARD_FROM.x, CARD_TO.x),
            top: between(CARD_FROM.y, CARD_TO.y),
            width: CARD_W,
            opacity: 1 - cardOut,
            transform: `scale(${between(CARD_FROM.scale, CARD_TO.scale)})`,
            transformOrigin: "0 0",
          }}
        >
          <PackageCard
            frame={frame}
            x={0}
            y={0}
            w={CARD_W}
            name={submitted.name}
            version={submitted.version}
            files={files}
            sizeBytes={sizeBytes}
            state="pending"
            start={SUBMIT_AT}
          />
        </div>
      ) : null}

      <div style={{ position: "absolute", inset: 0, transform: `translate(${COLUMN_SHIFT}px, ${-CAPTION_LIFT}px)` }}>
        {CAPTIONS.map((caption) => (
          <Caption
            key={caption.start}
            text={caption.text.split("\n")}
            startFrame={caption.start}
            endFrame={caption.end}
            size={CAPTION_SIZE}
          />
        ))}
      </div>
    </div>
  );
};

function reveal(frame: number): DeskReveal {
  const shown = spr(frame, FPS, START, "uiPop");
  return { mounted: frame >= START, opacity: clamp01(shown), dy: 24 * (1 - shown) };
}

export const S2a: SceneModule = {
  overlay: Overlay,
  camera: [
    entryKf(START),
    kf(630, HEAD, { ease: "signature", frames: 30 }),
    kf(SHELF_AT, "terminal", { ease: "signature", frames: 30 }),
    kf(FORGE_AT, "terminal", { scaleBias: 1.035, ease: "signature", frames: 60 }),
    kf(810, "terminal", { ease: "signature", frames: 45 }),
    exitKf(END + 1),
  ],
  cursor: [
    { frame: 744, ...anchor("terminal:tail") },
    { frame: 774, ...anchor("nav:registry"), hover: "nav:registry" },
    { frame: 798, ...anchor("nav:registry"), hover: "nav:registry" },
    { frame: 828, ...anchor("terminal:tail"), hide: true },
  ],
  reveal,
  cues: [],
};

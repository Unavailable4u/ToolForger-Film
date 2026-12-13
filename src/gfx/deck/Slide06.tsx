import React from "react";
import { deck06Copy } from "../../config/copy/deck06";
import { contentTop, DECK, SETTLED } from "../../config/deck";
import { fonts, theme } from "../../config/theme";
import { partnerCode, partners, sandcoveryRun } from "../../data/partners";
import { CodeExcerpt } from "../partners/CodeExcerpt";
import { ResultStamp } from "../partners/ResultStamp";
import { RunChip } from "../partners/RunChip";
import { Panel, Pill, Strip } from "./parts";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";

const TOP = contentTop(1);
const LEFT = { x: 96, w: 860, h: 470 };
const RIGHT = { x: 996, w: 828, h: 470 };
const INNER_W = LEFT.w - 60;
const WELL = { h: 52 };
const STAMP = { y: 72, w: 740, scale: 0.82 };
const CHIP = { y: 290 };
const PILL = { x: LEFT.x + 372, y: TOP + 28 };
const STRIP = { y: 840 };
const EXCERPT = { w: 768 };

const run = sandcoveryRun();
const full = partnerCode("sandcovery");
const indent = Math.min(...full.lines.map((line) => line.length - line.trimStart().length));
const code = { ...full, lines: full.lines.map((line) => line.slice(indent)) };
const deniedAt = code.lines.findIndex((line) => line.includes("deny_all"));

export const Slide06: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck06Copy;
  const stampW = STAMP.w / STAMP.scale;
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1} footnote={body.evidence}>
      <Panel x={LEFT.x} y={TOP} w={LEFT.w} h={LEFT.h} label={body.commandLabel} dot={1}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: INNER_W,
            height: WELL.h,
            boxSizing: "border-box",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            borderRadius: 12,
            border: `2px solid ${theme.rule}`,
            background: theme.sunken,
            fontFamily: fonts.mono,
            fontSize: 24,
            color: theme.ink,
            whiteSpace: "pre",
          }}
        >
          <span style={{ color: theme.accent, fontWeight: 600 }}>{`$ ${body.command}`}</span>
          {` ${partners.tool.ref}`}
        </div>
        <div
          style={{
            position: "absolute",
            left: (INNER_W - stampW) / 2,
            top: STAMP.y,
            width: stampW,
            transform: `scale(${STAMP.scale})`,
            transformOrigin: "top center",
          }}
        >
          <ResultStamp frame={SETTLED} status={run.status} summary={run.summary} x={0} y={0} w={stampW} />
        </div>
        <RunChip frame={SETTLED} at={run.checkedAt} x={0} y={CHIP.y} />
      </Panel>
      {partners.tool.sameCodeAsRecording ? (
        <Pill tone="ok" x={PILL.x} y={PILL.y}>
          {body.sameCode}
        </Pill>
      ) : null}

      <Panel x={RIGHT.x} y={TOP} w={RIGHT.w} h={RIGHT.h} label={body.guardLabel} dot={2}>
        <CodeExcerpt frame={SETTLED} code={code} mark={deniedAt >= 0 ? deniedAt : undefined} x={0} y={0} w={EXCERPT.w} />
      </Panel>

      <Strip x={DECK.contentX} y={STRIP.y} w={DECK.contentW}>
        {body.scope}
      </Strip>
    </SlideFrame>
  );
};

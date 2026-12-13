import React from "react";
import { deck07Copy } from "../../config/copy/deck07";
import { contentTop, SETTLED } from "../../config/deck";
import { fonts, theme } from "../../config/theme";
import { boxliteRun, partnerCode } from "../../data/partners";
import { CodeExcerpt } from "../partners/CodeExcerpt";
import { PARTNER_NAMES, type PartnerId } from "../partners/PartnerPipeline";
import { ResultStamp, STATE_STYLES, type StateTone } from "../partners/ResultStamp";
import { RunChip } from "../partners/RunChip";
import { Panel, Pill } from "./parts";
import { SlideFrame } from "./SlideFrame";
import type { SlideProps } from "./slides";

const TOP = contentTop(1);
const LEFT = { x: 96, w: 860, h: 590 };
const RIGHT = { x: 996, w: 828, h: 590 };
const INNER = { dx: 28, dy: 92 };
const INNER_W = LEFT.w - 60;
const PILL = { x: LEFT.x + 372, y: TOP + 28 };
const NODE = { y: 52, w: 284, h: 120 };
const LINK_W = 180;
const STAMP = { y: 196, w: 740, scale: 0.82 };
const CHIP = { y: 410 };
const EXCERPT = { w: 835, scale: 0.92, shown: 768 };
const LINES = { y: 364, h: 40, gap: 10, size: 28 };

const run = boxliteRun();
const full = partnerCode("takeover");
const skip = full.lines.findIndex((line) => !line.trimStart().startsWith('"""'));
const kept = full.lines.slice(skip);
const indent = Math.min(...kept.map((line) => line.length - line.trimStart().length));
const code = { ...full, startLine: full.startLine + skip, lines: kept.map((line) => line.slice(indent)) };
const ruleAt = code.lines.findIndex((line) => line.startsWith("if "));

const Node: React.FC<{ id: PartnerId; x: number; tone: StateTone; state: string }> = ({ id, x, tone, state }) => {
  const style = STATE_STYLES[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: NODE.y,
        width: NODE.w,
        height: NODE.h,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        borderRadius: 16,
        border: `4px ${style.line} ${style.fg}`,
        backgroundColor: style.wash,
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, lineHeight: "46px", color: theme.ink }}>{PARTNER_NAMES[id]}</div>
      <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 28, lineHeight: "34px", color: style.fg }}>{state}</div>
    </div>
  );
};

export const Slide07: React.FC<SlideProps> = ({ number, total }) => {
  const { kicker, headline, sub, body } = deck07Copy;
  const stampW = STAMP.w / STAMP.scale;
  return (
    <SlideFrame number={number} total={total} kicker={kicker} headline={headline} sub={sub} lines={1}>
      <Panel x={LEFT.x} y={TOP} w={LEFT.w} h={LEFT.h} label={body.happenedLabel} dot={1}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: INNER_W,
            textAlign: "center",
            fontFamily: fonts.sans,
            fontSize: 28,
            lineHeight: "36px",
            letterSpacing: "-0.015em",
            color: theme.ink,
            whiteSpace: "nowrap",
          }}
        >
          {body.outage}
        </div>
        <Node id="sandcovery" x={0} tone="skipped" state={body.skipped} />
        <div
          style={{
            position: "absolute",
            left: NODE.w,
            top: NODE.y + NODE.h / 2 - 2,
            width: INNER_W - 2 * NODE.w,
            height: 4,
            background: theme.rule2,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: (INNER_W - LINK_W) / 2,
            top: NODE.y + NODE.h / 2 - 36,
            width: LINK_W,
            textAlign: "center",
            fontFamily: fonts.sans,
            fontStyle: "italic",
            fontSize: 23,
            lineHeight: "36px",
            color: theme.ink2,
            textWrap: "balance",
          }}
        >
          {body.link}
        </div>
        <Node id="boxlite" x={INNER_W - NODE.w} tone="ok" state={body.tookOverLabel} />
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
      <Pill tone="warn" x={PILL.x} y={PILL.y}>
        {body.simulated}
      </Pill>

      <Panel x={RIGHT.x} y={TOP} w={RIGHT.w} h={RIGHT.h} label={body.codeLabel} dot={2}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: EXCERPT.w,
            transform: `scale(${EXCERPT.scale})`,
            transformOrigin: "0 0",
          }}
        >
          <CodeExcerpt frame={SETTLED} code={code} mark={ruleAt >= 0 ? ruleAt : undefined} x={0} y={0} w={EXCERPT.w} />
        </div>
      </Panel>
      {[body.tookOver, body.final].map((line, i) => (
        <div
          key={line}
          style={{
            position: "absolute",
            left: RIGHT.x + INNER.dx,
            top: TOP + INNER.dy + LINES.y + i * (LINES.h + LINES.gap),
            width: EXCERPT.shown,
            fontFamily: fonts.sans,
            fontSize: LINES.size,
            lineHeight: `${LINES.h}px`,
            color: theme.ink2,
            whiteSpace: "nowrap",
          }}
        >
          {line}
        </div>
      ))}
    </SlideFrame>
  );
};

import React from "react";
import { alpha, fonts, theme, type } from "../config/theme";
import { clamp01, stepPulse } from "../lib/ease";
import { riseProgress, riseStyle } from "../lib/rise";
import { LedgerBlock } from "./LedgerBlock";
import {
  CHAIN_COPY,
  CHAIN_GAP,
  SWEEP_DELAY,
  chainLayout,
  chainReveal,
  linkId,
  tamperDemo,
  type BlockTone,
  type ChainBlock,
} from "./chainMotion";

export interface LedgerChainProps {
  frame: number;
  x: number;
  y: number;
  w: number;
  blocks: readonly ChainBlock[];
  sweepAt?: number;
  tamperAt?: number;
  tamperIndex?: number;
  revealAt?: number;
  perBlock?: number;
  sweepPerBlock?: number;
}

const DEMO_OFFSET = 60;

const Link: React.FC<{ left: number; top: number; width: number; broken: boolean }> = ({ left, top, width, broken }) => (
  <div
    style={{
      position: "absolute",
      left,
      top: top - 2,
      width,
      height: 0,
      borderTop: `4px ${broken ? "dashed" : "solid"} ${broken ? theme.bad : theme.rule2}`,
    }}
  />
);

export const LedgerChain: React.FC<LedgerChainProps> = ({
  frame,
  x,
  y,
  w,
  blocks,
  sweepAt,
  tamperAt,
  tamperIndex,
  revealAt = 0,
  perBlock = 6,
  sweepPerBlock = 3,
}) => {
  const layout = chainLayout(blocks.length, w);
  const revealed = chainReveal(frame, revealAt, perBlock);
  const tamper = tamperAt === undefined ? null : tamperDemo(frame, tamperAt);
  const target = Math.max(0, Math.min(blocks.length - 1, tamperIndex ?? Math.floor(blocks.length / 3)));
  const sweepStart = sweepAt ?? (tamperAt === undefined ? undefined : tamperAt + SWEEP_DELAY);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: layout.height }}>
      {tamper?.active ? (
        <div style={{ position: "absolute", left: 0, top: -DEMO_OFFSET, width: w, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              border: `2px dashed ${theme.warn}`,
              background: alpha(theme.warn, 0.1),
              fontFamily: fonts.mono,
              fontSize: type.uiMin,
              color: theme.warn,
              ...riseStyle(riseProgress(frame, tamperAt as number)),
            }}
          >
            {CHAIN_COPY.demo}
          </div>
        </div>
      ) : null}
      {blocks.map((block, i) => {
        const enter = clamp01(revealed - i);
        if (enter <= 0) return null;
        const slot = layout.slot(i);
        const checkedAt = sweepStart === undefined ? null : sweepStart + i * sweepPerBlock;
        const checked = checkedAt !== null && frame >= checkedAt;
        const altered = tamper !== null && tamper.flipped && i === target;
        const broken = checked && tamper !== null && tamper.flipped && i > target;
        const tone: BlockTone = altered ? "bad" : broken ? "broken" : checked ? "ok" : (block.tone ?? "neutral");
        const flipping = tamper !== null && i === target && tamper.flip > 0 && tamper.flip < 1;
        const scaleX = flipping ? Math.abs(Math.cos(Math.PI * tamper.flip)) : 1;
        const pulse = checkedAt === null ? 0 : stepPulse(frame, checkedAt, 8);
        const middle = slot.y + layout.blockH / 2;
        const rowStart = i % layout.cols === 0;
        const rowEnd = i % layout.cols === layout.cols - 1;
        return (
          <div key={block.index} style={{ opacity: enter }}>
            {i > 0 ? (
              <Link
                left={slot.x - (rowStart ? CHAIN_GAP / 2 : CHAIN_GAP)}
                top={middle}
                width={rowStart ? CHAIN_GAP / 2 : CHAIN_GAP}
                broken={broken}
              />
            ) : null}
            {rowEnd && i < blocks.length - 1 ? (
              <Link left={slot.x + layout.blockW} top={middle} width={CHAIN_GAP / 2} broken={broken} />
            ) : null}
            <div
              style={{
                position: "absolute",
                left: slot.x,
                top: slot.y,
                width: layout.blockW,
                height: layout.blockH,
                transform: `translateY(${((1 - enter) * 14).toFixed(2)}px) scale(${scaleX * (1 + 0.04 * pulse)}, ${1 + 0.04 * pulse})`,
              }}
            >
              <LedgerBlock
                x={0}
                y={0}
                w={layout.blockW}
                h={layout.blockH}
                index={block.index}
                hashShort={altered ? linkId(block.hashShort, CHAIN_COPY.altered) : block.hashShort}
                prevShort={block.prevShort}
                tone={tone}
                label={block.label}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

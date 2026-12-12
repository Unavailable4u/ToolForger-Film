import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { layout, theme } from "../config/theme";
import { evidence } from "../data/select";
import { LedgerChain } from "../gfx/LedgerChain";
import { chainBlocks } from "../gfx/chainMotion";
import { FontsReady } from "../lib/fonts";

export const DEV_LEDGER_CHAIN_FRAMES = 180;

const BLOCKS = chainBlocks(evidence.events).slice(0, 12);

export const DevLedgerChain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <LedgerChain
          frame={frame}
          x={layout.safeMargin}
          y={380}
          w={1920 - layout.safeMargin * 2}
          blocks={BLOCKS}
          revealAt={0}
          perBlock={5}
          tamperAt={80}
          tamperIndex={4}
          sweepPerBlock={2}
        />
      </AbsoluteFill>
    </FontsReady>
  );
};

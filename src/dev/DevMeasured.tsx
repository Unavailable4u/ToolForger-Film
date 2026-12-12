import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { globalCopy } from "../config/copy/global";
import { s7Copy } from "../config/copy/s7";
import { layout, theme } from "../config/theme";
import { evidence, g5WasSkipped } from "../data/select";
import { LimitsCard } from "../gfx/LimitsCard";
import { MeasuredTable, type MeasuredRow } from "../gfx/MeasuredTable";
import { mapRange } from "../lib/ease";
import { FontsReady } from "../lib/fonts";

export const DEV_MEASURED_FRAMES = 180;

const ROWS: readonly MeasuredRow[] = [
  { label: s7Copy.attacks, value: `${evidence.attacks.catalogue.length} attacks catalogued` },
  { label: "Attack results", value: null },
  { label: s7Copy.bench, value: null },
  { label: s7Copy.challenger, value: g5WasSkipped() ? globalCopy.g5Skipped : null, note: "gate G5" },
  { label: "Token counts", value: globalCopy.estimated },
];

export const DevMeasured: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <MeasuredTable frame={frame} x={layout.safeMargin} y={280} w={800} rows={ROWS} />
        <LimitsCard
          frame={frame}
          x={928}
          y={80}
          w={896}
          heading={s7Copy.limitsHeading}
          limits={evidence.limits}
          visible={frame < 120 ? mapRange(frame, 60, 100, 0, 3) : mapRange(frame, 130, 160, 3, 6)}
        />
      </AbsoluteFill>
    </FontsReady>
  );
};

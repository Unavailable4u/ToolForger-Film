import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts, theme, type } from "../config/theme";
import { GATE_IDS } from "../data/types";
import { FontsReady } from "../lib/fonts";
import { GateGlyph } from "../ui/GateGlyph";
import { Mark } from "../ui/Mark";
import { Wordmark } from "../ui/Wordmark";

export const DEV_BRAND_FRAMES = 60;

const MARK_SIZES = [24, 48, 160] as const;
const GLYPH_SIZES = [18, 24, 48] as const;

const label: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: type.monoLabelMin,
  color: theme.ink3,
  textAlign: "center",
};

const cell: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export const DevBrand: React.FC = () => (
  <FontsReady>
    <AbsoluteFill style={{ background: theme.paper, padding: 96, justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        {MARK_SIZES.map((size) => (
          <div key={size} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            <Mark size={size} />
            <div style={label}>{size}</div>
          </div>
        ))}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          <Mark size={160} glow />
          <div style={label}>160 glow</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Wordmark size={24} mark />
        <Wordmark size={72} />
        <Wordmark size={type.title} mark />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `80px repeat(${GATE_IDS.length}, 1fr)`,
          gridTemplateRows: `40px repeat(${GLYPH_SIZES.length}, 80px)`,
          borderTop: `1px solid ${theme.rule}`,
          paddingTop: 32,
        }}
      >
        <div />
        {GATE_IDS.map((gate) => (
          <div key={gate} style={label}>
            {gate}
          </div>
        ))}
        {GLYPH_SIZES.map((size) => (
          <React.Fragment key={size}>
            <div style={{ ...label, ...cell }}>{size}</div>
            {GATE_IDS.map((gate) => (
              <div key={gate} style={cell}>
                <GateGlyph gate={gate} size={size} />
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  </FontsReady>
);

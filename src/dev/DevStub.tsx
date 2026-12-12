import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts, theme } from "../config/theme";

export const DevStub: React.FC<{ name: string; patch: string; title: string }> = ({ name, patch, title }) => (
  <AbsoluteFill
    style={{
      background: theme.paper,
      color: theme.ink2,
      fontFamily: fonts.mono,
      alignItems: "center",
      justifyContent: "center",
      fontSize: 32,
    }}
  >
    <div style={{ textAlign: "center", lineHeight: 1.6 }}>
      <div style={{ color: theme.ink, fontSize: 44 }}>{name}</div>
      <div>{title}</div>
      <div>built by patch {patch}</div>
    </div>
  </AbsoluteFill>
);

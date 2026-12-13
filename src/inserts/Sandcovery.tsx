import React from "react";
import { fonts, theme } from "../config/theme";
import type { InsertModule } from "./types";

const Overlay: React.FC<{ frame: number }> = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: fonts.display,
      fontSize: 96,
      color: theme.ink,
    }}
  >
    Sandcovery
  </div>
);

export const SANDCOVERY: InsertModule = { overlay: Overlay, cues: [] };

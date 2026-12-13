import React from "react";
import { fonts, theme } from "../../config/theme";
import { SlidePaper } from "./SlideFrame";

export const Slide02: React.FC = () => (
  <SlidePaper>
    <div style={{ position: "absolute", left: 96, top: 480, fontFamily: fonts.mono, fontSize: 48, color: theme.ink }}>problem</div>
    <div style={{ position: "absolute", left: 96, top: 560, fontFamily: fonts.mono, fontSize: 28, color: theme.ink3 }}>
      built by patch 52
    </div>
  </SlidePaper>
);

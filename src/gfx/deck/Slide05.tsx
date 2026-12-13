import React from "react";
import { fonts, theme } from "../../config/theme";
import { SlidePaper } from "./SlideFrame";

export const Slide05: React.FC = () => (
  <SlidePaper>
    <div style={{ position: "absolute", left: 96, top: 480, fontFamily: fonts.mono, fontSize: 48, color: theme.ink }}>wellknown</div>
    <div style={{ position: "absolute", left: 96, top: 560, fontFamily: fonts.mono, fontSize: 28, color: theme.ink3 }}>
      built by patch 55
    </div>
  </SlidePaper>
);

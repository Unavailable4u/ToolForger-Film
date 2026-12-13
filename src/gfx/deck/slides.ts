import type React from "react";
import { Slide01 } from "./Slide01";
import { Slide02 } from "./Slide02";
import { Slide03 } from "./Slide03";
import { Slide04 } from "./Slide04";
import { Slide05 } from "./Slide05";
import { Slide06 } from "./Slide06";
import { Slide07 } from "./Slide07";
import { Slide08 } from "./Slide08";
import { Slide09 } from "./Slide09";

export interface SlideProps {
  number: number;
  total: number;
}

export interface SlideEntry {
  id: string;
  kind: "title" | "content";
  Component: React.FC<SlideProps>;
}

export const SLIDES: readonly SlideEntry[] = [
  { id: "title", kind: "title", Component: Slide01 },
  { id: "problem", kind: "content", Component: Slide02 },
  { id: "idea", kind: "content", Component: Slide03 },
  { id: "partners", kind: "content", Component: Slide04 },
  { id: "wellknown", kind: "content", Component: Slide05 },
  { id: "sandcovery", kind: "content", Component: Slide06 },
  { id: "boxlite", kind: "content", Component: Slide07 },
  { id: "person", kind: "content", Component: Slide08 },
  { id: "build", kind: "content", Component: Slide09 },
];

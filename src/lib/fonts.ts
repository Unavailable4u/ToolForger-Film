import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { FAMILY_DISPLAY, FAMILY_MONO, FAMILY_SANS } from "../config/theme";
export interface FontSpec {
  family: string;
  file: string;
  weight: "200 900" | "400 900" | "400" | "500" | "600";
  style: "normal" | "italic";
}
export const FONT_FILES: readonly FontSpec[] = [
  { family: FAMILY_DISPLAY, file: "besley.woff2", weight: "400 900", style: "normal" },
  { family: FAMILY_SANS, file: "source-serif.woff2", weight: "200 900", style: "normal" },
  { family: FAMILY_SANS, file: "source-serif-italic.woff2", weight: "200 900", style: "italic" },
  { family: FAMILY_MONO, file: "plex-mono-400.woff2", weight: "400", style: "normal" },
  { family: FAMILY_MONO, file: "plex-mono-500.woff2", weight: "500", style: "normal" },
  { family: FAMILY_MONO, file: "plex-mono-600.woff2", weight: "600", style: "normal" },
];
let loading: Promise<void> | null = null;
let warned = false;
export function loadFonts(): Promise<void> {
  if (loading) return loading;
  loading = (async () => {
    const results = await Promise.allSettled(
      FONT_FILES.map(async (spec) => {
        const face = new FontFace(spec.family, `url(${staticFile(`fonts/${spec.file}`)}) format("woff2")`, {
          weight: spec.weight,
          style: spec.style,
        });
        await face.load();
        document.fonts.add(face);
      }),
    );
    const failed = results.filter((r) => r.status === "rejected").length;
    if (failed > 0 && !warned) {
      warned = true;
      console.warn(
        `[toolforge-film] ${failed} of ${FONT_FILES.length} Besley, Source Serif, or Plex Mono font files could not be loaded from public/fonts. ` +
          `Falling back to system serif and monospace fonts. Run "npm run assets" to check the font files.`,
      );
    }
  })();
  return loading;
}
export const FontsReady: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const [handle] = useState(() => delayRender("Loading ToolForge fonts"));
  useEffect(() => {
    let done = false;
    const release = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    loadFonts().then(release, release);
    return release;
  }, [handle]);
  return React.createElement(React.Fragment, null, children);
};

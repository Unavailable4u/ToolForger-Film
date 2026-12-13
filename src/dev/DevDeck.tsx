import React from "react";
import { globalCopy } from "../config/copy/global";
import { momentOut, SETTLED } from "../config/deck";
import { ArchitectureDiagram } from "../gfx/ArchitectureDiagram";
import { FilmStill } from "../gfx/deck/FilmStill";
import { AccentBar, DotLabel, Item, Panel, Pill, Strip } from "../gfx/deck/parts";
import { SlideFrame } from "../gfx/deck/SlideFrame";
import { Viewport } from "../gfx/deck/Viewport";

export const DEV_DECK_FRAMES = 1;

export const DevDeck: React.FC = () => (
  <SlideFrame
    number={2}
    total={9}
    kicker="Sample kicker"
    headline={{ plain: "A sample headline,", accent: "with an accent phrase." }}
    sub="One line of sample words that sits under the headline."
    footnote="A sample footnote on one line."
  >
    <FilmStill at={momentOut("status:verified_basic")} x={96} y={340} w={672} />
    <DotLabel n={1} label="gate rail" x={120} y={456} />
    <DotLabel n={2} label="tool page" x={400} y={592} />
    <Panel x={800} y={340} w={500} h={420} label="Sample panel" dot={1}>
      <Viewport x={0} y={0} w={440} crop={{ x: 520, y: 30, w: 780, h: 520 }}>
        <ArchitectureDiagram frame={SETTLED} reveal={() => 1} partners />
      </Viewport>
    </Panel>
    <Item n={1} title="First item" detail="a sample detail line" x={1332} y={340} w={492} />
    <Item n={2} title="Second item" detail="a sample detail line" x={1332} y={460} w={492} />
    <Item n={3} title="Third item" detail="a sample detail line" x={1332} y={580} w={492} />
    <Pill x={96} y={780}>
      plain
    </Pill>
    <Pill tone="ok" x={240} y={780}>
      passed
    </Pill>
    <Pill tone="warn" x={392} y={780}>
      skipped
    </Pill>
    <Pill tone="info" x={556} y={780}>
      running
    </Pill>
    <AccentBar x={96} y={842} w={828} h={88}>
      A sample accent bar
    </AccentBar>
    <Strip x={956} y={851} w={868}>
      {globalCopy.g5Skipped}
    </Strip>
  </SlideFrame>
);

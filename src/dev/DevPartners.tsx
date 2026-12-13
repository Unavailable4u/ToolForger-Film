import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fonts, theme } from "../config/theme";
import { boxliteRun, partnerCode, sandcoveryRun, wellknownRun } from "../data/partners";
import { CodeExcerpt } from "../gfx/partners/CodeExcerpt";
import { PIPELINE_ORDER, PartnerPipeline } from "../gfx/partners/PartnerPipeline";
import { ResultStamp } from "../gfx/partners/ResultStamp";
import { RunChip } from "../gfx/partners/RunChip";
import { SceneTitle } from "../gfx/partners/SceneTitle";
import { mapRange } from "../lib/ease";
import { FontsReady } from "../lib/fonts";

export const DEV_PARTNERS_FRAMES = 360;

export const DevPartners: React.FC = () => {
  const frame = useCurrentFrame();
  const wellknown = wellknownRun();
  const sandcovery = sandcoveryRun();
  const boxlite = boxliteRun();
  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        {frame < 90 ? (
          <>
            <SceneTitle frame={frame} partner="wellknown" when="Before a tool is built" />
            <RunChip frame={frame} at={wellknown.askedAt} />
            <PartnerPipeline
              frame={frame}
              reveal={mapRange(frame, 0, 45, 0, PIPELINE_ORDER.length)}
              active="wellknown"
              activeFrom={45}
              results={{ wellknown: { label: `${wellknown.count} listed`, tone: "info", from: 60 } }}
            />
          </>
        ) : null}
        {frame >= 90 && frame < 180 ? (
          <>
            <SceneTitle frame={frame} partner="boxlite" when="Only when the first check did not run" from={90} />
            <RunChip frame={frame} at={boxlite.checkedAt} from={90} />
            <PartnerPipeline
              frame={frame}
              active="boxlite"
              activeFrom={105}
              results={{
                sandcovery: { label: "skipped", tone: "skipped", from: 100 },
                boxlite: { label: `took over: ${boxlite.status}`, tone: boxlite.status === "agreed" ? "ok" : "bad", from: 130 },
              }}
            />
          </>
        ) : null}
        {frame >= 180 && frame < 270 ? (
          <>
            <SceneTitle frame={frame} partner="sandcovery" when="On a tool, when the operator asks" from={180} />
            <CodeExcerpt frame={frame} code={partnerCode("wellknown")} y={300} from={180} />
            <CodeExcerpt frame={frame} code={partnerCode("takeover")} mark={0} y={690} w={1200} from={200} />
          </>
        ) : null}
        {frame >= 270 ? (
          <>
            <SceneTitle frame={frame} partner="sandcovery" when="Component states, not run results" from={270} />
            <RunChip frame={frame} at={sandcovery.checkedAt} from={270} />
            <ResultStamp frame={frame} status="agreed" summary={sandcovery.summary} x={96} y={400} from={275} />
            <ResultStamp frame={frame} status="disagreed" x={700} y={400} from={290} />
            <ResultStamp frame={frame} status="skipped" x={1304} y={400} from={305} />
            <div
              style={{
                position: "absolute",
                left: 700,
                top: 580,
                width: 1124,
                textAlign: "center",
                fontFamily: fonts.sans,
                fontSize: 28,
                color: theme.ink3,
              }}
            >
              sample states
            </div>
          </>
        ) : null}
      </AbsoluteFill>
    </FontsReady>
  );
};

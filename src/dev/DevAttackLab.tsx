import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DESK } from "../config/layout";
import { STAGE } from "../config/timeline";
import { fonts, theme } from "../config/theme";
import { evidence } from "../data/select";
import { FontsReady } from "../lib/fonts";
import { AttackLabPage } from "../ui/pages/AttackLabPage";
import { BenchmarkPage } from "../ui/pages/BenchmarkPage";
import { DashWindow } from "../ui/dash/DashWindow";

export const DEV_ATTACK_LAB_FRAMES = 120;

export const DevAttackLab: React.FC = () => {
  const frame = useCurrentFrame();
  const showBenchmark = frame >= 60;
  const scrollY = showBenchmark && frame >= 80 ? ((frame - 80) / 39) * 580 : 0;

  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: DESK.w,
            height: DESK.h,
            transform: `scale(${STAGE.w / DESK.w})`,
            transformOrigin: "0 0",
            fontFamily: fonts.sans,
          }}
        >
          <DashWindow
            route={showBenchmark ? "bench" : "attacks"}
            version={evidence.meta.toolforgeVersion}
            scrollY={scrollY}
          >
            {showBenchmark ? (
              <BenchmarkPage doc={evidence.results.bench} />
            ) : (
              <AttackLabPage
                catalogueSize={evidence.attacks.catalogue.length}
                results={evidence.attacks.results}
              />
            )}
          </DashWindow>
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};

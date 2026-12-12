import React from "react";
import { DASH_NAV } from "../../config/layout";
import type { DashRoute } from "../../config/layout";
import { fonts, hatch, theme } from "../../config/theme";

export interface NotFoundPageProps {
  route: DashRoute;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ route }) => {
  const item = DASH_NAV.find((n) => n.route === route);
  const label = item ? item.label : "Version";
  return (
    <div style={{ fontFamily: fonts.sans, color: theme.ink }}>
      <div style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.25 }}>Not shown in this film</div>
      <div style={{ marginTop: 6, fontSize: 14, color: theme.ink3 }}>{`The ${label} page is not part of this recording.`}</div>
      <div
        style={{
          marginTop: 20,
          padding: "16px 18px",
          borderRadius: 10,
          border: `1px dashed ${theme.rule2}`,
          backgroundColor: theme.sunken,
          backgroundImage: hatch(theme.ink3, 0.12),
          fontSize: 14,
          color: theme.ink2,
        }}
      >
        Pages the film does not show are left out rather than drawn from guesses.
      </div>
    </div>
  );
};

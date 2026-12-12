import React from "react";
import { DASH_NAV } from "../../config/layout";
import type { DashRoute } from "../../config/layout";
import { fonts, theme } from "../../config/theme";

export interface NotFoundPageProps {
  route: DashRoute;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ route }) => {
  const item = DASH_NAV.find((n) => n.route === route);
  const label = item ? item.label : "Version";
  return (
    <div style={{ fontFamily: fonts.sans, color: theme.ink }}>
      <div style={{ fontFamily: fonts.display, fontSize: 30, fontWeight: 700, lineHeight: 1.12 }}>Not shown in this film</div>
      <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
      <div style={{ marginTop: 12, fontFamily: fonts.serif, fontStyle: "italic", fontSize: 16, color: theme.ink3 }}>
        {`The ${label} page is not part of this recording.`}
      </div>
      <div
        style={{
          marginTop: 24,
          padding: "18px 20px",
          borderRadius: 12,
          border: `1px solid ${theme.rule}`,
          backgroundColor: theme.raised,
          boxShadow: theme.panelShadow,
          fontSize: 15,
          color: theme.ink2,
        }}
      >
        Pages the film does not show are left out rather than drawn from guesses.
      </div>
    </div>
  );
};

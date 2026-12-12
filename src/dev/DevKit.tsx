import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fonts, theme, type } from "../config/theme";
import { gateInfo, toolLabels } from "../data/select";
import { GATE_IDS, type GateId, type GateState, type ToolStatus } from "../data/types";
import { FontsReady } from "../lib/fonts";
import { GateStrip } from "../ui/GateStrip";
import { Btn, Card, Chip, KV, Meter, Mono, Pill, Spinner, Table, type Tone } from "../ui/kit";
import { StatusChip } from "../ui/StatusChip";

export const DEV_KIT_FRAMES = 60;

const TONE_LIST: readonly Tone[] = ["mute", "ok", "bad", "warn", "info"];
const STATUS_LIST: readonly ToolStatus[] = [
  "pending",
  "verifying",
  "verified_basic",
  "verified",
  "active",
  "rejected",
  "quarantined",
];

const states = (over: Partial<Record<GateId, GateState>>, base: GateState = "not-run"): Record<GateId, GateState> => {
  const out = {} as Record<GateId, GateState>;
  GATE_IDS.forEach((g) => {
    out[g] = over[g] ?? base;
  });
  return out;
};

const STRIPS: readonly { title: string; value: Record<GateId, GateState> }[] = [
  { title: "all pending", value: states({}, "pending") },
  { title: "G1 running", value: states({ G1: "running" }, "pending") },
  {
    title: "G1-G4 passed, G5 skipped, G6 running",
    value: states({ G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "skipped", G6: "running", G7: "pending" }),
  },
  {
    title: "final: G5 skipped, G7 not needed",
    value: states({ G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "skipped", G6: "passed", G7: "not-run" }),
  },
  {
    title: "G1 failed, rest not run",
    value: states({ G1: "failed" }),
  },
  {
    title: "G6 failed",
    value: states({ G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "skipped", G6: "failed", G7: "not-run" }),
  },
];

const label: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: type.monoLabelMin,
  color: theme.ink3,
  marginBottom: 4,
};

const row: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" };

const Section: React.FC<{ name: string; children?: React.ReactNode }> = ({ name, children }) => (
  <div>
    <div style={label}>{name}</div>
    {children}
  </div>
);

export const DevKit: React.FC = () => {
  const frame = useCurrentFrame();
  const active = ((frame + 15) % 30) / 30;
  const spin = frame / DEV_KIT_FRAMES;
  const labels = Object.fromEntries(GATE_IDS.map((g) => [g, gateInfo(g).name])) as Record<GateId, string>;
  const tool = toolLabels()[0] ?? "";
  const tableRows = GATE_IDS.map((g) => [<Mono key="id">{g}</Mono>, gateInfo(g).name, <Pill key="p">{gateInfo(g).status}</Pill>]);

  return (
    <FontsReady>
      <AbsoluteFill
        style={{
          background: theme.paper,
          padding: 48,
          display: "grid",
          gridTemplateColumns: "820px 1fr",
          columnGap: 48,
          alignContent: "start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Section name="Chip">
            <div style={row}>
              {TONE_LIST.map((t) => (
                <Chip key={t} tone={t}>
                  {t}
                </Chip>
              ))}
            </div>
          </Section>
          <Section name="StatusChip">
            <div style={row}>
              {STATUS_LIST.map((s) => (
                <StatusChip key={s} status={s} />
              ))}
            </div>
          </Section>
          <Section name="Btn / pressed">
            <div style={row}>
              <Btn kind="primary">primary</Btn>
              <Btn kind="ghost">ghost</Btn>
              <Btn kind="danger">danger</Btn>
              <Btn kind="primary" pressed>
                primary
              </Btn>
              <Btn kind="ghost" pressed>
                ghost
              </Btn>
              <Btn kind="danger" pressed>
                danger
              </Btn>
            </div>
          </Section>
          <Section name="Meter">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
              {TONE_LIST.map((t, i) => (
                <Meter key={t} tone={t} value={0.2 + i * 0.2} />
              ))}
            </div>
          </Section>
          <Section name="Pill / Mono / Spinner">
            <div style={row}>
              <Pill>pill</Pill>
              <Mono>{tool}</Mono>
              <Spinner progress={0} />
              <Spinner progress={0.25} />
              <Spinner progress={spin} />
            </div>
          </Section>
          <Section name="Card / KV">
            <Card title="Card" pad={16}>
              <KV k="tool" v={<Mono>{tool}</Mono>} />
              <KV k="status" v={<StatusChip status="verified_basic" />} />
            </Card>
          </Section>
          <Section name="Table">
            <Table head={["Gate", "Name", "Status"]} rows={tableRows.slice(0, 4)} widths={[100, 400, 320]} />
          </Section>
          <Section name="Table dense">
            <Table head={["Gate", "Name", "Status"]} rows={tableRows.slice(0, 3)} widths={[100, 400, 320]} dense />
          </Section>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {STRIPS.map((s) => (
            <Section key={s.title} name={s.title}>
              <GateStrip states={s.value} active={active} labels={labels} />
            </Section>
          ))}
          <Section name="compact">
            <GateStrip states={STRIPS[3].value} compact />
          </Section>
        </div>
      </AbsoluteFill>
    </FontsReady>
  );
};

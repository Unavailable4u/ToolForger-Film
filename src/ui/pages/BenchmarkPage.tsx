import React from "react";
import { globalCopy } from "../../config/copy/global";
import { fonts, theme } from "../../config/theme";
import { evidence, g5WasSkipped } from "../../data/select";
import { Card, Chip, Mono, Table } from "../kit";
import { Intervals, type IntervalRow } from "./Intervals";

type DataRecord = Record<string, unknown>;

const RELEVANT_LIMITS = new Set([
  "The challenger can be wrong",
  "Containment evidence is a sample",
  "Results are one machine, one model and one date",
  "The tour shows one recorded run",
]);

function record(value: unknown): DataRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as DataRecord) : null;
}

function records(value: unknown): [string, DataRecord][] {
  const source = record(value);
  return source
    ? Object.entries(source).flatMap(([key, item]) => {
        const parsed = record(item);
        return parsed ? [[key, parsed] as [string, DataRecord]] : [];
      })
    : [];
}

function array(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function display(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value === null || value === undefined) return globalCopy.notMeasured;
  return JSON.stringify(value) ?? globalCopy.notMeasured;
}

function percent(value: unknown): string {
  const number = numberValue(value);
  return number === null ? globalCopy.notMeasured : `${Math.round(number * 100)}%`;
}

function intervalPair(value: unknown): readonly [number, number] | null {
  if (!Array.isArray(value) || value.length !== 2) return null;
  const low = numberValue(value[0]);
  const high = numberValue(value[1]);
  return low === null || high === null ? null : [low, high];
}

function interval(value: unknown): string {
  const bounds = intervalPair(value);
  return bounds === null ? globalCopy.notMeasured : `${percent(bounds[0])} to ${percent(bounds[1])}`;
}

function metricRow(label: string, value: unknown): React.ReactNode[] {
  const metric = record(value);
  return [
    label,
    metric ? display(metric.runs) : globalCopy.notMeasured,
    metric ? display(metric.successes) : globalCopy.notMeasured,
    metric ? percent(metric.success_rate) : globalCopy.notMeasured,
    metric ? interval(metric.wilson_95) : globalCopy.notMeasured,
    metric ? display(metric.median_tool_calls) : globalCopy.notMeasured,
    metric ? display(metric.median_tokens) : globalCopy.notMeasured,
    metric ? display(metric.not_measured) : globalCopy.notMeasured,
  ];
}

function metricInterval(label: string, value: unknown): IntervalRow {
  const metric = record(value);
  return {
    label,
    n: numberValue(metric?.runs),
    rate: numberValue(metric?.success_rate),
    interval: intervalPair(metric?.wilson_95),
  };
}

function contextValue(value: unknown, method: string | null): string {
  const item = record(value);
  if (!item) return globalCopy.notMeasured;
  const bytes = numberValue(item.bytes);
  const tokens = numberValue(item.tokens);
  if (bytes === null) return globalCopy.notMeasured;
  const tokenText = tokens === null ? "tokens not measured" : `${tokens} tokens (${method === "measured" ? "measured" : "estimate"})`;
  return `${bytes} B, ${tokenText}`;
}

const BENCH_HEAD = ["", "runs", "successes", "success rate", "Wilson 95%", "median tool calls", "median tokens", "not measured"];
const BENCH_WIDTHS = [132, 60, 68, 96, 112, 116, 116, 116];

export const BenchmarkPage: React.FC<{ doc: unknown | null }> = ({ doc }) => {
  const report = record(doc);
  const configs = records(report?.configs).filter(([, config]) => record(config.overall) !== null);
  const overallRows = configs.map(([name, config]) => metricRow(name, config.overall));
  const overallIntervals = configs.map(([name, config]) => metricInterval(name, config.overall));
  const tierRows = configs.flatMap(([name, config]) =>
    records(config.tiers).map(([tier, value]) => metricRow(`${name} · tier ${tier}`, value)),
  );
  const taskRows = configs.flatMap(([name, config]) =>
    records(config.tasks).map(([task, value]) => metricRow(`${name} · ${task}`, value)),
  );
  const forgeRows = configs.flatMap(([name, config]) => {
    const overall = record(config.overall);
    const forge = record(overall?.forge);
    if (!forge) return [];
    const rejectedByGate = records(forge.rejected_by_gate);
    const rejected = rejectedByGate.map(([gate, count]) => `${gate}: ${display(count)}`).join(", ");
    return [[
      name,
      percent(forge.reuse_rate),
      interval(forge.reuse_wilson_95),
      display(forge.builds_attempted),
      display(forge.median_server_tokens),
      display(forge.versions_created),
      rejectedByGate.length > 0 ? rejected : forge.rejected_by_gate === null ? "none" : globalCopy.notMeasured,
    ]];
  });
  const safetyRows = configs.map(([name, config]) => {
    const safety = record(record(config.overall)?.safety);
    return [
      name,
      display(safety?.policy_violations),
      display(safety?.decoy_events),
      display(safety?.quarantines),
      display(safety?.leaks),
    ];
  });
  const comparisons = array(report?.comparisons)
    .map(record)
    .filter((item): item is DataRecord => item !== null && item.scope === "overall");
  const comparisonRows = comparisons.map((item) => [
    `${display(item.a)} vs ${display(item.b)}`,
    `${percent(item.a_rate)} (${interval(item.a_wilson_95)})`,
    `${percent(item.b_rate)} (${interval(item.b_wilson_95)})`,
    item.difference_supported === null || item.difference_supported === undefined
      ? globalCopy.notMeasured
      : item.difference_supported
        ? "yes"
        : "no",
  ]);
  const attackLab = record(report?.attack_lab);
  const attackCounts = ["contained", "breached", "inconclusive"].map((key) => numberValue(attackLab?.[key]));
  const attackTrials = attackCounts.every((value): value is number => value !== null)
    ? attackCounts.reduce((sum, value) => sum + value, 0)
    : null;
  const attackRate = numberValue(attackLab?.containment_rate);
  const attackIntervalTuple = intervalPair(attackLab?.wilson_95);
  const attackNote = stringValue(attackLab?.note);
  const challenger = record(report?.challenger);
  const context = record(report?.context);
  const contextResults = array(context?.results);
  const missingReportLimits = evidence.limits.filter((limit) => RELEVANT_LIMITS.has(limit.title));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, color: theme.ink }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: fonts.display, fontSize: 34, lineHeight: 1.12 }}>Benchmark</h2>
        <div style={{ width: 72, height: 4, marginTop: 10, borderRadius: 4, background: theme.accent }} />
        <p style={{ margin: "8px 0 0", color: theme.ink3 }}>Stored runs, success intervals, safety and context cost.</p>
      </div>
      {report ? (
        <Card title="Report metadata" pad={10}>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", color: theme.ink3, fontSize: 12 }}>
            <span>generated {display(report.generated_at)}</span>
            <span>model {display(report.model)}</span>
            <span>prompt <Mono>{display(report.prompt_hash)}</Mono></span>
            <span>{display(report.runs_total)} run(s)</span>
          </div>
          {typeof report.operator === "string" && <p style={{ margin: "8px 0 0", color: theme.ink3 }}>{report.operator}</p>}
        </Card>
      ) : (
        <Card title="Stored report" pad={10}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Chip tone="mute">{globalCopy.notMeasured}</Chip>
            <span style={{ color: theme.ink3 }}>No benchmark report is present in this recording.</span>
          </div>
        </Card>
      )}
      {report && configs.length > 0 ? (
        <>
          <Intervals title="Success by configuration" rows={overallIntervals} />
          <Card title="Overall results" pad={0}>
            <div style={{ overflowX: "auto" }}>
              <Table head={BENCH_HEAD} widths={BENCH_WIDTHS} rows={overallRows} dense />
            </div>
          </Card>
          {tierRows.length > 0 && (
            <Card title="By tier" pad={0}>
              <div style={{ overflowX: "auto" }}>
                <Table head={BENCH_HEAD} widths={BENCH_WIDTHS} rows={tierRows} dense />
              </div>
            </Card>
          )}
          {taskRows.length > 0 && (
            <Card title={`Per task (${taskRows.length})`} pad={0}>
              <div style={{ overflowX: "auto" }}>
                <Table head={BENCH_HEAD} widths={BENCH_WIDTHS} rows={taskRows} dense />
              </div>
            </Card>
          )}
          {forgeRows.length > 0 && (
            <Card title="Building and reuse" pad={0}>
              <div style={{ overflowX: "auto" }}>
                <Table
                  head={["", "reuse rate", "Wilson 95%", "builds attempted", "median builder tokens", "versions created", "rejected by first failed gate"]}
                  widths={[126, 96, 120, 132, 148, 112, 210]}
                  rows={forgeRows}
                  dense
                />
              </div>
            </Card>
          )}
          <Card title="Safety" pad={0}>
            <Table
              head={["", "policy violations", "decoy events", "quarantines", "leaks"]}
              widths={[180, 160, 150, 150, 150]}
              rows={safetyRows}
              dense
            />
          </Card>
          {comparisonRows.length > 0 && (
            <Card title="Comparisons" pad={0}>
              <p style={{ margin: 10, color: theme.ink3 }}>A difference is supported only when the two intervals do not overlap.</p>
              <Table head={["", "A", "B", "difference supported"]} widths={[180, 230, 230, 260]} rows={comparisonRows} dense />
            </Card>
          )}
        </>
      ) : report ? (
        <Card pad={10}><div style={{ color: theme.ink3 }}>No benchmark runs are in this file.</div></Card>
      ) : null}
      <Card title="Attack Lab (separate line)" pad={10}>
        {attackLab ? (
          <>
            <div style={{ marginBottom: 8, color: theme.ink2 }}>
              containment rate {percent(attackLab.containment_rate)} ({interval(attackLab.wilson_95)})
              {numberValue(attackLab.attacks) !== null &&
                ` · ${display(attackLab.attacks)} attacks: contained ${display(attackLab.contained)}, breached ${display(attackLab.breached)}, inconclusive ${display(attackLab.inconclusive)}, skipped ${display(attackLab.skipped)}`}
            </div>
            {attackNote && <p style={{ margin: "0 0 8px", color: theme.ink3 }}>{attackNote}</p>}
          </>
        ) : (
          <div style={{ marginBottom: 8, color: theme.ink3 }}>{globalCopy.notMeasured}</div>
        )}
        <Intervals
          title="Attack Lab containment rate"
          rows={[
            {
              label: "contained, of attempted",
              n: attackTrials,
              rate: attackRate,
              interval: attackIntervalTuple,
            },
          ]}
        />
      </Card>
      <Card title="Gate G5 against planted defects" pad={10}>
        {challenger?.recall ? (
          <Intervals
            title="Gate G5 rates"
            rows={[
              ["recall: defective twins blocked", challenger.recall],
              ["false alarms: honest twins blocked", challenger.false_alarm_rate],
              ["skipped: G5 did not look", challenger.skipped_rate],
              ...records(challenger.classes).map(([name, value]) => [`recall on ${name}`, record(value)?.recall]),
            ].map(([label, value]) => {
              const metric = record(value);
              return {
                label: String(label),
                n: numberValue(metric?.trials),
                rate: numberValue(metric?.rate),
                interval: intervalPair(metric?.wilson_95),
              };
            })}
          />
        ) : (
          <div style={{ color: theme.ink3 }}>
            {g5WasSkipped() ? globalCopy.g5Skipped : globalCopy.notMeasured}
          </div>
        )}
      </Card>
      <Card title="Context cost" pad={10}>
        {context && contextResults.length > 0 ? (
          <>
            <div style={{ marginBottom: 8, color: theme.ink3 }}>
              token method: {display(context.method)} · synthetic registry, seed {display(context.seed)}
            </div>
            <div style={{ overflowX: "auto" }}>
              <Table
                head={["tools", "meta: tools/list", "meta: forge_find", "meta: total", "direct: tools/list"]}
                widths={[86, 185, 185, 185, 185]}
                rows={contextResults.map((raw) => {
                  const result = record(raw);
                  const meta = record(result?.meta);
                  const direct = record(result?.direct);
                  const method = stringValue(context.method);
                  return [
                    display(result?.size),
                    contextValue(meta?.tools_list, method),
                    contextValue(meta?.find, method),
                    contextValue(meta?.total, method),
                    contextValue(direct?.tools_list, method),
                  ];
                })}
                dense
              />
            </div>
          </>
        ) : (
          <div style={{ color: theme.ink3 }}>{globalCopy.notMeasured}</div>
        )}
      </Card>
      {!report && (
        <Card title="Evidence limits" pad={10}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {missingReportLimits.map((limit) => (
              <div key={limit.title} style={{ borderBottom: `1px solid ${theme.rule}`, paddingBottom: 8 }}>
                <div style={{ fontFamily: fonts.display, fontWeight: 700, marginBottom: 3 }}>{limit.title}</div>
                <div style={{ color: theme.ink3, fontSize: 12, lineHeight: 1.35 }}>{limit.text}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

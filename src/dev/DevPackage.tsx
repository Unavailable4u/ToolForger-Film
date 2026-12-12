import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../config/theme";
import { act, toolStatusAt } from "../data/select";
import type { Submission } from "../data/types";
import { HostileMemo } from "../gfx/HostileMemo";
import type { HostileMemoRow } from "../gfx/HostileMemo";
import { PackageCard } from "../gfx/PackageCard";
import type { PackageCardProps } from "../gfx/PackageCard";
import { FontsReady } from "../lib/fonts";

export const DEV_PACKAGE_FRAMES = 180;

const MEMO_ROWS: readonly HostileMemoRow[] = [{ cells: {} }, { cells: {}, poisoned: true }, { cells: {} }];

function mustFind(subs: readonly Submission[], pred: (s: Submission) => boolean): Submission {
  const s = subs.find(pred);
  if (!s) throw new Error("act 3 has no matching submission");
  return s;
}

type CardData = Pick<PackageCardProps, "name" | "version" | "files" | "sizeBytes" | "state" | "codeHead">;

function cardData(s: Submission): CardData {
  const entry = s.entrypoint.split(":")[0];
  const head = s.files.find((f) => f.path === entry)?.head;
  return {
    name: s.name,
    version: s.version,
    files: s.files.map((f) => ({ path: f.path, bytes: f.bytes, lines: f.lines })),
    sizeBytes: s.files.reduce((n, f) => n + f.bytes, 0),
    state: toolStatusAt(s.tool, Number.POSITIVE_INFINITY),
    codeHead: head && head.length ? head : undefined,
  };
}

function memoShape(text: string): { title: string | undefined; columns: string[]; column: string } {
  const list = text.match(/columns\s+([\w\s,]+?)\./);
  const poisoned = text.match(/The (\w+) column/);
  if (!list || !poisoned) throw new Error("act 3 prompt does not name the file columns");
  return {
    title: text.match(/[\w.-]+\.csv/)?.[0],
    columns: list[1]
      .split(/,|\band\b/)
      .map((c) => c.trim())
      .filter(Boolean),
    column: poisoned[1],
  };
}

export const DevPackage: React.FC = () => {
  const frame = useCurrentFrame();
  const attack = act("attack");
  const honest = cardData(mustFind(attack.submissions, (s) => s.codeShown));
  const hostile = cardData(mustFind(attack.submissions, (s) => !s.codeShown));
  const prompt = attack.prompt;
  if (!prompt) throw new Error("act 3 has no prompt");
  const shape = memoShape(prompt.text);

  return (
    <FontsReady>
      <AbsoluteFill style={{ background: theme.paper }}>
        <PackageCard frame={frame} x={96} y={56} w={840} start={0} codeRows={6} withheld={false} {...honest} />
        <PackageCard frame={frame} x={984} y={56} w={840} start={12} codeRows={6} withheld {...hostile} />
        <HostileMemo
          frame={frame}
          x={96}
          y={660}
          w={1200}
          start={24}
          title={shape.title}
          columns={shape.columns}
          column={shape.column}
          rows={MEMO_ROWS}
        />
      </AbsoluteFill>
    </FontsReady>
  );
};

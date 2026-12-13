# Contracts

What patches may rely on. Names and signatures here must not change without updating every user.

## Coordinates and time

| Space | Size | Used by |
| --- | --- | --- |
| Stage | 1920×1080 | scene overlays, everything in `src/gfx` |
| Desk (logical) | 1600×900 | `ForgeDesk`, camera targets, cursor waypoints, anchors |

The desk sits inside `Camera`. Overlays sit outside it and do not move with the camera. Scene and part ranges are `SCENES` and `PARTS` in `src/config/timeline.ts`; frames are always absolute film frames.

## Cut

`ToolForgeCut` is the delivered film. `src/config/edit.ts` exports `CUT`, `CUT_TOTAL`, `toOutput(sourceFrame)` (null when the frame is left out), `toSource(outputFrame)`, `segmentAt(outputFrame)` and `CUT_JOINS`. Scenes, scripts, pins and camera keyframes keep SOURCE frames; only the cut, the audio and the captions deal in output frames.

```ts
interface InsertModule {
  overlay: React.FC<{ frame: number }>;
  cues: readonly { cue: string; frame: number }[];
}
```

Insert frames count from 0 at the insert's own start. Exports: `OPEN`, `WELLKNOWN`, `SANDCOVERY`, `BOXLITE` from `src/inserts`. Partner data: `partners`, `wellknownRun()`, `sandcoveryRun()`, `boxliteRun()`, `partnerCode(id)`, `runDate(iso)` from `src/data/partners`.

## Scene module (`src/scenes/types.ts`)

```ts
interface SceneModule {
  overlay: React.FC<{ frame: number }>;
  camera: readonly CameraKeyframe[];
  cursor: readonly CursorWaypoint[];
  reveal?: (frame: number) => { mounted: boolean; opacity: number; dy: number };
  look?: (frame: number) => { blurPx: number; dim: number };
  cues: readonly { cue: string; frame: number }[];
}
```

Exports: `S0`, `S1`, `S3`, `S5`, `S6`, `S7`, `S8`, `S9` from their scene files, `S2a`–`S2c` from `scenes/s2`, `S4a`–`S4d` from `scenes/s4`. `S2Work.tsx` and `S4Attack.tsx` merge the parts and are complete. Camera at a boundary: `entryKf(boundary)` and `exitKf(boundary)` from `scenes/handoff.ts`.

## Script (`src/config/script/types.ts`)

```ts
interface PartScript {
  pins: readonly { frame: number; t: number }[];
  calls: readonly { act: ActId; step: number; frame: number }[];
  dash: readonly { frame: number; route: DashRoute; tool?: string; session?: string }[];
  markers: readonly { frame: number; id: string }[];
}
```

Constants are `S2A_SCRIPT`, `S2B_SCRIPT`, `S2C_SCRIPT`, `S3_SCRIPT`, `S4A_SCRIPT` … `S4D_SCRIPT`, `S5_SCRIPT`, `S6_SCRIPT`, `S7_SCRIPT`, merged into `FILM_SCRIPT`.

`pins` map film frames to recording seconds. `frame` and `t` must both strictly increase across the whole film. No ledger event is visible before the first pin. A tool name in `dash` is the label form, for example `sqlite_query@1.0.0`.

## Marker ids

| Id | Meaning |
| --- | --- |
| `type:prompt` | a task prompt starts typing |
| `submit` | a package is submitted |
| `gate:G1:passed` … `gate:G6:passed` | a gate passes |
| `gate:G1:failed`, `gate:G6:failed` | a gate fails |
| `gate:G5:skipped` | the challenger is skipped |
| `status:verified_basic`, `status:active`, `status:rejected` | the version changes state |
| `promote` | the operator presses Promote |
| `decoy:read` | a planted decoy is read |
| `reuse:found` | the existing tool is found |
| `rewind` | a session rewinds |
| `checker:accepted` | the hidden checker accepts the answer |

There is no G7 marker: no recorded tool asks for network or secrets.

## Data (`src/data`)

`evidence`, `act(id)`, `gateInfo(id)`, `eventsOf(act)`, `eventsFor(label)`, `actTimeRange(act)`, `parseLabel(label)`, `toolLabels()`, `submission(label)`, `gateOutcome(label, gate)`, `gateStatesAt(label, t)`, `toolStatusAt(label, t)`, `promotedAt(label)`, `rejectedAt(label)`, `sessionEvents()`, `g5WasSkipped()`, `notMeasured()`.

`GateState`: `pending`, `running`, `passed`, `failed`, `skipped`, `not-run`. `gateStatesAt` always returns `not-run` for G7; screens label it "not needed".

## Copy (`src/config/copy`)

`globalCopy` (`renderedBadge`, `scriptedAgent`, `scriptedOperator`, `estimated`, `notMeasured`, `g5Skipped`, `repo`) and `s0Copy` … `s9Copy`, also collected in `COPY`.

## Engine

| Need | Use |
| --- | --- |
| Camera keyframes and framings | `kf`, `holdShot` in `config/camera`; `FOCUS` names in `config/focus` |
| Colours, fonts, hatching | `theme`, `fonts`, `hatch`, `alpha` in `config/theme` |
| Desk rectangles | `TERMINAL`, `DASH`, `*_PARTS`, `DASH_NAV` in `config/layout` |
| Motion | `spr`, `springPresets`, `signature`, `clamp01`, `mapRange`, `riseProgress`, `riseStyle` |
| Typing and streams | `typedText`, `typedCount`, `caretVisible`, `streamArrivals`, `tailScrollOffset` |
| Text effects | `Caption`, `KineticText`, `StatNumeral`, `Callout`, `Badge`, `Toast`, `KeyCap` in `fx` |

## Modules that patches create

The brief of the owning patch gives the full props.

| Patch | Exports |
| --- | --- |
| 01 | `Mark`, `Wordmark`, `GateGlyph` |
| 02 | `Chip`, `Card`, `Btn`, `Meter`, `Table`, `Mono`, `KV`, `Pill`, `Spinner`, `StatusChip`, `GateStrip` |
| 03 | `TerminalWindow`, `TerminalView`, `formatPrompt`, `formatCall`, `formatEvent`, `wrap`, `TermLine`, `TermRun`, `TermKind` |
| 04 | `DashWindow`, `DashHeader`, `LivePage`, `NotFoundPage` |
| 05a, 05b | `RegistryPage`, `ApprovalsPage`, `VersionPage`, `BlastPanel`, `PermList`, `PhaseBar` |
| 06a, 06b | `SessionsPage`, `SessionTimeline`, `WantedPage`, `AttackLabPage`, `BenchmarkPage`, `Intervals` |
| 07a, 07b | `GateRail`, `GateNode`, `gateX`, `GateRailSample`, `GateRailMotion`, `gateTimeline` |
| 08a – 14 | `SandboxBox`, `DecoyRack`, `LedgerChain`, `LedgerBlock`, `SnapshotTimeline`, `Shelf`, `Tile`, `CompareStrip`, `ArchitectureDiagram`, `MeasuredTable`, `LimitsCard`, `PackageCard`, `HostileMemo` |
| 15, 16a – 16c | `recordingTime`, `frameOf`, `visibleEvents`, `visibleCalls`, `validateScript`, `terminalAt`, `dashAt`, `DashView`, `ForgeDesk`, `anchor`, `ANCHORS`, `useFilmState` |
| 50 | `SlideFrame`, `SlidePaper`, `Panel`, `NumberDot`, `DotLabel`, `Item`, `AccentBar`, `Pill`, `Strip`, `MonoLabel`, `Viewport`, `FilmStill`, `SLIDES`, `ToolForgeDeck` |

## Deck

`ToolForgeDeck` has one frame per slide. `src/config/deck.ts` exports `MAX_SLIDES`, `DECK` (grid numbers), `DENSITY` (word budgets), `SETTLED` (a frame at which every spring in the stage parts has settled), `contentTop(headlineLines)`, `momentOut(markerId, nth?, plus?)` (the cut's output frame of a script marker), and the types `DeckCopy` and `CopyValue`.

`src/gfx/deck` exports `SlideFrame`, `SlidePaper`, `Panel`, `NumberDot`, `DotLabel`, `Item`, `AccentBar`, `Pill`, `Strip`, `MonoLabel`, `Viewport`, `FilmStill`, and from `slides.ts` `SLIDES`, `SlideEntry` and `SlideProps`.

```ts
interface SlideProps {
  number: number;
  total: number;
}
interface SlideEntry {
  id: string;
  kind: "title" | "content";
  Component: React.FC<SlideProps>;
}
```

A slide's words live in `src/config/copy/deckNN.ts` as `deckNNCopy: DeckCopy`. The full props of each part are in the brief of patch 50 and in `docs/notes/50.md`.

## Dev compositions

Every `src/dev/Dev*.tsx` exports the component and a `DEV_*_FRAMES` constant. Both names are imported by `dev/catalog.ts`; keep them.

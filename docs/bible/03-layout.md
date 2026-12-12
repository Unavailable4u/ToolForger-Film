# Layout

## Desk, 1600×900

| Rect | x | y | w | h |
| --- | --- | --- | --- | --- |
| Terminal | 16 | 24 | 664 | 852 |
| Dashboard | 696 | 24 | 888 | 852 |

Terminal: title bar 40, padding 16, 14 px monospace on 20 px lines, 84 columns. Dashboard: header 56, accent hairline 2, padding 20. `config/layout.ts` is the source; this table only explains it.

## Stage, 1920×1080

Keep text 96 px from the edges and captions 110 px from the bottom (`layout` in `config/theme.ts`). A caption never covers live interface text: move the camera or move the caption.

## Camera

Aim at `FOCUS` names, not hand-typed rectangles. Scale stays between 1.0 and 2.6, and at or below 2.0 while text is being read. A move lasts at least 24 frames.

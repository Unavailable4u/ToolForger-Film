# Look

A paper-first workshop dashboard: warm, editorial, and technical. Clear ink, restrained colour, and motion that explains.

## Colour

All colour comes from `config/theme.ts`; add none.

| Token | Meaning |
| --- | --- |
| `paper` (`#ece5d6`) | the stage and dashboard ground |
| `raised` (`#f5f0e6`), `sunken` (`#ded4c0`) | cards and recessed controls |
| `rule`, `rule2` | warm borders and separators |
| `ink`, `ink2`, `ink3` | primary, secondary, and muted text |
| `accent` (crimson) | ToolForge brand and focus |
| `info` (indigo) | work in progress |
| `ok` (forest green) | passed and active |
| `bad` (crimson) with `hatch()` | failed and rejected |
| `warn` (ochre) | human steps, skipped, and `verified_basic` |

State must read without colour: failed is hatched, skipped is dashed and says so, and a human step is labelled. G7 remains "not needed" when no approval was requested.

## Type

Besley for display headings and wordmarks, Source Serif for interface text and captions, Plex Mono for commands and data. Captions are 56 to 76 px, stage labels at least 20 px, and stage interface text at least 22 px (`type` in `config/theme.ts`). Desk text is smaller and is read through the camera.

## Surfaces

Use flat warm-paper grounds, raised cream cards, fine warm rules, and restrained shadows. Keep the terminal as the dark code well shown by the dashboard. The dashboard's faint paper wash and crimson underline may use gradients; do not add decorative grids, dark vignettes, glows, or blurred glass.

## Motion

Springs from `lib/spring.ts`: `uiPop` for things appearing, `panel` for windows, `camera` for moves, `settle` for state changes. Nothing bounces for decoration. Every frame is a pure function of its frame number; no CSS animations or transitions. No frame range longer than 75 frames without movement while the desk is visible.

## Never

Screenshots, stock imagery, logos other than the ToolForge mark, emoji, or dark-theme effects.

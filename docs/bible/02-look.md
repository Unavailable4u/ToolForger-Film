# Look

A dark, quiet, technical film. One accent colour, plenty of space, motion that explains.

## Colour

All colour comes from `config/theme.ts`; add none.

| Token | Meaning |
| --- | --- |
| `accent` | the ToolForge brand, the current focus |
| `ok` (blue) | passed, active |
| `bad` with `hatch()` | failed, rejected |
| `warn` (amber) | a human step, skipped, `verified_basic` |
| `info` (violet) | running |
| `ink`, `ink2`, `ink3` | primary, secondary, faint text |

State must read without colour: failed is hatched, skipped is dashed and says so, a human step is labelled.

## Type

CMU Serif for titles and captions, CMU Typewriter for terminal and data, Inter for the dashboard interface. Captions are 56 to 76 px, stage labels at least 20 px, stage interface text at least 22 px (`type` in `config/theme.ts`). Desk text is smaller and is read through the camera.

## Motion

Springs from `lib/spring.ts`: `uiPop` for things appearing, `panel` for windows, `camera` for moves, `settle` for state changes. Nothing bounces for decoration. No frame range longer than 75 frames without movement while the desk is visible.

## Never

Screenshots, stock imagery, logos other than the ToolForge mark, gradients used as decoration, emoji.

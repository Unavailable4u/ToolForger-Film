# ToolForge film

A code-driven [Remotion](https://www.remotion.dev) film about [ToolForge](https://github.com/Unavailable4u/Tool-Forge): 1920×1080, 30 fps. Everything on screen is drawn by code from a recorded ToolForge run and from separate, labelled runs with Wellknown, Sandcovery and BoxLite.

The delivered film is the cut, 4680 frames (156 s): see [docs/guide/partner-film.md](docs/guide/partner-film.md). The 5100-frame source film stays underneath it.

The pitch deck is a second composition, `ToolForgeDeck`, one frame per slide, at most ten slides: see [docs/guide/pitch-deck.md](docs/guide/pitch-deck.md).

**State:** the source film is built. The partner cut, sound and final render are the open patches in [LEDGER.md](LEDGER.md).

## Setup

Node 20 or newer.

```bash
git clone https://github.com/Unavailable4u/Tool-Forge ../toolforge
npm ci
npm run typecheck
npm run evidence:check
npm run studio
```

The ToolForge checkout is read for reference and for `npm run evidence`. The captured evidence is already committed in `src/data/evidence.json`. Set `TOOLFORGE_REPO` if the checkout is somewhere else.

## Working on a patch

```bash
npm run ledger
npm run ledger -- claim 01 yourname
npm run --silent prompt -- 01
npm run ledger -- done 01
```

The first command lists what is ready. `prompt` prints a self-contained brief for one patch, to follow yourself or to hand to whoever builds it. The full routine is in [docs/guide/working-a-patch.md](docs/guide/working-a-patch.md).

## Commands

| Command | Does | Available |
| --- | --- | --- |
| `npm run studio` | Remotion Studio | now |
| `npm run typecheck` | TypeScript, no emit | now |
| `npm run evidence` | recapture `evidence.json` from the ToolForge checkout | now |
| `npm run evidence:check` | validate `evidence.json` | now |
| `npm run ledger` | progress, claims, plan check | now |
| `npm run prompt` | brief for one patch | now |
| `npm run assets` | check fonts and static files | patch 01 |
| `npm run script:check` | validate the scene scripts | patch 15 |
| `npm run sfx`, `sfx:check` | synthesise and check sounds | patch 30a |
| `npm run render`, `render:4k`, `render:frames` | render the film | patch 32a |
| `npm run check`, `motion`, `sheets` | stills, camera audit, contact sheets | patch 32b |
| `npm run submission` | cover, captions, film info | patch 33 |
| `npm run deck` | pitch deck as PNG slides and one PDF | patch 60 |
| `npm run deck:check` | slide count and the amount of text on each slide | patch 50 |
| `npm run honesty` | text, comment and attribution audit | patch 34 |

A command whose patch is not done prints which patch builds it and exits 1.

## Layout

```
src/config      theme, timeline, layout, camera targets, copy, scripts
src/data        evidence.json, its types and selectors
src/lib, src/fx timing helpers and the effect components
src/scenes      one module per scene, plus the camera handoff poses
src/ui, src/gfx desk windows and explainer graphics (built by patches)
src/dev         one preview composition per building block
src/gfx/deck    the pitch deck: frame, parts, one file per slide
docs            contracts, bible, guide, plan and patch briefs
```

## Licences

The fonts in `public/fonts` are Besley, Source Serif and IBM Plex Mono, under the SIL Open Font License (`LICENSE-besley.txt`, `LICENSE-source-serif.txt`, `LICENSE-plex-mono.txt`). Remotion has its own [licence](https://www.remotion.dev/license); check it before publishing.

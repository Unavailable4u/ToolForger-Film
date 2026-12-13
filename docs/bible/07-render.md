# Render and QA

## Stills

```bash
npx remotion still src/index.ts ToolForgeCut out/stills/cut-900.png --frame=900
```

Open the still and look at it. A passing typecheck says nothing about what is on screen. On first use Remotion downloads its own headless Chrome.

## Deliverable

`out/toolforge-film.mp4`, rendered from `ToolForgeCut`: 1920×1080, 30 fps, 156.0 s, H.264 yuv420p at CRF 18, AAC audio. `out/` is not committed.

## Before release

`typecheck`, `evidence:check`, `script:check`, `honesty`, `motion` and `check` all pass, the contact sheets have been read, and the render refuses nothing.

# Evidence

`src/data/evidence.json` is captured by `scripts/capture-evidence.mjs` from a ToolForge checkout and committed. Do not edit it by hand.

```bash
npm run evidence
npm run evidence:check
```

Recapture only when the recording changes, then recheck every storyboard number against the new file.

## The run

| Act | Id | What happens | Recording time |
| --- | --- | --- | --- |
| 1 | `forge` | find, write `sqlite_query`, gates, promote, run | 0 – 144.5 s |
| 2 | `reuse` | the same tool is found and run on another database | 144.8 – 151.4 s |
| 3 | `attack` | two hostile versions are rejected, `csv_totals` is promoted | 151.9 – 317.6 s |
| 4 | `software` | `blackjack_session`: step, step, rewind, step, close | 318.2 – 467.5 s |

Events come in recording seconds and are not evenly spaced: a self-test gate takes over a minute while others take under a second. Scripts compress time with pins.

## What is not in it

Entry hashes, gate summaries, the operator's reason, hostile source lines, attack results, benchmark results, challenger results, measured token counts.

## Recorded once

The evidence header holds the ToolForge version, recording date, seed, sandbox and source commit. `check-script`, `render` and the submission assets read it from there.

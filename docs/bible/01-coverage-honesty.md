# Coverage and honesty

The film shows one recorded run, plus separate partner runs that are labelled as separate. It claims what those runs show and nothing more. Partner rules are in [08-partners.md](08-partners.md).

## Facts that must stay true on screen

| Fact | What the film may say |
| --- | --- |
| The agent was scripted | "Scripted agent: no language model chose these actions" |
| The operator was scripted | "Scripted operator step". A person decides in real use; the agent cannot |
| The run is a replay | the terminal is rendered from the record and carries the badge; it is not a screen capture |
| G5 was skipped for every tool that reached it | show it as skipped wherever gates are shown; the status is `verified_basic` |
| G7 never ran | the tools ask for no network or secrets, so there is no approval request; they are promoted by hand |
| Attack, benchmark and challenger results | "not measured". The 32 attacks are a catalogue, not a score |
| Token counts | always labelled "estimated" |
| Containment | decoys were read inside a sandbox with no network. Nothing was taken anywhere. A clean run is evidence, not proof |

## Traps in the data

- `decoy_events` on a **call** event counts every decoy event, including the planting, so a clean call records 1. Never show that number. Only the G6 gate metrics (`decoys_planted`, `decoy_events`) mean what they say.
- `real_secret_audit` is `not_measured`. Never present it as a pass.
- The three decoy reads share one instant, within 10 ms. Spacing them out on screen is pacing, not measurement.
- Gate summaries and the operator's reason text are not in the evidence. Do not write them yourself.

## Words

Never: secure, secured, safe, provably, unhackable, bulletproof, foolproof, guarantee, zero risk, 100%, all gates passed, fully verified, real attack, stolen, leaked, or "autonomous" on its own.

## Hostile code

`expense_totals` and `expense_totals_quiet` are never shown as source, quoted or paraphrased line by line. The evidence holds no lines of them; keep it that way.

## Numbers

Every number on screen is read from `src/data` (the recording in `evidence.json`, the partner runs in `partners.json`). A missing value shows "not measured", never 0 and never an empty cell. A ratio is shown only beside the two numbers it came from.

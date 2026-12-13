# Scenes

## The cut (what is delivered)

`ToolForgeCut`, 4680 frames, 156 s. Film rows play that range of the source film below; insert rows are new scenes. `src/config/edit.ts` is the source.

| Output | Row | Source frames | Says | Patch |
| --- | --- | --- | --- | --- |
| 0 - 299 | insert `open` | - | all three partners and their jobs | 41 |
| 300 - 449 | film | 600 - 749 | the shelf has no tool | - |
| 450 - 749 | insert `wellknown` | - | look before you build | 42 |
| 750 - 1349 | film | 750 - 1349 | write it, six gates | - |
| 1350 - 1649 | insert `sandcovery` | - | a second opinion | 43 |
| 1650 - 1889 | insert `boxlite` | - | the outage | 44 |
| 1890 - 3599 | film | 1350 - 3059 | promote, reuse, attack | - |
| 3600 - 4019 | film, fade out | 3660 - 4079 | the record | - |
| 4020 - 4679 | film | 4440 - 5099 | architecture and outro with partners | 46 |

Left out: hook (0 - 299) and title (300 - 599), replaced by the opener; session (3060 - 3659) and "not measured" (4080 - 4439), to give the time to the partners. To restore one, add its film row in order.

## The source film

| Scene | Frames | Desk | Says | Patch |
| --- | --- | --- | --- | --- |
| S0 Hook | 0 – 299 | hidden | who checks a tool an agent wrote? | 20 |
| S1 Title | 300 – 599 | hidden | ToolForge | 21 |
| S2 Forge | 600 – 1499 | shown | find, write, gates, promote, run | 22a, 22b, 22c |
| S3 Reuse | 1500 – 1859 | shown | found, not rebuilt | 23 |
| S4 Attack | 1860 – 3059 | shown | two rejections, then the honest tool | 24a – 24d |
| S5 Session | 3060 – 3659 | shown | state across calls, rewind | 25 |
| S6 Ledger | 3660 – 4079 | shown | the record | 26 |
| S7 Measured | 4080 – 4439 | shown | what is not measured | 27 |
| S8 Architecture | 4440 – 4919 | hidden | the pieces | 28 |
| S9 Outro | 4920 – 5099 | hidden | name and repository | 29 |

The beat is 15 frames (120 BPM). Captions and hits land on beats. Each storyboard is in its patch brief.

## Joining scenes

`scenes/handoff.ts` fixes the camera pose at every boundary where the desk stays on screen. Parts built in parallel meet because both sides use those poses.

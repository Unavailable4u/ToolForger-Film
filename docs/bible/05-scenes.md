# Scenes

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

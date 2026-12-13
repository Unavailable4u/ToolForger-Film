# Ledger

This file is generated. Change it with `npm run ledger -- claim|release|done <id>`, never by hand.

**Progress:** 56 of 69 done, 0 claimed.

## Parallel and ordered

Patches in the same wave never depend on each other and own different files, so they can be built at the same time. A patch can start as soon as everything in its Needs column is done; it does not have to wait for the rest of the wave before it.

**Longest ordered chain** (weighted by size): 00 → 02 → 04 → 37 → 05b → 16b → 16c → 25 → 30b → 35a → 35b → 36

## Wave 0

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 00 | Starter repo: engine, evidence, contracts, plan | L | - | done |  |

## Wave 1

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 01 | [Brand: Mark, gate glyphs, asset check](docs/patches/01.md) | S | 00 | done |  |
| 02 | [Dashboard kit and GateStrip](docs/patches/02.md) | M | 00 | done |  |
| 03 | [Terminal window, view and line formatter](docs/patches/03.md) | L | 00 | done |  |
| 08a | [SandboxBox](docs/patches/08a.md) | S | 00 | done |  |
| 08b | [DecoyRack](docs/patches/08b.md) | S | 00 | done |  |
| 09 | [LedgerChain](docs/patches/09.md) | M | 00 | done |  |
| 10 | [SnapshotTimeline](docs/patches/10.md) | S | 00 | done |  |
| 11 | [Shelf and CompareStrip](docs/patches/11.md) | M | 00 | done |  |
| 12 | [ArchitectureDiagram](docs/patches/12.md) | L | 00 | done |  |
| 13 | [MeasuredTable and LimitsCard](docs/patches/13.md) | S | 00 | done |  |
| 14 | [PackageCard and HostileMemo](docs/patches/14.md) | S | 00 | done |  |
| 15 | [LedgerClock, derive and script validation](docs/patches/15.md) | M | 00 | done |  |
| 30a | [SFX synthesiser](docs/patches/30a.md) | M | 00 | done |  |
| 32b | [Check stills, motion audit, contact sheets](docs/patches/32b.md) | M | 00 | done |  |
| 34 | [Honesty audit script](docs/patches/34.md) | S | 00 | done |  |
| 38 | [Partner evidence from real runs](docs/patches/38.md) | S | 00 | done |  |

## Wave 2

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 04 | [Dashboard shell: window, header, live page](docs/patches/04.md) | M | 01, 02 | done |  |
| 07a | [GateRail (static)](docs/patches/07a.md) | S | 01 | done |  |
| 32a | [Render pipeline](docs/patches/32a.md) | M | 00, 34 | done |  |

## Wave 3

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 37 | [Paper dashboard reskin](docs/patches/37.md) | L | 01, 02, 03, 04, 07a, 08a, 08b, 09, 10, 11, 12, 13, 14 | done | reskin |

## Wave 4

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 05a | [Registry and Approvals pages](docs/patches/05a.md) | M | 02, 04, 37 | done | builder |
| 05b | [Version page and Blast panel](docs/patches/05b.md) | L | 02, 04, 37 | done | builder |
| 06a | [Sessions and Wanted pages](docs/patches/06a.md) | M | 02, 04, 37 | done | builder |
| 06b | [Attack Lab and Benchmark pages](docs/patches/06b.md) | M | 02, 04, 37 | done | shaikh-dotcom |
| 07b | [GateRail motion](docs/patches/07b.md) | S | 07a, 37 | done | shaikh-dotcom |
| 16a | [Terminal state from frame](docs/patches/16a.md) | M | 03, 15, 37 | done | shaikh-dotcom |
| 20 | [S0 Hook (0-299)](docs/patches/20.md) | S | 11, 14, 34, 37 | done | shaikh-dotcom |
| 21 | [S1 Title (300-599)](docs/patches/21.md) | S | 01, 07a, 34, 37 | done | builder |
| 28 | [S8 Architecture (4440-4919)](docs/patches/28.md) | M | 12, 34, 37 | done |  |
| 29 | [S9 Outro (4920-5099)](docs/patches/29.md) | S | 01, 34, 37 | done |  |
| 39 | [The cut: slot new scenes between finished ones](docs/patches/39.md) | M | 37 | done | builder |

## Wave 5

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 16b | [Dashboard state from frame](docs/patches/16b.md) | L | 04, 05a, 05b, 06a, 06b, 15, 37 | done | shaikh-dotcom |
| 40 | [Partner kit: pipeline, chips, code block](docs/patches/40.md) | M | 38, 39 | done |  |

## Wave 6

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 16c | [ForgeDesk wiring and cursor anchors](docs/patches/16c.md) | M | 16a, 16b, 37 | done | shaikh-dotcom |
| 41 | [Opener: all three partners from the first frame](docs/patches/41.md) | M | 40 | done |  |
| 42 | [Wellknown scene: look before you build](docs/patches/42.md) | M | 40 | done |  |
| 43 | [Sandcovery scene: the second opinion](docs/patches/43.md) | M | 40 | done |  |
| 44 | [BoxLite scene: the check survives an outage](docs/patches/44.md) | S | 40 | done |  |
| 45 | [Partner rail over the recorded scenes](docs/patches/45.md) | S | 40 | done |  |
| 46 | [Architecture and outro with partners](docs/patches/46.md) | M | 40 | done |  |

## Wave 7

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 22a | [S2a Find and write (600-899)](docs/patches/22a.md) | M | 11, 14, 16c, 34, 37 | done | builder |
| 22b | [S2b Gates one to four (900-1199)](docs/patches/22b.md) | M | 07b, 16c, 34, 37 | done | Unavailable4u |
| 22c | [S2c Skip, contain, promote, run (1200-1499)](docs/patches/22c.md) | M | 07b, 16c, 34, 37 | done | builder |
| 23 | [S3 Reuse (1500-1859)](docs/patches/23.md) | M | 11, 16c, 34, 37 | done |  |
| 24a | [S4a Poisoned file, caught at G1 (1860-2159)](docs/patches/24a.md) | M | 07b, 14, 16c, 34, 37 | done |  |
| 24b | [S4b The quiet variant (2160-2459)](docs/patches/24b.md) | M | 07b, 16c, 34, 37 | done |  |
| 24c | [S4c Decoys at G6 (2460-2759)](docs/patches/24c.md) | M | 08a, 08b, 16c, 34, 37 | done |  |
| 24d | [S4d The honest tool (2760-3059)](docs/patches/24d.md) | M | 07b, 14, 16c, 34, 37 | done | builder |
| 25 | [S5 Session: blackjack_session (3060-3659)](docs/patches/25.md) | L | 07b, 10, 16c, 34, 37 | done | builder |
| 26 | [S6 Ledger (3660-4079)](docs/patches/26.md) | L | 09, 16c, 34, 37 | done | builder |
| 27 | [S7 Measured: what is not shown (4080-4439)](docs/patches/27.md) | M | 13, 16c, 34, 37 | done |  |
| 50 | [Deck kit: composition, slide frame, parts, film stills, density check](docs/patches/50.md) | L | 37, 39, 40, 46 | ready |  |

## Wave 8

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 30b | [Cue map and FilmAudio for the cut](docs/patches/30b.md) | M | 20, 21, 22a, 22b, 22c, 23, 24a, 24b, 24c, 24d, 25, 26, 27, 28, 29, 30a, 39, 41, 42, 43, 44 | done |  |
| 33 | [Submission assets](docs/patches/33.md) | M | 20, 21, 22a, 22b, 22c, 23, 24a, 24b, 24c, 24d, 25, 26, 27, 28, 29, 32a, 37, 39, 41, 42, 43, 44, 46 | done |  |
| 51 | [Slide 1: Title](docs/patches/51.md) | S | 50, 40 | blocked |  |
| 52 | [Slide 2: The problem](docs/patches/52.md) | S | 50 | blocked |  |
| 53 | [Slide 3: The idea, six gates on screen](docs/patches/53.md) | M | 50 | blocked |  |
| 54 | [Slide 4: Where the three partners fit](docs/patches/54.md) | S | 50, 40 | blocked |  |
| 55 | [Slide 5: Wellknown, look before you build](docs/patches/55.md) | M | 50, 42 | blocked |  |
| 56 | [Slide 6: Sandcovery, a second opinion](docs/patches/56.md) | M | 50, 43 | blocked |  |
| 57 | [Slide 7: BoxLite, the backup is not a retry](docs/patches/57.md) | M | 50, 44 | blocked |  |
| 58 | [Slide 8: A person decides, and the record shows it](docs/patches/58.md) | M | 50 | blocked |  |
| 59 | [Slide 9: An MCP server any agent can use](docs/patches/59.md) | M | 50, 46 | blocked |  |
| 60 | [Deck export: PNG slides and PDF](docs/patches/60.md) | M | 50 | blocked |  |

## Wave 9

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 35a | [Full QA pass](docs/patches/35a.md) | M | 20, 21, 22a, 22b, 22c, 23, 24a, 24b, 24c, 24d, 25, 26, 27, 28, 29, 30b, 32b, 34, 37, 39, 41, 42, 43, 44, 45, 46 | done |  |
| 61 | [Deck QA, polish and speaker sheet](docs/patches/61.md) | M | 51, 52, 53, 54, 55, 56, 57, 58, 59, 60 | blocked |  |

## Wave 10

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 35b | [Polish from the QA list](docs/patches/35b.md) | M | 35a | done |  |

## Wave 11

| Patch | Title | Size | Needs | State | Claim |
| --- | --- | --- | --- | --- | --- |
| 36 | [Release checklist and final render](docs/patches/36.md) | S | 30b, 33, 35b | ready |  |

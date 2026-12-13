# Partners

The judges score how Wellknown, Sandcovery and BoxLite are used. The film shows it from the first frame, and shows only what was really run.

## The three jobs

| Partner | When | What happens | Code in ToolForge |
| --- | --- | --- | --- |
| Wellknown | before building, when the shelf has no confident match | `forge_discover` lists public agents and MCP servers that may already do the job | `partners/wellknown.py` |
| Sandcovery | on a registered tool, when the operator asks | the tool's own tests run again in a separate sandbox with egress denied | `partners/sandcovery.py` |
| BoxLite | only when the first provider checked nothing | the same check, in a box with networking disabled | `partners/boxlite.py` |

## Each partner scene answers three questions

1. When is it called? The pipeline.
2. How is it built in? A real code excerpt and its guard.
3. What did it answer? A real result with its date.

## What may be said

| Fact | What the film may say |
| --- | --- |
| The recorded run called no partner | partner scenes carry "Separate run" and the date; the rail says "Where partners fit" |
| The outage was forced | "Simulated outage", on screen for the whole scene |
| A second opinion runs gate G3 without mutation testing | "the tool's own tests, run again". Not containment, not an audit |
| It never changes a status | say so; never draw it as a gate that passes or rejects |
| It is not written to the ledger | never draw it on the ledger chain |
| Provider hardening is not measured by ToolForge | no claim about the strength of any provider |
| Wellknown listings are third-party text | "listings", never "verified tools"; "live" is what the index last saw |
| Tools needing network, secrets or decoys are refused remotely | may be said in exactly those words |

## Never

A result typed by hand, a listing reordered or picked, a partner logo, "powered by", "certified", or a claim of partnership or endorsement.

## Human+Tech Week

Area 04, Human+AI Collaboration & Trust. The film names consent (only a person promotes), transparency (skipped is shown as skipped), accountability (the ledger) and oversight (the second opinion is for the person).

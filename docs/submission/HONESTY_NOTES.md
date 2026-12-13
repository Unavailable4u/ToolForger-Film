# Honesty notes

What the film is, what it is not, and where each claim can be checked. The film shows only what was recorded or run, and says so on screen.

## The film

- It is a rendered replay. The terminal and dashboard are drawn from the recorded ledger. They are not a screen capture.
- The recorded agent was scripted. No language model chose its actions. The operator steps are scripted too; in real use a person decides and the agent cannot.
- The recording is from 3 December 2026 on a Docker sandbox through MiniLocker. Its provenance is in `src/data/evidence.json` (`meta`).
- The delivered cut leaves out two scenes of the recording to make room for the partners: the stateful session with a rewind, and the "not measured" scene. What the second one says still holds and is repeated below.

## The partners

- Partner results are separate runs, made on 13 December 2026 and dated on screen. The recorded run called no partner.
- Those runs checked `sqlite_query@1.0.0`, the tool from the recording, with the same code (`sameCodeAsRecording` in `src/data/partners.json`).
- The outage is simulated. Sandcovery was made unreachable on purpose by pointing it at a closed local port, and the film says "Simulated outage" for the whole scene. The BoxLite check itself was a real run; only the reason it was asked to take over was staged.
- The second opinion runs the tool's own tests again (gate G3, without mutation testing). It is not containment and not an audit. It never changes a status and is not written to the ledger.
- ToolForge does not measure the hardening of any provider, and the film makes no claim about it.
- Tools that need network access, secrets or decoys are refused remotely.
- Wellknown listings are third-party text. The film calls them listings, never verified tools. "Live" means what the index last saw. Five came back and three are shown, in the order the index gave them.
- A Wellknown query that looks like a secret is not sent. The film shows the guard in the code, not a case where it fired.
- No partner logo, no "powered by", no claim of partnership or endorsement.

## The recording

- Gate G5, the challenger, was skipped for every tool that reached it. Those tools stop at `verified_basic`, and the film shows G5 as skipped wherever gates appear.
- Gate G7 never ran. The recorded tools ask for no network or secrets, so there was no approval request, and they are promoted by hand.
- Attack results, benchmark results and challenger results are not measured. The catalogue of attacks is a catalogue, not a score.
- Token counts are estimated, and labelled so.
- Two tools were rejected: one at G1 and one at G6. The decoys were read inside a sandbox with no network, and nothing was taken anywhere. A clean run would be evidence, not proof.
- The three decoy reads happened within a few milliseconds of each other. Spacing them out on screen is pacing for reading, and the film says so.
- The source of the two hostile tools is never shown, quoted or described line by line.
- The ledger chain on screen is drawn for display. Its link ids are not the ledger's own hashes, and the film says so.
- The ledger is a hash chain, not a witness: it shows events were not edited afterwards, not that a consistent history really ran.

## Where to check

| Claim | Where |
| --- | --- |
| Partner roles, commands, limits | `README.md` and `docs/PARTNERS.md` in the ToolForge repository |
| Partner code shown in the film | `src/toolforge/partners/wellknown.py`, `sandcovery.py`, `boxlite.py` and `src/toolforge/services/corroborate.py`; the excerpts and line numbers are in `src/data/partners.json` |
| Partner results | `src/data/partners.json` and the raw files in `partner-runs/` |
| Recording and counts | `src/data/evidence.json`, captured from `demo/recordings/main/` in the ToolForge repository |
| Known limits, in the project's own words | `docs/KNOWN_LIMITATIONS.md` in the ToolForge repository |
| The text of every caption | `out/submission/captions.srt`, built from the copy files by `npm run submission` |

## Narration

The narrated copy uses a synthetic voice. Every line is a caption from the film or a part of one. Credit it in the video description: "Voice: Pocket TTS by Kyutai (CC BY 4.0), jane voice from the VCTK corpus (CC BY 4.0)."

# Slides: six-slide outline

For the presentation material on the submission page. Each slide names the film moment to take a still from (output time in the cut, `ToolForgeCut`), what goes on the slide, what to say, and where the claim comes from. Nothing here goes beyond the film.

## 1. The problem

- Title: An agent writes its own tool. Who checks it?
- On the slide: the question, the ToolForge wordmark, "an MCP server that lets an agent build, verify and reuse its own tools".
- Say: an agent that lacks a capability either gets stuck or writes a tool nobody has checked. ToolForge forges, verifies and reuses tools, and a person decides what becomes usable.
- Still: opener, 0:00 to 0:02 (`thumb-1-opener.png` is the later frame with all three partners).
- Source: README, first section.

## 2. Where the partners fit

- Title: Three partners, three points in a tool's life.
- On the slide: the pipeline from the opener: need, Wellknown, forge, local gates, Sandcovery, BoxLite, a person.
- Say: Wellknown looks before a tool is built. Sandcovery runs the tool's tests again when the operator asks. BoxLite takes over only if that check could not run. A person decides at the end.
- Still: opener, 0:02 to 0:08; the partner rail that sits under the recorded scenes from 0:10 on.
- Source: README, "How ToolForge uses Wellknown, Sandcovery and BoxLite".

## 3. Wellknown: look before you build

- Title: forge_discover
- On the slide: when (the shelf has no confident match), the `status` the index answered with, the listings as returned, the guard line that stops a secret-shaped query from being sent.
- Say: five listings came back on 13 December 2026 and three are shown, in the index's order. They are third-party text and are never run.
- Still: Wellknown scene, 0:18 to 0:25 (`thumb-2-wellknown-result.png`).
- Source: `src/toolforge/partners/wellknown.py`, `docs/PARTNERS.md`; the run is in `src/data/partners.json`.

## 4. Sandcovery: the second opinion

- Title: toolforge corroborate
- On the slide: the `deny_all` line from the code, the command, the result `agreed` with its summary, and the line "The tool's own tests, run again. Not containment, not an audit."
- Say: the same tests run again in a separate sandbox with the network denied. The result is evidence for the person and never changes the tool's status.
- Still: Sandcovery scene, 0:51 to 0:54 (`thumb-3-sandcovery-result.png`).
- Source: `src/toolforge/partners/sandcovery.py`, `docs/PARTNERS.md`.

## 5. BoxLite: the check survives an outage

- Title: The backup is not a retry.
- On the slide: the simulated outage label, Sandcovery shown as skipped, BoxLite taking over and agreeing, the takeover condition from `services/corroborate.py`.
- Say: Sandcovery was made unreachable on purpose, so nothing was checked, and BoxLite ran the same check with networking disabled. If the first provider had disagreed, that answer would stand.
- Still: BoxLite scene, 0:58 to 1:02.
- Source: `src/toolforge/partners/boxlite.py`, `src/toolforge/services/corroborate.py`.

## 6. A person decides, and the record shows it

- Title: Transparency, consent, accountability, oversight.
- On the slide: the architecture with the partners drawn dashed as optional, the ledger, and the operator.
- Say: only a person promotes, a skipped gate is shown as skipped, every local step is on a hash-chained ledger, and the second opinion is for the person. G5 did not run in this recording, and the film shows it.
- Still: the decoy moment (`thumb-4-decoy-moment.png`) for the containment point, then the architecture at 2:14 to 2:29.
- Source: README, "A person stays in charge"; `docs/ARCHITECTURE.md`.

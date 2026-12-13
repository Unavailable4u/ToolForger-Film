# Parallel work

Patches own separate files, so two ready patches never edit the same source. Give each its own branch or git worktree.

The shared files are `docs/plan/status.json` and `LEDGER.md`. On a merge conflict keep both entries in `status.json`, then run `npm run ledger -- write`.

Exceptions to file ownership: patch 16c may add `data-anchor` attributes to existing components; patch 35b may fix defects in any scene, insert, graphic, interface, state, copy or script file once the owners are done; patches 38, 39, 40, 45, 46 and 30b may change the files listed under ALSO EDITS in their briefs. Of those, 39, 45 and 30b all touch `src/ToolForgeCut.tsx`, so merge 39 first and then the other two one at a time.

The pitch deck patches (50 to 61) follow the same rule. Patch 50 alone edits `src/Root.tsx` and `src/dev/catalog.ts`. Patches 51 to 59 each own one slide file and one copy file, and 61 may edit any deck file once they are done. See [the deck guide](pitch-deck.md).

## Changing the plan

Edit `docs/plan/patches.json`, then run `npm run ledger -- write` and `npm run ledger -- check`. To split a patch, add two entries with their own owned files and point the dependents at them.

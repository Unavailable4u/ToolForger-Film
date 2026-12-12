# Parallel work

Patches own separate files, so two ready patches never edit the same source. Give each its own branch or git worktree.

The shared files are `docs/plan/status.json` and `LEDGER.md`. On a merge conflict keep both entries in `status.json`, then run `npm run ledger -- write`.

Two exceptions to file ownership: patch 16c may add `data-anchor` attributes to existing components, and patch 35b may fix defects in any scene, graphic, interface, state, copy or script file once the owners are done.

## Changing the plan

Edit `docs/plan/patches.json`, then run `npm run ledger -- write` and `npm run ledger -- check`. To split a patch, add two entries with their own owned files and point the dependents at them.

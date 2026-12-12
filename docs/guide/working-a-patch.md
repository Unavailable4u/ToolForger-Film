# Working on a patch

1. `git pull`, `npm ci`, then `npm run ledger` to see what is ready.
2. `npm run ledger -- claim <id> <name>` and commit that change first, so nobody else takes it.
3. `npm run --silent prompt -- <id>` prints the brief. It is the same content as `docs/patches/<id>.md` plus what to read.
4. Build only the owned files. Preview in Studio with the patch's `Dev*` composition.
5. Run every command under Checks and look at the stills.
6. Write `docs/notes/<id>.md`.
7. `npm run ledger -- done <id>`, commit, merge.

If you stop early, say where in the notes and run `npm run ledger -- release <id>`.

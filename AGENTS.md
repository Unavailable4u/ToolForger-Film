# Rules for anyone building a patch

1. One patch at a time. Edit only the files it owns, plus those its brief lists under ALSO EDITS. If something else is wrong, write it in your notes file and leave it.
2. Read [docs/CONTRACTS.md](docs/CONTRACTS.md) and the bible pages your patch lists before writing code.
3. Honesty rules bind: [docs/bible/01-coverage-honesty.md](docs/bible/01-coverage-honesty.md).
4. Numbers and names on screen come from `src/data/select.ts` and `src/data/partners.ts`. Never type them.
5. Every frame is a pure function of the frame number. No `Date`, no `Math.random`, no timers, no CSS animations or transitions. Use `src/lib`.
6. No CSS files and no class names. Inline styles with `theme` constants.
7. No code comments. No author, contributor or tool attribution in source, docs or commits.
8. Do not change `package.json`, `src/config/script/types.ts`, `src/scenes/handoff.ts` or another patch's files unless your patch says so.
9. Never run or copy the hostile tools from the ToolForge repository, and never show their source.
10. Finish with every check in your patch, look at the stills yourself, write `docs/notes/<id>.md`, then `npm run ledger -- done <id>`.

## Notes file

`docs/notes/<id>.md` is read by the patches that depend on yours. Keep it short: what you exported (names and props), layout facts others need, anything you could not do and why.

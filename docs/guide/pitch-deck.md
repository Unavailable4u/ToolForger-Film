# Pitch deck: what to do, in order

The film is done. This builds the pitch deck for it: nine slides in `ToolForgeDeck`, exported as PNG and PDF. Read [the deck page](../bible/09-deck.md) first. It holds the look, the density budgets and the honesty rules every slide follows.

## What you get

`npm run deck` writes `out/deck/slide-01.png` to `slide-09.png`, `out/deck/toolforge-deck.pdf` and `out/deck/deck-info.json`. `npm run deck:check` checks the slide count and the amount of text on each slide.

## The patches

Each brief: `npm run --silent prompt -- <id>`. The routine is the same as for the film: one patch, its checks, look at the still, notes, `npm run ledger -- done <id>`.

| Order | Patch | What | Can run beside |
| --- | --- | --- | --- |
| 1 | [50](../patches/50.md) | deck kit, composition, film stills, density check | - |
| 2 | [51](../patches/51.md) | slide 1, title | 52 to 60 |
| 2 | [52](../patches/52.md) | slide 2, the problem | the rest of this row |
| 2 | [53](../patches/53.md) | slide 3, the idea | the rest of this row |
| 2 | [54](../patches/54.md) | slide 4, where the partners fit | the rest of this row |
| 2 | [55](../patches/55.md) | slide 5, Wellknown | the rest of this row |
| 2 | [56](../patches/56.md) | slide 6, Sandcovery | the rest of this row |
| 2 | [57](../patches/57.md) | slide 7, BoxLite | the rest of this row |
| 2 | [58](../patches/58.md) | slide 8, a person decides | the rest of this row |
| 2 | [59](../patches/59.md) | slide 9, architecture and the repository | the rest of this row |
| 2 | [60](../patches/60.md) | export to PNG and PDF | the rest of this row |
| 3 | [61](../patches/61.md) | QA, polish, speaker sheet | - |

Patch 50 goes first because everything else imports from it. After it, patches 51 to 60 own separate files and can be built at the same time, each on its own branch or worktree. Patch 61 waits for all of them.

`src/Root.tsx` and `src/dev/catalog.ts` are edited by patch 50 only. `src/gfx/deck/slides.ts` is owned by patch 50 and lists the nine slides in order. Patches 51 to 59 each replace one stub file, `Slide01.tsx` to `Slide09.tsx`, and add one copy file, `deck01.ts` to `deck09.ts`.

## Checking as you go

```bash
npm run typecheck
npm run honesty
npm run deck:check -- --slide 4
npx remotion still src/index.ts ToolForgeDeck out/stills/deck-04.png --frame=3
```

The frame is the slide number minus one. Open the still and look at it, at full size and again at 960 px wide. A passing check says nothing about what is on screen.

`npm run deck:check` with no flag checks every slide and fails while any slide is still a stub. `npm run deck:check -- --list` shows which slides are built.

## Handing a patch to someone else

> Read AGENTS.md and docs/guide/pitch-deck.md, then build the first patch in its table that the ledger shows as ready. One patch only. Run its checks, look at its still, give me the .patch file and stop. Never type a number, name or line of code by hand.

## Changing the deck

- To drop a slide, delete its entry in `src/gfx/deck/slides.ts`. Page numbers and the kicker numbers follow the list, so nothing else changes. Delete its stub or finished file in the same commit.
- To add a slide, add an entry and a `SlideNN.tsx`, up to the cap of ten. Write it as a new patch in `docs/plan/patches.json` and run `npm run ledger -- write`.
- The film is not touched by any of this. Its cut, its patches and patch 36 stay as they were.

## If you are late

Build 50, 51, 54, 55, 56, 57 and 59 and export. Those carry the partners and the repository. Then 53, 58 and 52 in that order. Patch 61 can be reduced to looking at every still once and fixing what is plainly wrong.

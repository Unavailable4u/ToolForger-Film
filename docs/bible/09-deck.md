# Pitch deck

`ToolForgeDeck` is the pitch deck: a second composition next to `ToolForgeCut`. It has one frame per slide, so frame 0 is slide 1. Slides are stills drawn by code in the film's own paper look, exported as PNG and as one PDF by `npm run deck`. It tells the same story as the film and claims nothing the film does not.

The plan builds nine slides. The hard cap is ten (`MAX_SLIDES` in `src/config/deck.ts`). The film's rules still bind: [01-coverage-honesty.md](01-coverage-honesty.md), [02-look.md](02-look.md), [08-partners.md](08-partners.md).

## How much goes on a slide

The maintainer's reference deck was measured, and the budgets below follow it. In that deck every slide is one idea: a one-line headline of about eight words with one phrase in the accent colour, a one-line sub of about fourteen words, then one or two panels (a picture with one or two numbered dots, or a list of at most five short items), at most one big bar or strip, and one footnote line. Body copy runs from about twenty to sixty words. The title slide has the least. The pricing slide has the most, and it is the one that feels full.

| Part | Budget | Counted by `npm run deck:check` |
| --- | --- | --- |
| Headline | at most 12 words, one line preferred, two at most | yes |
| Sub | at most 20 words, one line | yes |
| Body copy | 12 to 60 words (title slide: up to 60, no minimum) | yes, every string in `body` |
| List | at most 5 items | yes |
| Panels | at most 2, plus at most 1 strip or accent bar | by eye |
| Data text | 3 listings, 6 code lines, 1 result summary | by eye |
| Footnote | one line | by eye |

Too crowded: a third panel, a sixth list item, two paragraphs, a table, text under 22 px. Too empty: a headline with no picture, a slide that is only text, a panel that is half blank. Each content slide needs one piece of proof: a film still, a real result, real code, or the pipeline.

## Grid

Stage 1920×1080. All colour comes from `theme`. No dark slides: the deck is paper from first slide to last.

| Part | Rule |
| --- | --- |
| Margins | 96 left and right. Content is 1728 wide |
| Kicker | y 84, Plex Mono 600, 24 px, tracking 0.16em, uppercase, accent. Reads `NN · LABEL` where NN is the slide number minus one, so slide 2 reads `01` |
| Headline | y 132, Besley 800, 80 px, line height 1.08, ink. The last phrase is accent. At most 46 characters a line. The title slide uses 128 px |
| Sub | Source Serif 400, 36 px, `ink3`, under the headline |
| Corner | the ToolForge `Mark` at 56 px, top right at the margin. Not on the title slide |
| Content | starts at y 340 under a one-line headline and y 430 under a two-line one, ends at y 930 |
| Footnote | y 948, Plex Mono 22 px, `ink3`, one line, left |
| Page | `NN / TT`, Plex Mono 22 px, `ink3`, right at the margin, y 1008 |
| Panel | `raised` fill, 2 px `rule2` border, radius 18, `liftShadow`, 28 px padding. A mono label at the top, with a numbered dot before it when the panel is one of two |
| Numbered dot | accent circle, 44 px, `onAccent` numeral in Plex Mono 600. It points at a part of a picture, or numbers a panel |
| Accent bar | accent fill, `onAccent` text in Besley 800 at 48 px, radius 18, at most one on a slide |
| Strip | `warnWash` fill, dashed `warn` border, Source Serif 26 px. Used for honest limits |

Type floors: 22 px for anything the audience is meant to read, 28 px or more for body lines. A film still is a picture and is exempt, but its dots and labels are not.

State must read without colour, as in the film: failed is hatched, skipped is dashed and says so, a human step is labelled.

## Film stills

A film still is a frame of `ToolForgeCut`, drawn live by `FilmStill` from the same code as the film, never a screenshot. It works only on frames that fall inside a film segment of the cut, not inside an insert. Two slides use one:

| Slide | Moment | Why |
| --- | --- | --- |
| 3 | `momentOut("status:verified_basic")` plus a small offset | the gate rail with G5 shown as skipped |
| 8 | halfway between the first `decoy:read` and `gate:G6:failed` | the decoy moment, the same one as `thumb-4-decoy-moment.png` |

Every film still carries the line `globalCopy.renderedBadge` under it. A still never shows the source of `expense_totals` or `expense_totals_quiet`; if one does, move the frame.

## Honesty on slides

- The agent was scripted, and the run is a replay. Slide 3 says so under its still.
- G5 did not run. Wherever gates are drawn, G5 is shown as skipped.
- Attack, benchmark and challenger results are not measured.
- A partner result carries its `RunChip` with the run date. The recorded run called no partner.
- The outage is simulated and the slide says "Simulated outage".
- Wellknown results are listings, never verified tools, and the three shown keep the order the index gave.
- The second opinion is the tool's own tests, run again. Not containment, not an audit. It never changes a status.
- No partner logo, no "powered by", no claim of partnership or endorsement.
- Copy files hold no numerals. Slide numbers, counts, dates and metrics are drawn from the slide index or from `src/data`.
- Never a result, name, count or line of code typed by hand.

## The nine slides

| # | Patch | Slide | Headline | Proof on the slide |
| --- | --- | --- | --- | --- |
| 1 | 51 | Title | Agents that build their own tools. | the mark, the three partners named, the replay line |
| 2 | 52 | The problem | An agent writes its own tool. Who checks it? | two ways it goes wrong, four things a person needs to see |
| 3 | 53 | The idea | Forged, verified, reused. A person decides. | film still of the gates, five steps |
| 4 | 54 | Where the partners fit | Three partners, three points in a tool's life. | the partner pipeline |
| 5 | 55 | Wellknown | Look before you build: ask the public index. | real listings and the guard in the code |
| 6 | 56 | Sandcovery | A second opinion on the tool's own tests. | the `deny_all` check and the real result |
| 7 | 57 | BoxLite | The backup is not a retry. | the simulated outage, the takeover code, the result |
| 8 | 58 | A person decides | A person decides, and the record shows it. | film still of the decoy moment, four principles, the limits |
| 9 | 59 | The build | An MCP server any agent can use. | the architecture with the partners dashed, the repository |

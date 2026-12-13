# Partner film: what to do, in order

Written Sun 13 Dec 2026, about 14:00 Dhaka. Submission closes **22:00 Dhaka** (17:00 CET).

## Why the film changes

Four prizes are judged on how the partners are used. The old film does not mention them, and a judge may watch only the start. So the new cut opens on all three, gives each one its own scene at the point in a tool's life where it is really used, and keeps them in view in between. No finished scene is renumbered: the cut plays ranges of the old film with new scenes slotted between them.

Read [the cut table](../bible/05-scenes.md) and [the partner rules](../bible/08-partners.md).

## Step 1: the real runs (you, with your keys, before patch 38)

The film may only show what was run. Do this on your machine, from the ToolForge checkout, with your keys in its `.env`. It re-checks `sqlite_query`, the tool from the film's own recording, with identical code.

```bash
git pull && . .venv/bin/activate && pip install -e ".[dev,sandbox]"
export FILM=../ToolForger-Film
export TOOLFORGE_HOME="$PWD/../film-home"
export REF=sqlite_query@1.0.0
mkdir -p "$FILM/partner-runs"

python - <<'EOF'
import json, pathlib
package = json.load(open("demo/transcripts/01-forge.json"))["turns"][1]["reply"]["arguments"]["package"]
root = pathlib.Path("../film-package")
for name, text in package["files"].items():
    target = root / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(text, encoding="utf-8", newline="\n")
(root / "manifest.json").write_text(json.dumps(package["manifest"], indent=2) + "\n", encoding="utf-8")
EOF
toolforge images build
toolforge submit ../film-package
```

No Docker? Skip the Python block and the last two lines and run this instead. It uses the tool already in the demo data, and the film will not claim "same code as in the recording".

```bash
cp -r showcase-data "$TOOLFORGE_HOME" && export REF=csv_summary@1.0.4
```

Then the three partners:

```bash
python - <<'EOF' > "$FILM/partner-runs/package.json"
import json, os
from toolforge.config import load_settings
from toolforge.registry import Registry
from toolforge.services import corroborate as service
with Registry.from_settings(load_settings()) as registry:
    record = service.resolve(registry, os.environ["REF"])
    package, _ = service.package_of(registry, record)
    print(json.dumps({"ref": record.label, "code_sha": package.code_sha}))
EOF

python - <<'EOF' > "$FILM/partner-runs/wellknown.json"
import json
from toolforge.config import load_settings
from toolforge.operators import now_iso
from toolforge.partners.wellknown import WellknownClient
query = "answer a question over a SQLite database file"
found = WellknownClient.from_settings(load_settings()).search(query, 5)
print(json.dumps({"query": query, "asked_at": now_iso(), "status": found.status, "note": found.note,
                  "candidates": [c.as_dict() for c in found.candidates]}, indent=2))
EOF

TOOLFORGE_REMOTE_PROVIDER=sandcovery TOOLFORGE_REMOTE_BACKUP_PROVIDER= \
  toolforge corroborate "$REF" --json > "$FILM/partner-runs/sandcovery.json"

TOOLFORGE_REMOTE_PROVIDER=sandcovery TOOLFORGE_REMOTE_BACKUP_PROVIDER=boxlite \
  TOOLFORGE_SANDCOVERY_BASE_URL=http://127.0.0.1:9 \
  toolforge corroborate "$REF" --json > "$FILM/partner-runs/boxlite.json"

grep -h '"status"' "$FILM"/partner-runs/{wellknown,sandcovery,boxlite}.json
```

Expect `ok`, `agreed`, `agreed`. The last command forces the outage by pointing Sandcovery at a closed local port, so the film calls it simulated.

- `not_configured` or `unavailable` from Wellknown: set `TOOLFORGE_WELLKNOWN_BASE_URL` and the key in `.env`, then repeat that block.
- `skipped`: nothing was checked. Read the summary in the file, fix the cause, repeat.
- `disagreed`: a real result. Look at why before deciding anything. Do not rerun just to get a nicer one.
- The list is empty with status `ok`: you may try a shorter query. The film shows the query that was actually sent.

## Step 2: the patches

Each brief: `npm run --silent prompt -- <id>`. Same routine as before: one patch, its checks, look at the stills, notes, `npm run ledger -- done <id>`.

| Order | Patch | What | Priority | Can run beside |
| --- | --- | --- | --- | --- |
| 1 | [38](../patches/38.md) | partner data file | must | 39 |
| 1 | [39](../patches/39.md) | the cut engine | must | 38 |
| 2 | [40](../patches/40.md) | shared partner graphics | must | - |
| 3 | [41](../patches/41.md) | opener | must | 42, 43, 44 |
| 3 | [42](../patches/42.md) | Wellknown scene | must | 41, 43, 44 |
| 3 | [43](../patches/43.md) | Sandcovery scene | must | 41, 42, 44 |
| 3 | [44](../patches/44.md) | BoxLite scene | must | 41, 42, 43 |
| 4 | [46](../patches/46.md) | architecture and outro | should | 45 |
| 4 | [45](../patches/45.md) | partner rail | should | 46 |
| 5 | [30b](../patches/30b.md) | sound on the cut | should | 33 |
| 5 | [33](../patches/33.md) | cover, description, captions, slide outline | must | 30b |
| 6 | [35a](../patches/35a.md), [35b](../patches/35b.md) | QA and fixes | should | - |
| 7 | [36](../patches/36.md) | final render | must | - |

## Clock (Dhaka)

| By | Done |
| --- | --- |
| 14:45 | step 1 |
| 15:30 | 38, 39 |
| 16:15 | 40 |
| 17:30 | 41 to 44; make a preview render now (`npm run render -- --preview`) and watch it |
| 18:15 | 46, 45 |
| 19:00 | 30b, 33 |
| 19:30 | 35a, 35b |
| 20:30 | 36 |
| 21:00 | submitted |

A preview that exists beats a polished film that does not. Upload the best render you have as soon as the form allows it.

## If you are late

Skip in this order: 45, 46, 30b (a silent film is acceptable), 35b. The ledger blocks patches that wait on a skipped one; use `--force` and say so in the notes. A scene that is not finished is removed by deleting its row in `src/config/edit.ts`, never left as a stub.

## Outside this repository, do not forget

- **Demo URL.** It is required. Deploy with `docs/DEPLOY_SHOWCASE.md` in ToolForge, then give the address to patch 46 and put it in the ToolForge README.
- **Video link** in the ToolForge README, once uploaded.
- Track: Tools & Toolkits for AI Agents. Also enter the Human+Tech Week area 04.
- Never commit `.env` or a key.

## Paste this to the next agent

> Read AGENTS.md and docs/guide/partner-film.md, then build the first patch in its table that the ledger shows as ready. One patch only. Run its checks, give me the .patch file and stop. Never type a partner result, number or line of code by hand.

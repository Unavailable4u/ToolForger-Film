# Description

## 120 words

ToolForge is an MCP server that lets an AI agent build, verify and reuse its own tools, while a person decides what becomes usable. Three partners each do one job. Wellknown searches a public index of agents and MCP servers before a tool is built, so the agent looks before it builds. Sandcovery runs the tool's own tests again in a separate sandbox with the network denied. BoxLite takes over that check if the first provider could not run it. The film replays one recorded run of a scripted agent. Partner results are separate, dated runs, and the outage is simulated. A skipped gate is shown as skipped, and every step lands on a hash-chained ledger.

## 300 words

An agent that needs a capability it was not given gets stuck, or writes a tool nobody has checked. ToolForge is an MCP server that offers a third way: forge the tool, have it verified, and reuse it, while a person, never the agent, decides what becomes usable. It uses Wellknown, Sandcovery and BoxLite at three points in a tool's life.

Wellknown comes first. When the agent's own shelf has no confident match, the forge_discover tool searches the public Wellknown index for agents and MCP servers that may already do the job. Listings are third-party text, cleaned, scanned and never run, and a query that looks like a secret is never sent.

Sandcovery comes after the local gates. On a registered tool, when the operator asks, toolforge corroborate runs the tool's own tests again in a separate sandbox created with egress denied. The result is evidence for the person. It never changes the tool's status.

BoxLite is the fallback. If the first provider checked nothing, the same check runs in a BoxLite Cloud box with networking disabled. A disagreement from the first provider is final; the backup is not a retry.

The film replays one recorded run in which a scripted agent, with no language model, forges a tool, reuses it, and has two hostile tools rejected before an honest one is promoted. Partner results are separate runs, dated on screen, on the same tool code as the recording. The Sandcovery outage is simulated. Gate G5 did not run, and the film shows it as skipped. Every local step is on a hash-chained ledger, and all fourteen ledger files in the recording verify.

ToolForge does not measure any partner's hardening, and the second opinion covers the tool's own tests only: not containment, not an audit.

## How we use each partner

| Partner | When | What | Code file | Command |
| --- | --- | --- | --- | --- |
| Wellknown | Before building, when `forge_find` has no confident match | Lists public agents and MCP servers that may already do the job. Listings are third-party text, never run. A query that looks like a secret is refused and not sent | `src/toolforge/partners/wellknown.py` | MCP tool `forge_discover` |
| Sandcovery | On a registered tool, when the operator asks | The tool's own tests (gate G3 without mutation testing) run again in a separate sandbox created with egress `deny_all`; the box is refused if the reply does not confirm it | `src/toolforge/partners/sandcovery.py` | `toolforge corroborate <name>@<version>` with `TOOLFORGE_REMOTE_PROVIDER=sandcovery` |
| BoxLite | Only when the first provider checked nothing | The same check in a BoxLite Cloud box with networking disabled; the result names the provider that answered and why the first did not | `src/toolforge/partners/boxlite.py` | the same command, with `TOOLFORGE_REMOTE_BACKUP_PROVIDER=boxlite` |

The hand-over between the two checking partners is in `src/toolforge/services/corroborate.py`: the backup is asked only if the first answer is `skipped`, and an `agreed` or `disagreed` answer is final.

All three are optional and off by default.

## What the film shows of the partner runs

These are separate runs on 13 December 2026, labelled as such on screen, on `sqlite_query@1.0.0`, the tool from the recording, with the same code.

| Partner | Result in the film |
| --- | --- |
| Wellknown | Query "answer a question over a SQLite database file": status `ok`, five listings returned, three shown in the order the index gave them |
| Sandcovery | `agreed`: the tool's tests passed, the examples matched, and every test noticed when the tool returned nothing |
| BoxLite | `agreed`, with Sandcovery made unreachable on purpose. The outage is simulated and the film says so for the whole scene |

## Human+Tech Week, area 04: Human+AI Collaboration & Trust

**The human need.** People who let an agent write code that runs on their machine cannot read every tool it makes, and should not have to take the agent's word for it. They need to decide what is allowed, with evidence they can read.

**The improvement.** Consent: nothing goes live on its own. A verified tool waits for an operator, and the agent has no MCP tool to promote or approve anything. Transparency: a gate that could not run says skipped and is never counted as a pass, and a tool that asks for network access or secrets gets a plain-language approval brief with a diff of its permissions. Accountability: every local step lands on a hash-chained ledger, and a decision made on the dashboard carries the operator's name. Oversight: the second opinion from Sandcovery or BoxLite is evidence handed to the person, and it never changes a status.

**Who would adopt it, and how.** Developers and teams who connect agents to MCP servers and want agent-written tools reviewed by a named operator before use. They add ToolForge as an MCP server over stdio or HTTP with a bearer token, name the people who may decide with `toolforge operators add`, and read each tool's gates and second opinion on the operator dashboard before choosing to promote.

## Technology

MCP (Model Context Protocol) server, Python 3.12, MiniLocker sandboxes on Docker, SQLite registry, hash-chained ledger, Wellknown, Sandcovery, BoxLite Cloud, Remotion, React, TypeScript.

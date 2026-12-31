---
title: "Agent task tracker"
section: agent
summary: "Compare task trackers for coding agents (file-based plans, GitHub Issues, Beads, and Linear/Jira) so multi-session work stays organized without collisions."
---

## What it is

An agent task tracker stores pending work as structured issues that coding agents can create, claim, update, and close from the command line or MCP. Good trackers record which tasks block which, so an agent starting a fresh session can ask for the next unblocked task instead of scanning a 400-line Markdown checklist.

When a task spans several sessions or multiple agents, chat history is the wrong storage place. Context windows compact, terminals close, and the next session starts with no prior context. A structured tracker holds acceptance criteria, dependencies, and current status outside the prompt so work resumes without re-explaining the whole project.

## When you need it

- Follow-up work gets dropped when a coding session ends or compacts.
- Your `TODO.md` files grow stale, drift from the actual codebase, and contradict each other.
- You run two or more agents in parallel and need them to claim separate tasks without editing the same files.
- You want requirements recorded outside scattered chat prompts, which also makes [AI code review](/atlas/ai-code-review/) faster and more concrete.

## How task trackers for agents compare

| Option                                       | Where tasks sit                   | Dependency tracking                            | Multi-agent collision safety                  | Human visibility                    | Best fit                                                    |
| -------------------------------------------- | --------------------------------- | ---------------------------------------------- | --------------------------------------------- | ----------------------------------- | ----------------------------------------------------------- |
| **File-based plans (`TODO.md` / `PLAN.md`)** | Git repo Markdown files           | Manual prose only                              | Poor; parallel branches cause merge conflicts | Good in small repos                 | Single-agent tasks finishing in 1–2 sessions                |
| **GitHub Issues + `gh` CLI**                 | GitHub (outside git working tree) | Sub-issues or linked issue refs                | Good via assignees, labels, and PR links      | High; visible to whole team         | Solo or team repos already shipping through GitHub PRs      |
| **Beads (`bd`) / repo-local trackers**       | Repo-local structured store       | First-class dependency graph (`ready` queries) | Strong; atomic claim and explicit blockers    | Medium (CLI/TUI focused)            | Heavy multi-agent workflows and long-running refactors      |
| **Linear / Jira**                            | Hosted tracker via CLI or MCP     | Built-in blockers, cycles, and sprints         | Strong with ticket states and branch links    | High for clients, PMs, and agencies | Client engagements and teams already tracking sprints there |

## Popular choices

- **Beads (`bd`)**: Steve Yegge's dependency-aware issue tracker built for coding agents. Agents query ready tasks and update status without maintaining sprawling Markdown TODO files.
- **GitHub Issues + `gh` CLI**: Agents can call `gh issue list`, `gh issue create`, and `gh issue comment` directly, and issues stay linked to pull requests and commits.
- **Linear**: Fast issue tracking with an official MCP server, clean keyboard triage, and agent integrations.
- **Jira**: Common on client teams; pair it with a thin CLI or MCP integration so agents read ticket acceptance criteria instead of relying on copy-pasted summaries.

## Minimal multi-session handoff structure

Whether you use GitHub Issues, Beads, or a repo-local tracker, every task should record four fields before a session ends: scope, blockers, verification command, and the exact next step. Here is a compact handoff comment an agent can append with `gh issue comment`:

```markdown
## Session handoff — 2026-12-06

- **Status:** In progress (branch `feat/stripe-webhook-idempotency`)
- **Done:** Added unique index on `stripe_events.event_id` and updated `/api/webhooks/stripe` handler.
- **Verified with:** `bun test src/lib/billing/` (14 passing)
- **Blocked by:** None
- **Next step:** Add replay test for out-of-order `invoice.payment_failed` event, then open draft PR.
```

That five-line record saves the next session from reading every changed file just to figure out what is finished and what still needs tests.

## What goes wrong when coding agents skip this

- **Dropped follow-ups after compaction**: An agent finds a secondary bug while fixing a feature, reports it in chat, and never files an issue. After the session ends, nobody fixes it until a user reports it.
- **Parallel agents colliding on the same work**: Two sessions read the same vague prompt or outdated `TODO.md`, both edit the same route handler, and one overwrites the other's fix.
- **Premature "done" claims**: Without explicit acceptance criteria and a verification line on the ticket, an agent stops right after editing code without running tests, migrations, or build checks.
- **Stale checklists misleading future sessions**: An unchecked box in `TODO.md` looks unfinished even though someone shipped it last week, causing an agent to rewrite working code.

## What to tell your agent

> Track all multi-step work in [Beads / GitHub Issues]. When you spot follow-up work outside the current task, file an issue with clear acceptance criteria instead of leaving a `TODO` comment in code. At the start of each session, claim the highest-priority unblocked issue; before stopping, record what changed, the exact verification commands you ran, and the next step on that issue.

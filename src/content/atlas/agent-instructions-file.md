---
title: "Agent instructions file (AGENTS.md)"
section: agent
summary: "How AGENTS.md and CLAUDE.md work together, including Claude Code fallback setup, a minimal template, and when to move long procedures into skills."
---

## What it is

`AGENTS.md` (or `CLAUDE.md` for Claude Code) is a Markdown file at the root of your repo that coding agents load at the start of every session. It holds what a new developer needs on day one: exact commands to install, test, lint, and type-check the project, where key files sit, which shared helpers to reuse, and which mistakes to avoid. Larger repos place extra files inside subfolders so rules apply only when an agent edits that directory.

## AGENTS.md vs. CLAUDE.md compatibility and fallback

A common setup question is whether Claude Code falls back to `AGENTS.md` automatically. It does not by default: Codex, Cursor, opencode, Amp, and many newer coding agents read `AGENTS.md` automatically, while Claude Code looks for `CLAUDE.md`.

Do not copy the full text into both files, or they will drift within a week. Keep the source of truth in `AGENTS.md` and use one of two wiring patterns for `CLAUDE.md`:

- **One-line `@AGENTS.md` import (recommended)**: Create a `CLAUDE.md` file at the repo root containing only `@AGENTS.md`. Claude Code expands `@` file imports automatically, and this works across macOS, Linux, and Windows without symlink issues.
- **Symlink (`ln -s AGENTS.md CLAUDE.md`)**: Works well on macOS and Linux teams where everyone uses Unix git settings, though Windows contributors may see a plain text pointer instead of a linked file unless git symlinks are enabled.

## When you need it

- An agent repeats the same mistake across sessions, such as running `npm test` in a Bun repo or placing files in the wrong folder.
- Agents rewrite utility helpers that already exist because the repo layout is not written down.
- You start every session by re-explaining the build commands, branch rules, or local setup.

Keep the root file short and current. Put stable facts and commands in `AGENTS.md`, and move multi-step procedures into [skills](/atlas/agent-skills/) that load only when a task calls for them. Any rule an agent must never break belongs in a [lint rule or check](/atlas/architecture-checks/) rather than a paragraph of prose.

## How instruction formats compare

| Format                       | Tools that read it                                  | When it loads                                 | Best scope                                                 | Maintenance cost                              |
| ---------------------------- | --------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------- |
| **`AGENTS.md`**              | Codex, Cursor, opencode, Amp, and others            | Every session (root plus touched subfolders)  | Repo-wide commands, layout, and house rules                | Low when kept under 150 lines                 |
| **`CLAUDE.md`**              | Claude Code                                         | Every session (root plus touched subfolders)  | Same as `AGENTS.md`, or a 1-line `@AGENTS.md` pointer      | Very low when pointing to `AGENTS.md`         |
| **`.cursor/rules`**          | Cursor                                              | Always, by file glob, or on request           | File-pattern rules (for example, `*.sql` or `src/api/**`)  | Medium as rule files multiply                 |
| **Skill files (`SKILL.md`)** | Claude Code, Codex, Cursor, Antigravity, and others | On demand when a task matches the description | Long workflows: deploys, migrations, and review checklists | Low because unused skills stay out of context |

## Popular choices

- **AGENTS.md**: The shared convention read by Codex, Cursor, opencode, Amp, and many other agents.
- **CLAUDE.md**: Claude Code's instruction file. Most multi-agent teams keep one canonical `AGENTS.md` and point `CLAUDE.md` to it with `@AGENTS.md`.
- **Kiro steering files**: Separate `product.md`, `tech.md`, and `structure.md` files loaded in every session.
- **Reference: [opencode's AGENTS.md](https://github.com/anomalyco/opencode/blob/dev/AGENTS.md)**: An example of a thorough, maintained instructions file.

## Minimal AGENTS.md template

Keep the root file concrete and under 150 lines. Here is a minimal starting template:

```markdown
# Project instructions

## Commands

- Install: `bun install --frozen-lockfile`
- Dev server: `bun run dev`
- Type-check and build: `bun run build`
- Tests: `bun test`
- Lint: `bun run lint`

## Repo map

- `src/app/` — Next.js routes and server actions
- `src/lib/db/` — Drizzle schema and query helpers (reuse these; do not write raw SQL in routes)
- `src/lib/billing/` — Stripe checkout and webhook handlers

## Guardrails

- Never edit files inside `src/generated/`; regenerate with `bun run db:types`.
- Validate every API request body with Zod before touching the database.
- Run `bun run lint && bun test && bun run build` before reporting a task done.
```

Then add a matching `CLAUDE.md` right beside it:

```markdown
@AGENTS.md
```

## Why bloating the root file hurts accuracy

Every line in `AGENTS.md` loads into the prompt on every turn, whether the agent is fixing a CSS margin or writing a migration. Once a root file grows past a few hundred lines, old debugging notes bury the real commands, contradictory rules conflict with each other, and models follow individual instructions less reliably. Trim stale notes regularly, move task-specific playbooks into skills, and convert repeatable rules into automated checks.

## What goes wrong when coding agents skip this

- **Wrong package manager and test commands**: The agent runs `npm run test` in a Bun or pnpm repo, installs conflicting lockfiles, or skips type-checking because it did not run the real build script.
- **Duplicate helpers and inconsistent patterns**: Without a short repo map, each session invents a new date formatter, auth wrapper, or fetch helper instead of reusing the existing module.
- **Edits to generated or mirror folders**: Agents edit build artifacts, generated types, or install-only directories that get overwritten on the next deploy.

## What to tell your agent

> Write an `AGENTS.md` at the repo root and a one-line `CLAUDE.md` containing `@AGENTS.md`. Include the exact commands to install, run, test, lint, and type-check; a short map of key folders and shared helpers to reuse; and hard guardrails for generated files or sensitive areas. Keep `AGENTS.md` under [150] lines, and put long workflows in separate skills instead.

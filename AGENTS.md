# Hanif Carroll Portfolio

Astro 7 static portfolio for Hanif Carroll (contracting as HC Studio LLC), deployed on Cloudflare Pages from `main`. The site is English-only; retired `/es/*` routes stay 301-redirected in `public/_redirects`.

## Read before editing

- Layout, typography, colors, or shared components: read `DESIGN.md` (sentence case, no trailing periods on headings `h1`–`h4`, question marks stay, 16px text floor).
- Repo structure, scripts, and Cloudflare Pages Functions setup: read `README.md` and `package.json`. (`README.md` still describes the retired `/es/` setup; keep new pages English-only.)
- Shared UI strings, contact copy, and tool copy: edit at the source of truth in `src/i18n/en.ts`, `src/lib/site-check/copy.ts`, `functions/api/site-check.ts`, and `src/data/guide.ts`.

## Audience and copy standards

- Lead with the priority audience order site-wide: **Startups, Agencies, and Small businesses** (`/for/startups/`, `/for/agencies/`, `/for/small-businesses/`).
- Write in first person as Hanif Carroll using active voice, natural contractions, the Oxford comma, concrete plain English (skip filler adverbs like `cleanly`, `smoothly`, `seamlessly`, and figurative idioms), and fixed dates (`since 2017`, not `9+ years`).
- On interactive and conversion surfaces (`/contact/`, `/tools/site-check/`, service CTAs, `/404`, archive filters, and Atlas/Guide search), cover all three action moments: clear pre-action expectations, field-specific guidance, and constructive error, confirmation, or empty-state recovery with direct fallbacks.

## Build-enforced invariants and deployment gotchas

- Avoid the word `proof` in visible visitor-facing text or meta attributes (`bun run check:copy` fails the build).
- Keep non-404 `<title>` tags at or under 65 characters and `<meta name="description">` tags at or under 155 characters; include full `-03:00` timezone timestamps on `VideoObject` `uploadDate` (`bun run check:i18n`).
- Keep both direct email and booking link fallbacks visible on `/contact/`, including the no-JS and Turnstile failure fallback in `src/lib/contact-fallback.ts`.
- Cloudflare Pages builds do not deploy `workers/contact-mailer/`. After changing anything in that folder, run `cd workers/contact-mailer && bunx wrangler deploy`.
- Before opening a PR, run: `bun run contact:test && bun run sitecheck:test && bun run check:projects && bun run lint && bun run format:check && bun run build`.

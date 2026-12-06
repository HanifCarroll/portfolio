## Hanif Carroll – Astro Portfolio

This repo hosts the Astro-based portfolio and blog for Hanif Carroll, forward deployed engineer.
It replaces the previous Next.js build while keeping the existing project JSON data and public assets.

### Tech Stack

- [Astro 7](https://astro.build) with static output
- [Tailwind CSS 4](https://tailwindcss.com) via the official `@tailwindcss/vite` plugin
- Markdown content collections for the blog
- Project data sourced from JSON files in `src/lib/projects/`

### Project Structure

- `src/pages/` defines routes; `src/layouts/` and `src/components/` contain shared presentation.
- `src/styles/` contains shared tokens and page styles. [DESIGN.md](DESIGN.md) documents the design system.
- `src/content/blog/` contains Markdown posts; `src/content/case-studies/` contains MDX case studies.
- `src/lib/projects/` contains project JSON; `src/lib/` contains supporting logic and types.
- `public/` contains static assets; `scripts/` contains validation utilities; `dist/` is generated build output.

### Getting Started

`packageManager` specifies `bun@1.3.8`.

```bash
bun install
bun dev
```

The dev server runs through Portless at [https://portfolio.localhost](https://portfolio.localhost).
Use `bun run dev:direct` for the raw Astro server on [http://localhost:4321](http://localhost:4321).

### Commands

- `bun dev` – start the local dev server through Portless
- `bun run dev:direct` – start the raw Astro dev server
- `bun run check:projects` – validate project JSON, case-study pairing, and referenced local assets
- `bun run check:i18n` – check translation coverage and language metadata after a build
- `bun run build` – type-check and build the static site to `dist/`, then check copy and translation coverage
- `bun run preview` – preview the production build locally
- `bun run lint` / `bun run format:check` – Oxlint and Oxfmt
- `bun run tuesday:test` – Bun simulation tests
- `node --test scripts/*.test.mjs` – Node utility tests

Tests use `*.test.ts` or `*.test.mjs` beside the related code; no coverage threshold is configured. Desktop/mobile layouts, keyboard access, and reduced motion are part of UI verification. The Husky pre-commit hook runs the build. TypeScript extends Astro's strict configuration.

Secrets stay out of Git and browser-exposed `PUBLIC_*` variables.

### Analytics & Verification Env Vars

Set these in your hosting environment (and optionally local `.env`). The site uses PostHog analytics proxied through `/_m` with default-on masked session replay (`maskAllInputs: true`, passwords masked, no consent banner), plus Cloudflare Web Analytics at the zone level.

- `PUBLIC_POSTHOG_KEY` – PostHog project token used by the browser SDK and server-side conversion functions
- `CAL_WEBHOOK_SECRET` – Optional HMAC-SHA256 signing secret for `POST /api/cal-webhook` (`BOOKING_CREATED` → `cal_booking_created`)
- `PUBLIC_CLARITY_PROJECT_ID` – Optional Microsoft Clarity project ID (unset in production)
- `PUBLIC_GSC_VERIFICATION` – Google Search Console verification token for `<meta name="google-site-verification" />`

Client CTA events include `book_call_clicked`, `resume_downloaded`, `contact_page_clicked`, and `mailto_clicked` with `event_location`. Server-side conversions emit `contact_form_submitted` from `/api/contact` and `cal_booking_created` from `/api/cal-webhook`.

### Content & Data

- Notes live in `src/data/notes.ts`; edit them directly.
- Blog posts live in `src/content/blog/*.md` (frontmatter uses `title`, `description`, `pubDate`, optional `tags` and `coverImage`).
- Project case studies are defined in JSON under `src/lib/projects/` and surfaced through `src/lib/project-cards.ts`.
- Public images remain in `public/` and are referenced directly by the JSON files and templates.

### Languages

English keeps its existing URLs. Spanish uses the same path and fragment IDs under `/es/`. Astro sets `Astro.currentLocale` from the route, and both language routes render the same view. Shared labels live in `src/i18n/en.ts` and `src/i18n/es.ts`. Keep page-specific translations next to the English copy or in the `es/` folder next to the English Markdown files.

Write Spanish copy with Argentine voseo. Use literal wording, not idioms or figurative phrases. Name the person doing the work, or describe what the software does in concrete terms such as `envía`, `guarda`, or `muestra`.

For collections, the counterpart to `src/content/<collection>/<slug>.md(x)` belongs at `src/content/<collection>/es/<slug>.md(x)`. The build requires a Spanish counterpart for every English page and collection entry, with no exemptions. The routing fallback remains available for future English-only pages: Spanish navigation labels the English link and does not advertise a Spanish alternate. RSS stays English only. Astro builds `/es/404/` and copies it to `dist/es/404.html` so Cloudflare Pages can serve that body with status 404 for missing Spanish URLs.

The project archive uses `src/lib/projects.es.json` for Spanish titles and descriptions, keyed by the English metadata slug. When publishing a Spanish case study, add its rendered metadata to the same entry. `bun run check:projects` checks both the archive copy and the required fields for published detail pages.

### Project hero frames

Add a slug to `scripts/frame-device.json`. Set `device` to `phone`, `laptop`, or `laptop+phone`, and set `input` to a raw screenshot relative to `src/assets/img/projects/`. For `laptop+phone`, `input` is the desktop screenshot and `phone` is the mobile screenshot. Use real UI and leave inline case-study images alone.

The renderer draws the status bar on every phone. For a public website, set `safariDomain` to show the address and bottom toolbar, and capture the site at 390×700 CSS pixels to fit between them. For a native screenshot with its own status bar, set `phoneTopCrop` to the number of source pixels to remove from the top.

Run `node scripts/frame-device.mjs <slug>` to generate `src/assets/img/projects/framed/<slug>.png`. Point both `images.hero` and `images.feature` at that PNG, and give any other case-study images their own keys. Every frame uses the same transparent 1440×900 canvas and fits the entire screenshot without stretching it.

### Contact form

The contact and app rescue forms in English and Spanish use one Pages Function. The Spanish form posts to `/api/contact?locale=es` so the function can localize errors even if it cannot read the request body. Spanish success leads to `/es/contact/sent/` with or without JavaScript, and the email identifies the Spanish form. English shows an inline confirmation when the form script runs. The function redirects successful native form posts to the localized thanks page.

Each submission sends one plain-text email through Cloudflare Email Sending, in two pieces:

- `functions/api/contact.ts` is a Pages Function. It validates the form (rules in `src/lib/contact.ts`), drops honeypot spam, verifies the Cloudflare Turnstile token, and hands the subject, body, and reply-to address to the mailer through a service binding named `MAILER`.
- `workers/contact-mailer/` is the `portfolio-contact-mailer` Worker. It holds the `send_email` binding and sets the sender and recipient from its own `wrangler.toml` vars. It has no public URL and is reachable only through the binding.

The Pages build doesn't deploy the mailer. Deploy it with `bunx wrangler deploy` from `workers/contact-mailer/`. The Pages project needs a service binding named `MAILER` that points at `portfolio-contact-mailer`, set for both Production and Preview. Run the tests with `bun run contact:test`.

Set `PUBLIC_TURNSTILE_SITE_KEY` as a plain-text Pages variable and `TURNSTILE_SECRET` as an encrypted Pages secret in both Production and Preview. Use separate managed widgets. Allow the custom domains and the public Pages hostname for Production. Authorize the Pages hostname for Preview. Set both values before deploying the change. Each request must have a fresh token that Cloudflare verifies for the submitting hostname and the `contact` action. Visitors can use the email or booking links if their browser cannot load the check.

### Deployment

The site is deployed as a static Astro site on Cloudflare Pages. In the Cloudflare Pages project, use:

- Production branch: `main`
- Build command: `bun install --frozen-lockfile && bun run build`
- Build output directory: `dist`

The Pages project is connected to this GitHub repository. Pushes to `main` trigger a production deployment automatically; pushes to other branches and pull requests create preview deployments. No manual upload or separate CI workflow is required.

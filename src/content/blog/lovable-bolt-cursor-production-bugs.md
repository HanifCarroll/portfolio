---
title: "Lovable, Bolt, or Cursor app stuck before launch? 7 production bugs to check first"
seoTitle: "Lovable, Bolt & Cursor Production Bugs: 7 Fixes Before Launch"
description: "Seven production bugs that stall Lovable, Bolt, and Cursor apps before launch—auth leaks, Stripe webhooks, duplicate logic, migration drift, and missing checks—plus why prompting loops fail."
pubDate: "2026-12-06"
tags:
  - app rescue
  - AI coding
  - production
  - Lovable
  - Cursor
ctaVariant: appRescue
---

Tools like Lovable, Bolt, Replit, and Cursor can take an app from an idea to a clickable prototype in a weekend. Then you invite your first beta users, turn on real Stripe payments, or try to ship to production, and progress stops. You ask the AI to fix one bug, it patches the visible symptom, and two other screens break.

I've been building production web and mobile apps since 2017—including [Palabruno](/projects/palabruno/), [Genrupt](/projects/genrupt/), [Casamo](/projects/casamo/), and [BA Eventos](/projects/ba-eventos/). When I audit an AI-generated web or mobile codebase before launch, these are the seven production failure modes I check first.

## 1. Broken auth, row-level security, or exposed API keys

**What you see:** Sign-in works for your own account, so everything looks fine in a quick demo. Then someone logs in with a second test account and sees another customer's records, or a regular user can trigger an admin server route. In worse cases, a secret API key sits inside frontend JavaScript or an old git commit.

**What's actually broken:** AI builders often protect routes only in the browser UI—hiding a button or redirecting in React—while leaving the backend API or Supabase tables open. Tables are created without Row Level Security (RLS), or with a permissive policy left over from early prototyping.

**Why another prompt loops:** When you tell an AI tool "fix permissions on this page," it usually adds another `if (user)` check in the component or rewrites one policy without testing cross-account access across every table and server route. Fixing access control properly requires auditing every table, every server endpoint, and git history, then testing each rule with a second account.

## 2. Payment and Stripe webhook bugs

**What you see:** A customer pays in Stripe, gets charged, and still lands on the free plan. Or worse, a retried Stripe event grants credits twice, creates duplicate subscriptions, or fails silently when you switch from Stripe test mode to live mode.

**What's actually broken:** Checkout code generated in chat often relies on the browser redirect (`?session_id=...`) to enable paid features, accepts prices or plan IDs sent from the client, skips Stripe webhook signature verification, or skips storing processed webhook event IDs so retries do not run the same update twice.

**Why another prompt loops:** Billing bugs depend on event order and network retries, not just the happy path in your browser. Asking the AI to "make Stripe update the user's plan" patches the redirect page while leaving the real webhook handler unverified or non-idempotent.

## 3. Fixing one screen breaks another

**What you see:** You change how discounts, bookings, or account limits work on the dashboard, and the billing page or mobile view suddenly shows different numbers. Every small tweak starts causing unrelated regressions.

**What's actually broken:** Across dozens of chat prompts, the AI copies business rules into separate components and API handlers instead of putting the rule in one shared server module. One screen calculates a total one way, the checkout route calculates it another way, and the email summary uses a third copy.

**Why another prompt loops:** Each new prompt edits only the file you pointed at. Without consolidating shared logic into one tested module, the codebase grows more duplicated and fragile after every chat session.

## 4. Silent API failures, blank screens, and stuck spinners

**What you see:** A button spins forever, a page goes blank with no error message, or a form says "Saved" even though nothing wrote to the database. Users refresh the page, click submit three more times, and create duplicate records.

**What's actually broken:** Generated code often wraps `fetch` calls in empty `catch` blocks, parses every API response as JSON without checking HTTP status codes, skips request timeouts, and displays a success message before confirming the write succeeded. When a third-party API slows down or an LLM returns malformed output, the UI crashes or stays stuck loading.

**Why another prompt loops:** Telling the AI to "stop the crash" usually results in another defensive `try/catch` that catches and discards the error instead of validating responses, setting explicit timeouts, and surfacing a clear message to the user.

## 5. Data-model and migration drift between preview and production

**What you see:** Everything works in the builder preview or on your laptop, then crashes with missing-column or foreign-key errors the moment you deploy to production.

**What's actually broken:** Early prototypes often mix manual dashboard edits in Supabase or Postgres with auto-generated migration files. Columns get renamed in one environment and not the other, required fields have no database constraints, or related records get stored inside unstructured JSON fields instead of proper tables.

**Why another prompt loops:** Chat tools generate a brand-new SQL file based on an assumed schema, without comparing it against the live production database. Running those mismatched migrations can fail mid-deploy or wipe existing data.

## 6. Slow or runaway queries and third-party API calls

**What you see:** The app feels fast with 5 test rows, then takes 10 seconds to load once real data arrives. Or your OpenAI, Anthropic, or Supabase usage climbs sharply from a single user session.

**What's actually broken:** Common causes are N+1 queries inside loops, missing database indexes on filtered columns, React `useEffect` hooks that re-trigger API calls on every render, and AI endpoints with no rate limits or usage caps.

**Why another prompt loops:** Prompting "make this page faster" often adds client-side caching or hides the delay behind a skeleton loader while the underlying runaway loop or unindexed query continues consuming database CPU and API quota.

## 7. Fragile deploys, missing environment variables, and zero automated checks

**What you see:** Every deploy is unpredictable. A small text change breaks sign-up, a production environment variable goes missing, or a mobile build fails App Store or Google Play checks without a clear reason.

**What's actually broken:** Preview and production share the same database or API keys, environment variables aren't validated at startup, error monitoring isn't wired up, and there are zero automated tests covering sign-up, permissions, or payments.

**Why another prompt loops:** Without a separate staging environment and automated checks on critical flows, neither you nor the AI can verify whether a fix actually worked without clicking through the whole app by hand after every edit.

## Why prompting loops stop working before launch

Prompting works well when you're exploring an interface or sketching a new feature. It breaks down when the problem spans several layers at once—database permissions, server routes, webhook retries, and production environment config.

At that point, each extra prompt adds more code on top of an unverified foundation. What gets the app unstuck is stopping the patch loop, reading the real repository and database schema end to end, fixing the root causes directly inside your codebase, and adding automated tests around the flows that protect your revenue and customer data.

## How to get unstuck before launch

Before you invite paying customers or spend another week repeating prompts on the same bug in chat, verify four basics first:

- Test your app with a second user account to make sure private records stay isolated.
- Replay a real Stripe test webhook twice and check that the customer is not charged or credited twice.
- Confirm that production secrets sit only on the server and are absent from git history.
- Separate staging from production and put automated tests on sign-up and checkout.

If your app already has real users or a launch date ahead and you want a senior engineer to handle that pass directly in your repository, take a look at [my app rescue service](/app-rescue/). Every engagement starts with a 48-hour production audit—so you get a plain-English report ranked by risk and a fixed quote before deciding what to fix.

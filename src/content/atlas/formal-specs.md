---
title: "Formal specs and verification"
section: tests
summary: "Use formal specs and model checkers (Quint, TLA+, Alloy, and state-machine checks) to verify modeled paths and catch ordering bugs like double charges."
---

## What it is

A formal spec describes a system as states, transitions, and invariants that must always hold: "a paid order never returns to pending," "an account balance never goes negative," or "one payment webhook never credits an account twice." A model checker explores every reachable sequence of steps up to the bounds you set and prints the exact trace that breaks a rule.

Regular unit tests check only the paths a developer or agent thought to write down. A model checker searches through interleavings, retries, and out-of-order deliveries automatically. Formal specs work at two levels: a high-level model verifies a flow such as checkout, billing webhooks, or sync logic before or alongside code, while code-level contracts annotate real functions with preconditions and postconditions checked by a prover.

## When you need it

- Your app has an implicit state machine spread across API handlers, background jobs, and webhooks, and nobody can list every path it can reach. See [State machine](/atlas/state-machines/).
- Bugs come from event ordering: duplicate retries, two concurrent requests, or a webhook arriving before a browser redirect.
- Breaking one rule costs real money or trust, such as charging a customer twice, granting duplicate credits, exposing private records, or losing an order.

Formal specs work well alongside coding agents. A spec is short enough for a human to read in five minutes, and when an invariant fails, the checker outputs a concrete counterexample trace for the agent to fix. You do not need to model the whole app; modeling a single risky workflow is enough.

## How the main approaches compare

| Approach                       | Syntax and learning curve                           | How it checks paths                                              | Best fit                                                    | Setup cost     |
| ------------------------------ | --------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------- | -------------- |
| **TLA+**                       | Math-oriented notation; steeper curve               | Exhaustive state-space search via TLC                            | Concurrent and distributed protocols, queues, and consensus | Medium to high |
| **Alloy**                      | Relational logic; compact models                    | Bounded solver finds counterexamples in seconds                  | Permission models, schema invariants, and structural rules  | Medium         |
| **Quint**                      | Typed, programmer-friendly syntax on TLA+           | Built-in simulator plus model checker                            | Product workflows: checkout, billing webhooks, and sync     | Low to medium  |
| **State-machine model checks** | Plain TypeScript/Python state tables (e.g., XState) | Graph traversal or model-based test generation against real code | Enforcing allowed transitions directly inside app handlers  | Low            |

## Popular choices

- **Quint**: A specification language built on TLA+, with typed syntax, a REPL, a random simulator, and a model checker. Practical for modeling app flows alongside TypeScript or Python code.
- **TLA+**: The established specification language and model checker for concurrent and distributed systems.
- **Alloy**: A lightweight relational modeling tool that works well for checking data relationships and access-control rules.
- **LemmaScript**: Contracts for TypeScript written as comments (`requires`, `ensures`, `invariant`) and checked with Dafny, verifying actual functions underneath a high-level spec.

## Minimal workflow example

Below is a small Quint spec for a payment webhook handler. The invariant `noDoubleCharge` catches any transition path where a payment webhook charges the same order twice:

```text
module payment_webhook {
  var status: str
  var charges: int
  var seenEvents: Set[str]

  val EVENT_IDS = Set("evt_1", "evt_2")

  action init = all {
    status' = "pending",
    charges' = 0,
    seenEvents' = Set(),
  }

  action handlePaidWebhook(eventId: str): bool = all {
    not(seenEvents.contains(eventId)),
    status == "pending",
    status' = "paid",
    charges' = charges + 1,
    seenEvents' = seenEvents.union(Set(eventId)),
  }

  action ignoreDuplicate(eventId: str): bool = all {
    seenEvents.contains(eventId),
    status' = status,
    charges' = charges,
    seenEvents' = seenEvents,
  }

  action step = {
    nondet eventId = EVENT_IDS.oneOf()
    any {
      handlePaidWebhook(eventId),
      ignoreDuplicate(eventId),
    }
  }

  val noDoubleCharge = charges <= 1
}
```

With both guards in place, `noDoubleCharge` holds across every reachable path from `step`. If you remove `status == "pending"` and rely only on `seenEvents`, the checker finds a two-step counterexample where `"evt_1"` and `"evt_2"` both run `handlePaidWebhook`, pushing `charges` to `2`. Conversely, in a multi-payment credit top-up flow where `status == "pending"` does not block later payments, removing `seenEvents` lets a retried `"evt_1"` add credits twice. Once the model passes, those two guards map directly to a unique database constraint on `stripe_event_id` and a conditional `UPDATE ... WHERE status = 'pending'`.

## When formal specs pay off vs. overkill

Formal specs pay off when state transitions involve money, access control, multi-step queues, or asynchronous webhooks where retries and race conditions are guaranteed in production. Spending two hours writing a 60-line spec is cheaper than refunding duplicate charges or auditing corrupted billing rows.

They are overkill for marketing pages, simple CRUD forms, static content pipelines, or single-request endpoints with no shared state. For those parts of an app, typed schemas and standard integration tests give you enough coverage at a fraction of the effort.

## What goes wrong when coding agents skip this

- **Happy-path-only tests**: Agents write unit tests that run `createCheckout -> webhookPaid -> renderSuccess` in neat order, missing what happens when the webhook arrives twice or lands before the redirect handler finishes.
- **Missing idempotency guards**: Without modeling duplicate deliveries, an agent updates the user's credit balance with `credits = credits + 100` on every webhook POST instead of recording processed event IDs in a unique table.
- **Impossible states left open**: Handlers check `if (order)` instead of checking the current state, allowing a refunded or canceled order to transition back to `paid` when a delayed retry arrives.

## What to tell your agent

> Model [the checkout and payment webhook flow] as a [Quint] spec. List every state, action, and retry path, including duplicate and out-of-order webhooks, and write invariants for rules that must always hold, such as [an order is never charged or credited twice]. Run the simulator and model checker; when an invariant fails, show me the counterexample trace and fix the spec and the matching database guards in the code.

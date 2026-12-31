---
title: "Property-based testing"
seoDescription: "Property-based testing in TypeScript with fast-check and Python Hypothesis: check invariants across hundreds of generated inputs instead of few examples."
section: tests
summary: "Property-based testing in TypeScript with fast-check (and Hypothesis in Python): verify invariants across hundreds of generated inputs instead of a few hand-picked examples."
---

## What it is

A regular unit test checks one hand-picked example: `sort([3, 1, 2])` returns `[1, 2, 3]`. Property-based testing states an invariant that must hold for every valid input—such as "the output is sorted and contains the same items as the input." The testing library then generates hundreds of randomized inputs to try to break that rule. When an input fails, the library shrinks it automatically to the smallest counterexample that still reproduces the bug.

In TypeScript, `fast-check` runs inside Vitest or Jest with zero separate test runner. Instead of guessing edge cases like empty strings, zero-cent discounts, Unicode characters, or huge integers, you describe the input generators (`arbitraries`), and the test runner generates inputs that break the invariant.

## When you need it

- Your business logic relies on rules that must hold across every input: encoding then decoding returns the original value, invoice totals never go negative, and applying a webhook twice produces the same state as applying it once.
- Bugs keep showing up on edge cases nobody typed into a test file, such as empty arrays, trailing whitespace, emoji, leap-day dates, or floating-point rounding.
- You want a behavioral contract that survives refactors and AI-assisted rewrites.

This matters even more with coding agents. An agent writes example tests for the standard cases already in the prompt. Property tests pass generated inputs to the function—cases neither you nor the agent typed into a test file.

## How testing approaches compare

| Approach                   | How inputs are chosen                                       | Bugs it catches best                                                 | Runtime and CI fit                                     | TypeScript / Python tools         |
| -------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------- |
| **Example-based tests**    | Written by hand for specific scenarios                      | Regressions on known flows and exact UI/API payloads                 | Very fast; runs at every commit                        | Vitest, Jest, Bun test / pytest   |
| **Property-based testing** | Generated from typed schemas and shrunk on failure          | Boundary math, parser round-trips, idempotency, and invariant breaks | Fast to medium (100–500 runs per property); runs in CI | `fast-check` / Hypothesis         |
| **Fuzzing**                | High-volume mutated byte or API payloads over minutes/hours | Crashes, unhandled exceptions, injection edge cases, and DoS inputs  | Slower; best in a dedicated nightly or async CI job    | Jazzer.js, Schemathesis / Atheris |

## Popular choices

- **fast-check**: The standard property-based testing library for TypeScript and JavaScript. Generates structured inputs, replays failures with a seed, and shrinks failing cases to minimal examples. Works inside Vitest, Jest, and Bun test.
- **Hypothesis**: The established property-based testing library for Python, with built-in shrinking and failure database replay.
- **Schemathesis**: Property-based testing for full HTTP APIs generated from an OpenAPI or GraphQL schema. See [Fuzzer](/atlas/fuzzer/).
- **Separate CI workflow**: Keep quick properties (100 runs) in your normal test suite and run deeper seeds or API fuzzers in a separate CI job so pull requests stay fast.

## Minimal TypeScript example with fast-check

Here is a Vitest and `fast-check` test verifying two properties: any discount percentage keeps the discounted total between `0` and the original subtotal, and a URL query encoder and decoder round-trips arbitrary filter objects:

```ts
import { describe, expect, it } from "vitest";
import fc from "fast-check";

function applyDiscountCents(subtotalCents: number, percentOff: number): number {
  const clampedPercent = Math.min(100, Math.max(0, percentOff));
  return Math.round((subtotalCents * (100 - clampedPercent)) / 100);
}

function encodeFilters(filters: { q: string; page: number }): string {
  const params = new URLSearchParams({ q: filters.q, page: String(filters.page) });
  return params.toString();
}

function decodeFilters(query: string): { q: string; page: number } {
  const params = new URLSearchParams(query);
  return { q: params.get("q") ?? "", page: Number(params.get("page") ?? "1") };
}

describe("pricing and URL properties", () => {
  it("keeps discounted totals between 0 and the original subtotal", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10_000_000 }),
        fc.integer({ min: -50, max: 150 }),
        (subtotal, percent) => {
          const total = applyDiscountCents(subtotal, percent);
          expect(total).toBeGreaterThanOrEqual(0);
          expect(total).toBeLessThanOrEqual(subtotal);
        },
      ),
    );
  });

  it("round-trips arbitrary search strings and page numbers", () => {
    fc.assert(
      fc.property(
        fc.record({ q: fc.string(), page: fc.integer({ min: 1, max: 500 }) }),
        (filters) => {
          expect(decodeFilters(encodeFilters(filters))).toEqual(filters);
        },
      ),
    );
  });
});
```

If `encodeFilters` had concatenated `` `q=${filters.q}&page=${filters.page}` `` by hand instead of using `URLSearchParams`, this round-trip test would fail immediately and `fast-check` would shrink the failure to a minimal counterexample such as `{ q: "&", page: 1 }` or `{ q: "+", page: 1 }`, along with a seed you can save as a permanent regression test.

## Good properties for web and AI apps

- **Round-trips**: `decode(encode(x)) === x` for URL params, CSV exports, pagination cursors, and custom serializers.
- **Idempotency**: Processing the same webhook event ID, form submission key, or sync batch twice leaves the database in the exact same state.
- **Conservation and bounds**: Order totals equal the sum of line items minus discounts, inventory never drops below zero, and pagination never returns duplicates across pages.
- **Parser safety on LLM output**: Feeding arbitrary malformed strings into your response parser or fallback cleaner never throws an uncaught exception.

## What goes wrong when coding agents skip this

- **Tests that mirror the same flawed assumptions**: An agent writes `expect(calcPrice(100, 10)).toBe(90)` using the same values the implementation was written against, missing negative percentages, `0`, `NaN`, or cent-rounding drift.
- **Fragile string handling**: Agents test `"hello world"` and ship code that breaks on `&`, `%`, quotes, empty strings, or multi-byte characters in customer names.
- **Hidden regressions during refactors**: When another session rewrites a module, hand-written example tests pass on two tidy fixtures while subtle edge cases silently break in production.

## What to tell your agent

> Add TypeScript property-based tests with [fast-check] in Vitest for [the pricing, date, and serialization helpers]. List the invariants that must always hold (bounds, round-trips, and idempotency) before writing code, then write one `fc.assert(fc.property(...))` test per invariant. Whenever a property test catches a failing case, save the shrunk counterexample as a permanent example-based regression test too.

---
title: "LLM SDK"
section: ai
summary: "Compare LLM SDKs (Vercel AI SDK, OpenAI Agents SDK, Mastra, and LiteLLM): one API for streaming, tool calling, structured JSON output, and agent loops."
---

## What it is

An LLM SDK sits between your application code and model providers like OpenAI, Anthropic, and Google. Instead of writing separate HTTP clients and response parsers for each vendor, you call one interface for text generation, streaming, tool calling, structured JSON output, and multi-step agent loops.

That single layer matters most once an app leaves the prototype stage. Model pricing shifts, providers deprecate model IDs, and different tasks call for different models. With an LLM SDK, you change one config value instead of rewriting every route that calls a model.

## When you need it

- Your product calls an LLM in more than one place.
- You want to switch models, or compare two models side by side, without rewriting request and response handling.
- You need structured data validated against a schema instead of scraping JSON out of prose.
- Your app streams responses to the browser or lets a model call application functions.

Calling a provider's REST API directly works for a quick spike. It becomes fragile as soon as you add streaming, retries, timeouts, tool calls, and a second provider.

## How the main options compare

| SDK                                                                 | Language                | Streaming                            | Structured output                   | Provider switching                             | Best fit                                                         |
| ------------------------------------------------------------------- | ----------------------- | ------------------------------------ | ----------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------- |
| **[Vercel AI SDK](https://ai-sdk.dev/)**                            | TypeScript              | Built-in server streams and UI hooks | First-class with Zod or JSON Schema | Swap provider adapter and model ID             | TypeScript web apps and full-stack AI features                   |
| **[OpenAI Agents SDK](https://openai.github.io/openai-agents-js/)** | TypeScript, Python      | Built-in event streaming             | Typed outputs with Zod or Pydantic  | Built for OpenAI; adapters exist for others    | Multi-agent handoffs, guardrails, and OpenAI tracing             |
| **[Mastra](https://mastra.ai/)**                                    | TypeScript              | Built-in for agents and workflows    | Typed schemas with Zod              | Uses Vercel AI SDK model providers             | TypeScript apps that also need workflows, memory, and evals      |
| **[LiteLLM](https://docs.litellm.ai/)**                             | Python SDK + HTTP proxy | Unified streaming across vendors     | Normalized across 100+ providers    | One OpenAI-compatible gateway and model router | Python backends or teams needing a central proxy for cost limits |

## Popular choices

- **Vercel AI SDK**: Open-source TypeScript toolkit with one API across OpenAI, Anthropic, Google, DeepSeek, and open models. It covers text generation, structured output, tool calling, agents, and chat UI hooks.
- **OpenAI Agents SDK**: OpenAI's framework for agents with tools, handoffs between agents, guardrails, and tracing. Available for TypeScript and Python.
- **Mastra**: TypeScript agent framework with workflows, memory, RAG, and evals included.
- **LiteLLM**: Python SDK and proxy server that puts 100+ providers behind the OpenAI API format. Useful as a central gateway for spend limits, fallback routing, and rate limits.

## Minimal TypeScript example

Put model selection in one shared module, validate every structured response with [Zod](/atlas/schema-validation/), and pass an explicit timeout so a slow provider never stalls a server route:

```ts
import { generateObject, NoObjectGeneratedError } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

const DEFAULT_MODEL = openai(process.env.LLM_MODEL ?? "gpt-4.1-mini");

const SupportTicketSchema = z.object({
  category: z.enum(["billing", "bug", "feature", "account"]),
  urgency: z.enum(["low", "medium", "high"]),
  summary: z.string().min(10).max(200),
});

export async function classifyTicket(message: string) {
  try {
    const { object } = await generateObject({
      model: DEFAULT_MODEL,
      schema: SupportTicketSchema,
      prompt: `Classify this customer support message:\n\n${message}`,
      abortSignal: AbortSignal.timeout(15_000),
    });
    return { ok: true as const, data: object };
  } catch (error) {
    if (NoObjectGeneratedError.isInstance(error)) {
      return { ok: false as const, reason: "invalid_schema" as const };
    }
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return { ok: false as const, reason: "timeout" as const };
    }
    return { ok: false as const, reason: "provider_error" as const };
  }
}
```

With this wrapper in place, callers receive a typed result instead of raw model text. Swapping `openai(...)` for `anthropic(...)` changes one line, and timeouts or malformed responses produce explicit error states you can handle in the UI.

## What goes wrong when coding agents skip this

- **Hardcoded vendor calls across routes**: An agent imports `OpenAI` directly inside five different API handlers, each with its own prompt wrapper, headers, and error shape. Switching models later requires editing every route by hand.
- **Fragile `JSON.parse` on free text**: Without schema-enforced structured output, the agent asks the model to "reply only in JSON" and strips markdown fences with a regex. The first extra sentence or missing field crashes production.
- **Missing timeouts and retries**: Default SDK calls can hang past serverless function limits when a provider slows down, leaving users stuck on infinite loading spinners and triggering duplicate retries.
- **Scattered model IDs**: Model names end up copy-pasted across route files, background jobs, and tests. When a provider retires a model or you want a cheaper model for background tasks, half the app breaks or keeps spending on the expensive tier.

## What to tell your agent

> Use the [Vercel AI SDK] for all model calls behind a single `src/lib/ai.ts` wrapper. Read the model ID from one environment-backed config value so we can switch providers without touching route handlers. Use structured output with a [Zod](/atlas/schema-validation/) schema whenever the code needs structured data instead of prose, pass an `AbortSignal.timeout` on every call, and return explicit typed errors for timeouts, schema failures, and provider outages.

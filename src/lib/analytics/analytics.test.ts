import { describe, expect, it } from "bun:test";
import { isAnalyticsAllowed, sanitizeCaptureEvent, sanitizePageUrl, toOriginOnly } from "./client";
import { buildUpstreamHeaders, handlePosthogProxy, resolvePosthogUpstream } from "./proxy";
import { captureServerEvent, verifyCalSignature } from "./server";
import { onRequestPost as calWebhookPost } from "../../../functions/api/cal-webhook";

async function signCal(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

describe("portfolio analytics", () => {
  it("scrubs referrers to origin-only and strips non-UTM query params from page URLs", () => {
    expect(toOriginOnly("https://news.ycombinator.com/item?id=12345")).toBe(
      "https://news.ycombinator.com/",
    );
    expect(
      sanitizePageUrl("https://www.hanifcarroll.com/contact?email=a@b.com&utm_source=linkedin"),
    ).toBe("https://www.hanifcarroll.com/contact?utm_source=linkedin");
    const cleaned = sanitizeCaptureEvent({
      uuid: "1",
      event: "$pageview",
      properties: {
        $referrer: "https://chatgpt.com/c/private-thread",
        $initial_referrer: "https://www.linkedin.com/in/someone/?trk=abc",
        $current_url: "https://www.hanifcarroll.com/work?token=secret&utm_campaign=launch",
        link_url: "https://www.hanifcarroll.com/app-rescue/?email=secret#contact",
      },
    } as never);
    expect(cleaned?.properties?.$referrer).toBe("https://chatgpt.com/");
    expect(cleaned?.properties?.$initial_referrer).toBe("https://www.linkedin.com/");
    expect(cleaned?.properties?.$current_url).toBe(
      "https://www.hanifcarroll.com/work?utm_campaign=launch",
    );
    expect(cleaned?.properties?.link_url).toBe("https://www.hanifcarroll.com/app-rescue/");
  });

  it("enforces host, webdriver, DNT, GPC, and internal guards", () => {
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com" })).toBe(true);
    expect(isAnalyticsAllowed({ hostname: "hanifcarroll.com" })).toBe(true);
    expect(isAnalyticsAllowed({ hostname: "preview.pages.dev" })).toBe(false);
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", webdriver: true })).toBe(false);
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", doNotTrack: "1" })).toBe(false);
    expect(
      isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", globalPrivacyControl: true }),
    ).toBe(false);
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", internalFlag: "1" })).toBe(false);
  });

  it("proxies PostHog requests, strips sensitive headers including referer, removes set-cookie, and rejects 405", async () => {
    expect(resolvePosthogUpstream("/_m/static/array.js")).toBe(
      "https://us-assets.i.posthog.com/static/array.js",
    );
    expect(resolvePosthogUpstream("/_m/e/", "?v=1")).toBe("https://us.i.posthog.com/e/?v=1");
    expect(resolvePosthogUpstream("/api/contact")).toBeNull();

    const headers = buildUpstreamHeaders(
      new Headers({
        cookie: "session=secret",
        authorization: "Bearer abc",
        origin: "https://evil.example",
        referer: "https://www.hanifcarroll.com/contact?secret=1",
        "cf-connecting-ip": "203.0.113.10",
        "cf-ray": "9abc12345678-EZE",
        "cf-visitor": '{"scheme":"https"}',
        "cdn-loop": "cloudflare; loops=1",
      }),
      new URL("https://www.hanifcarroll.com/_m/e/"),
    );
    expect(headers.get("cookie")).toBeNull();
    expect(headers.get("authorization")).toBeNull();
    expect(headers.get("origin")).toBeNull();
    expect(headers.get("referer")).toBeNull();
    expect(headers.get("cf-ray")).toBeNull();
    expect(headers.get("cf-visitor")).toBeNull();
    expect(headers.get("cdn-loop")).toBeNull();
    expect(headers.get("x-forwarded-for")).toBe("203.0.113.10");

    const proxied = await handlePosthogProxy(
      new Request("https://www.hanifcarroll.com/_m/e/", { method: "POST", body: "{}" }),
      async () => new Response("ok", { status: 200, headers: { "set-cookie": "x=1" } }),
    );
    expect(proxied.status).toBe(200);
    expect(proxied.headers.get("set-cookie")).toBeNull();

    const rejected = await handlePosthogProxy(
      new Request("https://www.hanifcarroll.com/_m/e/", { method: "DELETE" }),
    );
    expect(rejected.status).toBe(405);
  });

  it("verifies Cal.com HMAC signatures and records only signed BOOKING_CREATED events", async () => {
    const secret = "cal-secret-key";
    const bookingBody = JSON.stringify({
      triggerEvent: "BOOKING_CREATED",
      payload: { uid: "booking-1", type: "intro-call", metadata: { utm_source: "linkedin" } },
    });
    const sig = await signCal(secret, bookingBody);
    expect(await verifyCalSignature(secret, bookingBody, sig)).toBe(true);
    expect(await verifyCalSignature(secret, bookingBody, "0000")).toBe(false);

    // Missing secret fails closed
    const noSecretRes = await calWebhookPost({
      request: new Request("https://www.hanifcarroll.com/api/cal-webhook", {
        method: "POST",
        headers: { "x-cal-signature-256": sig },
        body: bookingBody,
      }),
      env: {},
    });
    expect(noSecretRes.status).toBe(403);

    // Missing PostHog key returns 502 instead of false 200 on BOOKING_CREATED
    const unconfiguredRes = await calWebhookPost({
      request: new Request("https://www.hanifcarroll.com/api/cal-webhook", {
        method: "POST",
        headers: { "x-cal-signature-256": sig },
        body: bookingBody,
      }),
      env: { CAL_WEBHOOK_SECRET: secret },
    });
    expect(unconfiguredRes.status).toBe(502);

    // Other signed events are ignored with 200
    const cancelBody = JSON.stringify({
      triggerEvent: "BOOKING_CANCELLED",
      payload: { uid: "b2" },
    });
    const cancelSig = await signCal(secret, cancelBody);
    const ignoredRes = await calWebhookPost({
      request: new Request("https://www.hanifcarroll.com/api/cal-webhook", {
        method: "POST",
        headers: { "x-cal-signature-256": cancelSig },
        body: cancelBody,
      }),
      env: { CAL_WEBHOOK_SECRET: secret },
    });
    expect(ignoredRes.status).toBe(200);
  });

  it("sends server-side capture events with clean properties", async () => {
    const seen: Array<{ url: string; body: Record<string, unknown> }> = [];
    const ok = await captureServerEvent(
      { PUBLIC_POSTHOG_KEY: "test-project-token" },
      "contact_form_submitted",
      "contact:1",
      { form_kind: "general", empty: undefined },
      "contact:1",
      async (url, init) => {
        seen.push({ url: String(url), body: JSON.parse(String(init?.body ?? "{}")) });
        return new Response("ok", { status: 200 });
      },
    );
    expect(ok).toBe(true);
    expect(seen).toHaveLength(1);
    expect(seen[0]?.body.event).toBe("contact_form_submitted");
  });
});

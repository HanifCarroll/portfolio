import { describe, expect, it } from "bun:test";
import {
  extractReferringDomain,
  isAnalyticsAllowed,
  sanitizeCaptureEvent,
  toOriginOnly,
} from "./client";
import { buildUpstreamHeaders, resolvePosthogUpstream } from "./proxy";
import { captureServerEvent, verifyCalSignature } from "./server";

describe("portfolio analytics", () => {
  it("strips full referrer URLs to origin and extracts external referring domain", () => {
    expect(toOriginOnly("https://www.linkedin.com/feed/update/123?trk=abc")).toBe(
      "https://www.linkedin.com/",
    );
    expect(extractReferringDomain("https://www.linkedin.com/in/someone")).toBe("www.linkedin.com");
    expect(extractReferringDomain("https://www.hanifcarroll.com/projects/")).toBeUndefined();
    const scrubbed = sanitizeCaptureEvent({
      uuid: "1",
      event: "$pageview",
      properties: {
        $referrer: "https://chatgpt.com/c/secret-thread",
        $referring_domain: "chatgpt.com",
      },
    } as never);
    expect(scrubbed?.properties?.$referrer).toBe("https://chatgpt.com/");
    expect(scrubbed?.properties?.$referring_domain).toBe("chatgpt.com");
  });

  it("enforces production host, webdriver, DNT, GPC, and internal flags", () => {
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com" })).toBe(true);
    expect(isAnalyticsAllowed({ hostname: "hanifcarroll.com" })).toBe(true);
    expect(isAnalyticsAllowed({ hostname: "portfolio-cu2.pages.dev" })).toBe(false);
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", webdriver: true })).toBe(false);
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", doNotTrack: "1" })).toBe(false);
    expect(
      isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", globalPrivacyControl: true }),
    ).toBe(false);
    expect(isAnalyticsAllowed({ hostname: "www.hanifcarroll.com", internalFlag: "1" })).toBe(false);
  });

  it("proxies PostHog static/ingest endpoints and strips cookies/auth", () => {
    expect(resolvePosthogUpstream("/_m/static/array.js", "")).toBe(
      "https://us-assets.i.posthog.com/static/array.js",
    );
    expect(resolvePosthogUpstream("/_m/e/", "?v=1")).toBe("https://us.i.posthog.com/e/?v=1");
    expect(resolvePosthogUpstream("/api/contact", "")).toBeNull();

    const h = buildUpstreamHeaders(
      new Headers({
        cookie: "a=b",
        authorization: "Bearer x",
        "cf-connecting-ip": "198.51.100.2",
      }),
      new URL("https://www.hanifcarroll.com/_m/e/"),
    );
    expect(h.get("cookie")).toBeNull();
    expect(h.get("authorization")).toBeNull();
    expect(h.get("x-forwarded-for")).toBe("198.51.100.2");
  });

  it("verifies Cal.com HMAC-SHA256 webhook signatures and fails closed", async () => {
    const secret = "test-cal-secret";
    const body = JSON.stringify({ triggerEvent: "BOOKING_CREATED" });
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const sig = Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(body))))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    expect(await verifyCalSignature(secret, body, sig)).toBe(true);
    expect(await verifyCalSignature(secret, body, "deadbeef")).toBe(false);
    expect(await verifyCalSignature(undefined, body, sig)).toBe(false);
  });

  it("sends server-side PostHog events with $process_person_profile false", async () => {
    let capturedBody = "";
    const ok = await captureServerEvent(
      { PUBLIC_POSTHOG_KEY: "phc_test" },
      "contact_form_submitted",
      "contact:1",
      { locale: "en", referring_domain: "linkedin.com" },
      "insert-1",
      (async (_url, init) => {
        capturedBody = String(init?.body ?? "");
        return new Response("{}", { status: 200 });
      }) as typeof fetch,
    );
    expect(ok).toBe(true);
    const payload = JSON.parse(capturedBody);
    expect(payload.event).toBe("contact_form_submitted");
    expect(payload.properties.$process_person_profile).toBe(false);
    expect(payload.properties.$insert_id).toBe("insert-1");
    expect(payload.properties.referring_domain).toBe("linkedin.com");
  });
});

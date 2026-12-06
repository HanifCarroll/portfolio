import type { SiteCheckInput } from "./analyzer.ts";
import { normalizeAndValidateUrl } from "./url-guard.ts";

export type FetchSiteErrorCode =
  | "unreachable"
  | "timeout"
  | "http_error"
  | "not_html"
  | "blocked_redirect";

export type FetchSiteResult =
  | { ok: true; data: SiteCheckInput }
  | { ok: false; code: FetchSiteErrorCode; status?: number };

const MAX_REDIRECTS = 4;
const MAX_HTML_BYTES = 512 * 1024;
const MAX_ROBOTS_BYTES = 64 * 1024;
const PAGE_TIMEOUT_MS = 8000;
const ROBOTS_TIMEOUT_MS = 3500;
const USER_AGENT = "HanifCarrollSiteCheck/1.0 (+https://www.hanifcarroll.com/tools/site-check/)";

async function readTextBounded(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) {
    const full = await response.text();
    return full.slice(0, maxBytes);
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      const remaining = maxBytes - total;
      if (remaining <= 0) break;
      if (value.byteLength > remaining) {
        chunks.push(value.subarray(0, remaining));
        total += remaining;
        break;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(combined);
}

export async function fetchSiteForCheck(
  initialUrl: URL,
  fetcher: typeof fetch = fetch,
): Promise<FetchSiteResult> {
  let currentUrl = initialUrl;
  let response: Response | null = null;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    try {
      response = await fetcher(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
        },
        signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      });
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      if (name === "TimeoutError" || name === "AbortError") {
        return { ok: false, code: "timeout" };
      }
      return { ok: false, code: "unreachable" };
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === MAX_REDIRECTS) {
        return { ok: false, code: "unreachable" };
      }
      let nextRaw: string;
      try {
        nextRaw = new URL(location, currentUrl).toString();
      } catch {
        return { ok: false, code: "blocked_redirect" };
      }
      const validated = normalizeAndValidateUrl(nextRaw);
      if (!validated.ok) return { ok: false, code: "blocked_redirect" };
      currentUrl = validated.url;
      continue;
    }

    break;
  }

  if (!response) return { ok: false, code: "unreachable" };
  if (response.status >= 400) {
    return { ok: false, code: "http_error", status: response.status };
  }

  const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
  if (
    contentType &&
    !contentType.includes("text/html") &&
    !contentType.includes("application/xhtml")
  ) {
    return { ok: false, code: "not_html" };
  }

  const xRobotsTag = response.headers.get("x-robots-tag");
  const html = await readTextBounded(response, MAX_HTML_BYTES);

  // Fetch robots.txt from the final origin, failing open if unavailable.
  let robotsTxt: string | null = null;
  try {
    const robotsUrl = new URL("/robots.txt", currentUrl.origin);
    const robotsRes = await fetcher(robotsUrl.toString(), {
      method: "GET",
      redirect: "manual",
      headers: { "User-Agent": USER_AGENT, Accept: "text/plain,*/*;q=0.1" },
      signal: AbortSignal.timeout(ROBOTS_TIMEOUT_MS),
    });
    if (robotsRes.ok) {
      robotsTxt = await readTextBounded(robotsRes, MAX_ROBOTS_BYTES);
    }
  } catch {
    robotsTxt = null;
  }

  return {
    ok: true,
    data: {
      requestedUrl: initialUrl.toString(),
      finalUrl: currentUrl.toString(),
      statusCode: response.status,
      html,
      robotsTxt,
      xRobotsTag,
    },
  };
}

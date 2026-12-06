import { describe, expect, test } from "bun:test";
import { analyzeRobotsTxt } from "./robots.ts";
import { analyzeSite } from "./analyzer.ts";
import { formatSiteCheckReport } from "./copy.ts";
import { fetchSiteForCheck } from "./fetch-site.ts";
import { normalizeAndValidateUrl } from "./url-guard.ts";

describe("normalizeAndValidateUrl", () => {
  test("prepends https when scheme is omitted", () => {
    const res = normalizeAndValidateUrl("example.com/services");
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.url.toString()).toBe("https://example.com/services");
  });

  test("rejects private IPs, localhost, internal hosts, and non-http schemes", () => {
    for (const bad of [
      "",
      "   ",
      "localhost",
      "http://localhost:3000",
      "http://127.0.0.1/",
      "http://169.254.169.254/latest/meta-data/",
      "http://10.0.0.5/",
      "http://192.168.1.1/",
      "http://[::1]/",
      "http://printer.local/",
      "http://service.internal/",
      "https://user:pass@example.com/",
      "https://example.com:8080/",
      "file:///etc/passwd",
      "javascript:alert(1)",
    ]) {
      expect(normalizeAndValidateUrl(bad).ok).toBe(false);
    }
  });
});

describe("analyzeRobotsTxt", () => {
  test("detects Googlebot and AI crawler blocks with longest-match precedence", () => {
    const robots = `
User-agent: OAI-SearchBot
Disallow: /

User-agent: Googlebot
Disallow: /private/
Allow: /private/public-guide
`;
    const home = analyzeRobotsTxt(robots, "/");
    expect(home.googleBlocked).toBe(false);
    expect(home.chatgptSearchBlocked).toBe(true);
    expect(home.aiCrawlersBlocked).toContain("OAI-SearchBot");

    const allowedSub = analyzeRobotsTxt(robots, "/private/public-guide");
    expect(allowedSub.googleBlocked).toBe(false);

    const blockedSub = analyzeRobotsTxt(robots, "/private/secret");
    expect(blockedSub.googleBlocked).toBe(true);
  });
});

describe("analyzeSite & formatSiteCheckReport", () => {
  const strongHtml = `<!doctype html>
<html lang="en">
<head>
  <title>Plumbing Repair in Austin, TX | Cedar Creek Plumbing</title>
  <meta name="description" content="Licensed residential plumbing repair, water heater installation, and emergency leak fixes across Austin, Texas. Fixed upfront quotes." />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="canonical" href="https://cedarcreekplumbing.example/" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","name":"Cedar Creek Plumbing"}</script>
</head>
<body>
  <main>
    <h1>Same-day residential plumbing repair across Austin</h1>
    <p>${"We fix leaks, clogged drains, and water heaters for Austin homeowners with fixed upfront pricing before any work begins. ".repeat(14)}</p>
    <h2>Services we handle every day</h2>
    <p>Water heater replacement, slab leak detection, kitchen and bathroom fixture installation, and main line clearing.</p>
    <h2>Common questions before you book</h2>
    <p>We answer pricing, arrival windows, and warranty questions clearly so you know what to expect before calling.</p>
    <a href="tel:+15125550199">Call us</a>
    <a href="https://cal.com/cedarcreek">Book an appointment</a>
  </main>
</body>
</html>`;

  test("scores a well-structured small-business page 7/7 in EN and ES", () => {
    const analysis = analyzeSite({
      requestedUrl: "https://cedarcreekplumbing.example/",
      finalUrl: "https://cedarcreekplumbing.example/",
      statusCode: 200,
      html: strongHtml,
      robotsTxt: "User-agent: *\nAllow: /\n",
      xRobotsTag: null,
    });
    expect(analysis.passCount).toBe(7);
    expect(analysis.failCount).toBe(0);

    const enReport = formatSiteCheckReport(analysis, "en");
    const esReport = formatSiteCheckReport(analysis, "es");
    expect(enReport.topFixes).toHaveLength(0);
    expect(esReport.summaryHeadline).toContain("7 de 7");
  });

  test("flags noindex, generic title, thin image-only page, and missing contact path", () => {
    const weakHtml = `<!doctype html><html><head><title>Home</title><meta name="robots" content="noindex" /></head><body><h1>Welcome</h1><img src="/flyer.png" /><img src="/menu.png" /><img src="/hours.png" /></body></html>`;
    const analysis = analyzeSite({
      requestedUrl: "http://weakbiz.example/",
      finalUrl: "http://weakbiz.example/",
      statusCode: 200,
      html: weakHtml,
      robotsTxt: null,
      xRobotsTag: null,
    });
    expect(analysis.failCount).toBeGreaterThanOrEqual(5);
    const report = formatSiteCheckReport(analysis, "en");
    expect(report.topFixes).toHaveLength(3);
    expect(report.topFixes[0].id).toBe("crawler_access");
    // Ensure visitor-facing copy never uses prohibited words
    const serialized = JSON.stringify(report);
    expect(serialized).not.toMatch(/\bproof\b/i);
    expect(serialized).not.toMatch(/\bcleanly\b/i);
  });
});

describe("fetchSiteForCheck", () => {
  test("blocks redirects into private/internal hosts", async () => {
    const mockFetch = (async () =>
      new Response(null, {
        status: 302,
        headers: { location: "http://169.254.169.254/latest/meta-data/" },
      })) as unknown as typeof fetch;

    const result = await fetchSiteForCheck(new URL("https://example.com/"), mockFetch);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("blocked_redirect");
  });
});

import { analyzeRobotsTxt, type RobotsAnalysis } from "./robots.ts";

export type CheckId =
  | "crawler_access"
  | "title_and_snippet"
  | "five_second_headline"
  | "readable_text"
  | "structured_info"
  | "mobile_and_https"
  | "contact_path";

export type CheckStatus = "pass" | "warn" | "fail";

export interface SiteCheckInput {
  requestedUrl: string;
  finalUrl: string;
  statusCode: number;
  html: string;
  robotsTxt: string | null;
  xRobotsTag: string | null;
}

export interface SiteCheckItemAnalysis {
  id: CheckId;
  status: CheckStatus;
  priority: number;
  metrics: Record<string, string | number | boolean | string[]>;
}

export interface SiteAnalysis {
  requestedUrl: string;
  finalUrl: string;
  host: string;
  https: boolean;
  preview: {
    title: string;
    description: string;
    h1: string;
    snippet: string;
  };
  robots: RobotsAnalysis;
  checks: SiteCheckItemAnalysis[];
  passCount: number;
  warnCount: number;
  failCount: number;
  totalChecks: number;
}

const GENERIC_TITLES = new Set([
  "home",
  "homepage",
  "welcome",
  "untitled",
  "index",
  "inicio",
  "bienvenido",
  "bienvenidos",
  "my site",
  "website",
  "document",
]);

const GENERIC_H1S = new Set([
  "home",
  "welcome",
  "welcome to our website",
  "welcome to my website",
  "inicio",
  "bienvenido",
  "bienvenidos",
  "hello",
  "about",
]);

const BOOKING_HOSTS = [
  "cal.com",
  "calendly.com",
  "acuityscheduling.com",
  "square.site",
  "squareup.com",
  "booksy.com",
  "setmore.com",
  "tidycal.com",
  "simplybook.me",
  "vagaro.com",
  "fresha.com",
  "mindbodyonline.com",
  "tidycal.com",
];

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : " ";
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : " ";
    });
}

function cleanText(raw: string): string {
  return decodeHtmlEntities(raw.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z0-9:_-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  // Skip the opening tag name
  const firstSpace = tag.search(/\s/);
  if (firstSpace === -1) return attrs;
  const body = tag.slice(firstSpace);
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(body)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[key] = decodeHtmlEntities(val.trim());
  }
  return attrs;
}

function stripHtmlComments(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, "");
}

function extractTitle(html: string): string {
  const match = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return match ? cleanText(match[1]) : "";
}

function extractMetaMap(html: string): Map<string, string[]> {
  const map = new Map<string, string[]>();
  const regex = /<meta\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const attrs = parseAttributes(match[0]);
    const name = (attrs.name || attrs.property || "").toLowerCase();
    const content = attrs.content ?? "";
    if (!name || !content) continue;
    const list = map.get(name) ?? [];
    list.push(content);
    map.set(name, list);
  }
  return map;
}

function extractCanonical(html: string): string {
  const regex = /<link\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const attrs = parseAttributes(match[0]);
    const rel = (attrs.rel ?? "").toLowerCase().split(/\s+/);
    if (rel.includes("canonical") && attrs.href) return attrs.href;
  }
  return "";
}

function extractHeadings(html: string, level: 1 | 2): string[] {
  const results: string[] = [];
  const regex = new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)<\\/h${level}>`, "gi");
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const text = cleanText(match[1]);
    if (text) results.push(text);
  }
  return results;
}

function extractJsonLdTypes(html: string): string[] {
  const types = new Set<string>();
  const regex =
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const collect = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) collect(item);
      return;
    }
    const obj = node as Record<string, unknown>;
    const rawType = obj["@type"];
    if (typeof rawType === "string" && rawType.trim()) types.add(rawType.trim());
    else if (Array.isArray(rawType)) {
      for (const t of rawType) {
        if (typeof t === "string" && t.trim()) types.add(t.trim());
      }
    }
    if (obj["@graph"]) collect(obj["@graph"]);
  };

  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim()) as unknown;
      collect(parsed);
    } catch {
      // Ignore invalid JSON-LD blocks
    }
  }
  return [...types];
}

function stripNonContentTags(region: string): string {
  return region
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, " ")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, " ");
}

function extractVisibleText(html: string): { wordCount: number; snippet: string } {
  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(html);
  const bodyRegion = bodyMatch ? bodyMatch[1] : html;
  const bodyText = cleanText(stripNonContentTags(bodyRegion));
  const words = bodyText ? bodyText.split(/\s+/).filter(Boolean) : [];

  const mainMatch = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(bodyRegion);
  const mainText = mainMatch ? cleanText(stripNonContentTags(mainMatch[1])) : "";
  const snippetSource =
    mainText ||
    cleanText(
      stripNonContentTags(
        bodyRegion.replace(
          /<a\b[^>]*class\s*=\s*["'][^"']*skip[^"']*["'][^>]*>[\s\S]*?<\/a>/gi,
          " ",
        ),
      ),
    );
  const snippet =
    snippetSource.length > 220 ? `${snippetSource.slice(0, 217).trimEnd()}…` : snippetSource;
  return { wordCount: words.length, snippet };
}

function extractImages(html: string): { total: number; missingAlt: number } {
  const regex = /<img\b[^>]*>/gi;
  let total = 0;
  let missingAlt = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const attrs = parseAttributes(match[0]);
    if (attrs["aria-hidden"] === "true" || attrs.role === "presentation") continue;
    total++;
    if (!attrs.alt || !attrs.alt.trim()) missingAlt++;
  }
  return { total, missingAlt };
}

function extractContactSignals(html: string): string[] {
  const signals = new Set<string>();
  const linkRegex = /<a\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null) {
    const attrs = parseAttributes(match[0]);
    const href = (attrs.href ?? "").toLowerCase();
    if (!href) continue;
    if (href.startsWith("mailto:")) signals.add("email");
    if (href.startsWith("tel:")) signals.add("phone");
    if (href.includes("wa.me/") || href.includes("api.whatsapp.com")) signals.add("whatsapp");
    if (BOOKING_HOSTS.some((host) => href.includes(host))) signals.add("booking");
    if (
      /\/(contact|contacto|book|booking|schedule|quote|presupuesto|consulta|reserva|hire)\b/i.test(
        href,
      ) ||
      /^#(contact|contacto|book|quote)\b/i.test(href)
    ) {
      signals.add("contact_link");
    }
  }
  if (/<form\b/i.test(html)) signals.add("form");
  return [...signals];
}

function hasNoindex(metaMap: Map<string, string[]>, xRobotsTag: string | null): boolean {
  const directives = [
    ...(metaMap.get("robots") ?? []),
    ...(metaMap.get("googlebot") ?? []),
    ...(xRobotsTag ? [xRobotsTag] : []),
  ]
    .join(",")
    .toLowerCase();
  return /\bnoindex\b/.test(directives);
}

export function analyzeSite(input: SiteCheckInput): SiteAnalysis {
  const finalParsed = new URL(input.finalUrl);
  const https = finalParsed.protocol === "https:";
  const html = stripHtmlComments(input.html);

  const title = extractTitle(html);
  const metaMap = extractMetaMap(html);
  const description = (metaMap.get("description") ?? [])[0] ?? "";
  const viewport = (metaMap.get("viewport") ?? [])[0] ?? "";
  const canonical = extractCanonical(html);
  const h1s = extractHeadings(html, 1);
  const h2s = extractHeadings(html, 2);
  const h1 = h1s[0] ?? "";
  const jsonLdTypes = extractJsonLdTypes(html);
  const { wordCount, snippet } = extractVisibleText(html);
  const images = extractImages(html);
  const contactSignals = extractContactSignals(html);
  const robots = analyzeRobotsTxt(input.robotsTxt, finalParsed.pathname);
  const noindex = hasNoindex(metaMap, input.xRobotsTag);

  const checks: SiteCheckItemAnalysis[] = [];

  // 1. Crawler access (Google + ChatGPT)
  if (noindex || robots.googleBlocked) {
    checks.push({
      id: "crawler_access",
      status: "fail",
      priority: 100,
      metrics: {
        noindex,
        googleBlocked: robots.googleBlocked,
        chatgptSearchBlocked: robots.chatgptSearchBlocked,
        aiCrawlersBlocked: robots.aiCrawlersBlocked,
      },
    });
  } else if (robots.chatgptSearchBlocked || robots.aiCrawlersBlocked.length > 0) {
    checks.push({
      id: "crawler_access",
      status: "warn",
      priority: 85,
      metrics: {
        noindex: false,
        googleBlocked: false,
        chatgptSearchBlocked: robots.chatgptSearchBlocked,
        aiCrawlersBlocked: robots.aiCrawlersBlocked,
      },
    });
  } else {
    checks.push({
      id: "crawler_access",
      status: "pass",
      priority: 0,
      metrics: {
        noindex: false,
        googleBlocked: false,
        chatgptSearchBlocked: false,
        aiCrawlersBlocked: [],
      },
    });
  }

  // 2. Page title & search description
  const titleGeneric = !title || GENERIC_TITLES.has(title.toLowerCase()) || title.length < 12;
  const descriptionMissing = !description || description.length < 40;
  const titleTooLong = title.length > 68;
  const descriptionTooLong = description.length > 165;
  if (!title || titleGeneric) {
    checks.push({
      id: "title_and_snippet",
      status: "fail",
      priority: 90,
      metrics: {
        hasTitle: Boolean(title),
        titleLength: title.length,
        titleGeneric,
        hasDescription: Boolean(description),
        descriptionLength: description.length,
        titleTooLong,
        descriptionTooLong,
      },
    });
  } else if (descriptionMissing || titleTooLong || descriptionTooLong) {
    checks.push({
      id: "title_and_snippet",
      status: "warn",
      priority: 65,
      metrics: {
        hasTitle: true,
        titleLength: title.length,
        titleGeneric: false,
        hasDescription: Boolean(description),
        descriptionLength: description.length,
        titleTooLong,
        descriptionTooLong,
      },
    });
  } else {
    checks.push({
      id: "title_and_snippet",
      status: "pass",
      priority: 0,
      metrics: {
        hasTitle: true,
        titleLength: title.length,
        titleGeneric: false,
        hasDescription: true,
        descriptionLength: description.length,
        titleTooLong: false,
        descriptionTooLong: false,
      },
    });
  }

  // 3. 5-second main headline (H1)
  const h1WordCount = h1 ? h1.split(/\s+/).filter(Boolean).length : 0;
  const h1Generic = !h1 || GENERIC_H1S.has(h1.toLowerCase()) || h1WordCount < 3;
  if (!h1) {
    checks.push({
      id: "five_second_headline",
      status: "fail",
      priority: 80,
      metrics: { h1Count: h1s.length, h1WordCount: 0, h1Generic: true },
    });
  } else if (h1Generic || h1s.length > 2) {
    checks.push({
      id: "five_second_headline",
      status: "warn",
      priority: 60,
      metrics: { h1Count: h1s.length, h1WordCount, h1Generic },
    });
  } else {
    checks.push({
      id: "five_second_headline",
      status: "pass",
      priority: 0,
      metrics: { h1Count: h1s.length, h1WordCount, h1Generic: false },
    });
  }

  // 4. Readable text vs. trapped in images / thin page
  const manyMissingAlts = images.total >= 3 && images.missingAlt / images.total >= 0.5;
  if (wordCount < 100) {
    checks.push({
      id: "readable_text",
      status: "fail",
      priority: 88,
      metrics: { wordCount, imageCount: images.total, missingAltCount: images.missingAlt },
    });
  } else if (wordCount < 220 || manyMissingAlts) {
    checks.push({
      id: "readable_text",
      status: "warn",
      priority: 55,
      metrics: { wordCount, imageCount: images.total, missingAltCount: images.missingAlt },
    });
  } else {
    checks.push({
      id: "readable_text",
      status: "pass",
      priority: 0,
      metrics: { wordCount, imageCount: images.total, missingAltCount: images.missingAlt },
    });
  }

  // 5. Business info & page structure (H2 sections + JSON-LD)
  const hasSchema = jsonLdTypes.length > 0;
  const hasSections = h2s.length >= 2;
  if (!hasSchema && !hasSections) {
    checks.push({
      id: "structured_info",
      status: "fail",
      priority: 70,
      metrics: { h2Count: h2s.length, schemaTypes: jsonLdTypes },
    });
  } else if (!hasSchema || !hasSections) {
    checks.push({
      id: "structured_info",
      status: "warn",
      priority: 50,
      metrics: { h2Count: h2s.length, schemaTypes: jsonLdTypes },
    });
  } else {
    checks.push({
      id: "structured_info",
      status: "pass",
      priority: 0,
      metrics: { h2Count: h2s.length, schemaTypes: jsonLdTypes },
    });
  }

  // 6. Mobile readiness & HTTPS
  const hasViewport = /width\s*=\s*device-width/i.test(viewport);
  const hasCanonical = Boolean(canonical);
  if (!https || !hasViewport) {
    checks.push({
      id: "mobile_and_https",
      status: "fail",
      priority: 78,
      metrics: { https, hasViewport, hasCanonical },
    });
  } else if (!hasCanonical) {
    checks.push({
      id: "mobile_and_https",
      status: "warn",
      priority: 35,
      metrics: { https, hasViewport, hasCanonical },
    });
  } else {
    checks.push({
      id: "mobile_and_https",
      status: "pass",
      priority: 0,
      metrics: { https, hasViewport, hasCanonical },
    });
  }

  // 7. Obvious contact or booking path
  if (contactSignals.length === 0) {
    checks.push({
      id: "contact_path",
      status: "fail",
      priority: 75,
      metrics: { contactSignals },
    });
  } else if (contactSignals.length === 1 && contactSignals[0] === "contact_link") {
    checks.push({
      id: "contact_path",
      status: "warn",
      priority: 40,
      metrics: { contactSignals },
    });
  } else {
    checks.push({
      id: "contact_path",
      status: "pass",
      priority: 0,
      metrics: { contactSignals },
    });
  }

  const passCount = checks.filter((c) => c.status === "pass").length;
  const warnCount = checks.filter((c) => c.status === "warn").length;
  const failCount = checks.filter((c) => c.status === "fail").length;

  return {
    requestedUrl: input.requestedUrl,
    finalUrl: input.finalUrl,
    host: finalParsed.hostname,
    https,
    preview: { title, description, h1, snippet },
    robots,
    checks,
    passCount,
    warnCount,
    failCount,
    totalChecks: checks.length,
  };
}

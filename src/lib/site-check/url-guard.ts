export type UrlValidationReason =
  | "empty"
  | "too_long"
  | "invalid"
  | "unsupported_scheme"
  | "blocked_host";

export type UrlValidationResult =
  | { ok: true; url: URL }
  | { ok: false; reason: UrlValidationReason };

const MAX_URL_LENGTH = 2048;

const IPV4_PATTERN = /^(\d{1,3}\.){3}\d{1,3}$/;
const NUMERIC_HOST_PATTERN = /^(0x[0-9a-f]+|\d+)$/i;
const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".arpa", ".lan", ".home", ".corp"];

function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.+$/, "");
  if (!host || host === "localhost") return true;
  if (host.startsWith("[") || host.includes(":")) return true;
  if (IPV4_PATTERN.test(host) || NUMERIC_HOST_PATTERN.test(host)) return true;
  if (!host.includes(".")) return true;
  if (BLOCKED_SUFFIXES.some((suffix) => host.endsWith(suffix))) return true;
  // Reject dotted integer-octal/hex IPv4 tricks like 0177.0.0.1
  const labels = host.split(".");
  if (labels.every((label) => /^(0x[0-9a-f]+|\d+)$/i.test(label))) return true;
  const tld = labels.at(-1) ?? "";
  if (tld.length < 2 || /^\d+$/.test(tld)) return true;
  return false;
}

export function normalizeAndValidateUrl(rawInput: unknown): UrlValidationResult {
  if (typeof rawInput !== "string") return { ok: false, reason: "empty" };
  const trimmed = rawInput.trim();
  if (!trimmed) return { ok: false, reason: "empty" };
  if (trimmed.length > MAX_URL_LENGTH) return { ok: false, reason: "too_long" };

  // Detect explicit non-http(s) scheme before auto-prepending https://
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed);
  if (
    schemeMatch &&
    schemeMatch[1].toLowerCase() !== "http" &&
    schemeMatch[1].toLowerCase() !== "https"
  ) {
    return { ok: false, reason: "unsupported_scheme" };
  }

  const candidate = schemeMatch ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: "unsupported_scheme" };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, reason: "blocked_host" };
  }
  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    return { ok: false, reason: "blocked_host" };
  }
  if (isBlockedHost(parsed.hostname)) {
    return { ok: false, reason: "blocked_host" };
  }

  // Strip fragment since servers never receive it.
  parsed.hash = "";
  return { ok: true, url: parsed };
}

import posthog, { type CaptureResult } from "posthog-js";

export const ANALYTICS_HOSTS = new Set(["hanifcarroll.com", "www.hanifcarroll.com"]);
export const INTERNAL_BROWSER_KEY = "portfolio.analytics.internal";
const FIRST_TOUCH_KEY = "portfolio.analytics.first_touch";
const REFERRER_KEYS = [
  "$referrer",
  "$initial_referrer",
  "$session_referrer",
  "$session_entry_referrer",
] as const;

export interface FirstTouchAttribution {
  landing_path?: string;
  referring_domain?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export function toOriginOnly(value: unknown): unknown {
  if (typeof value !== "string" || !value || value === "$direct") return value;
  try {
    return `${new URL(value).origin}/`;
  } catch {
    return value;
  }
}

export function extractReferringDomain(
  referrer: string,
  ownHosts = ANALYTICS_HOSTS,
): string | undefined {
  if (!referrer) return undefined;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (!host || ownHosts.has(host)) return undefined;
    return host;
  } catch {
    return undefined;
  }
}

const ALLOWED_QUERY_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;
const URL_KEYS = ["$current_url", "$session_entry_url", "url", "link_url"] as const;

export function sanitizePageUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return `${parsed.protocol}//` === "mailto://" ? "mailto:" : parsed.protocol;
    }
    const clean = new URL(parsed.pathname, parsed.origin);
    for (const key of ALLOWED_QUERY_PARAMS) {
      const param = parsed.searchParams.get(key);
      if (param) clean.searchParams.set(key, param);
    }
    return clean.href;
  } catch {
    return value;
  }
}

export function sanitizeReferrers(
  record?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  if (!record) return record;
  const next = { ...record };
  for (const key of REFERRER_KEYS) {
    if (key in next) {
      next[key] = toOriginOnly(next[key]);
    }
  }
  for (const key of URL_KEYS) {
    if (typeof next[key] === "string") {
      next[key] = sanitizePageUrl(next[key] as string);
    }
  }
  return next;
}

export function sanitizeCaptureEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event) return null;
  return {
    ...event,
    properties: sanitizeReferrers(event.properties) ?? {},
    ...(event.$set ? { $set: sanitizeReferrers(event.$set) } : {}),
    ...(event.$set_once ? { $set_once: sanitizeReferrers(event.$set_once) } : {}),
  };
}

export interface BrowserPrivacyEnv {
  hostname: string;
  webdriver?: boolean;
  doNotTrack?: string | null;
  globalPrivacyControl?: boolean;
  internalFlag?: string | null;
}

export function isAnalyticsAllowed(env: BrowserPrivacyEnv): boolean {
  if (!ANALYTICS_HOSTS.has(env.hostname)) return false;
  if (env.webdriver) return false;
  if (env.doNotTrack === "1") return false;
  if (env.globalPrivacyControl) return false;
  if (env.internalFlag === "1") return false;
  return true;
}

function readBrowserEnv(): BrowserPrivacyEnv {
  let internalFlag: string | null = null;
  try {
    internalFlag = window.localStorage.getItem(INTERNAL_BROWSER_KEY);
  } catch {
    internalFlag = null;
  }
  return {
    hostname: window.location.hostname,
    webdriver: navigator.webdriver,
    doNotTrack: navigator.doNotTrack,
    globalPrivacyControl: (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl,
    internalFlag,
  };
}

export function readFirstTouch(): FirstTouchAttribution {
  if (typeof window === "undefined") return {};
  if (!isAnalyticsAllowed(readBrowserEnv())) return {};
  try {
    const raw = window.sessionStorage.getItem(FIRST_TOUCH_KEY);
    if (raw) return JSON.parse(raw) as FirstTouchAttribution;
  } catch {
    // Ignore storage errors.
  }
  const params = new URLSearchParams(window.location.search);
  const attribution: FirstTouchAttribution = {
    landing_path: window.location.pathname,
    referring_domain: extractReferringDomain(document.referrer),
    utm_source: params.get("utm_source") || undefined,
    utm_medium: params.get("utm_medium") || undefined,
    utm_campaign: params.get("utm_campaign") || undefined,
  };
  try {
    window.sessionStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(attribution));
  } catch {
    // Ignore storage errors.
  }
  return attribution;
}

let initialized = false;

export function initPortfolioAnalytics(token?: string): void {
  if (typeof window === "undefined") return;
  const envAllowed = isAnalyticsAllowed(readBrowserEnv());
  if (envAllowed) readFirstTouch();

  const allowed = Boolean(token) && envAllowed;
  if (allowed && !initialized) {
    initialized = true;
    posthog.init(token!, {
      get_current_url: () => sanitizePageUrl(window.location.href),
      api_host: "/_m",
      ui_host: "https://us.posthog.com",
      person_profiles: "identified_only",
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: false,
      session_recording: {
        maskAllInputs: true,
        maskInputOptions: { password: true },
      },
      disable_surveys: true,
      disable_capture_url_hashes: true,
      advanced_disable_feature_flags: true,
      advanced_disable_feature_flags_on_first_load: true,
      save_referrer: true,
      save_campaign_params: true,
      respect_dnt: true,
      before_send: sanitizeCaptureEvent,
    });
  }

  window.hcTrackEvent = (eventName, properties = {}) => {
    if (!eventName || !initialized) return;
    posthog.capture(eventName, {
      ...properties,
      page_path: window.location.pathname,
      locale: document.documentElement.lang,
    });
  };

  if (!window.hcAnalyticsClickTrackingReady) {
    window.hcAnalyticsClickTrackingReady = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element) || !(event instanceof MouseEvent)) return;
      const link = event.target.closest("a[data-track-event]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const eventName = link.dataset.trackEvent;
      if (!eventName) return;

      window.hcTrackEvent?.(eventName, {
        event_location: link.dataset.trackLocation || "unknown",
        link_url: sanitizePageUrl(link.href),
      });
    });
  }
}

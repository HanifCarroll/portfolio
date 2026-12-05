export interface ServerAnalyticsEnv {
  PUBLIC_POSTHOG_KEY?: string;
}

const POSTHOG_CAPTURE_URL = "https://us.i.posthog.com/capture/";

export async function captureServerEvent(
  env: ServerAnalyticsEnv,
  event: string,
  distinctId: string,
  properties: Record<string, string | number | boolean | undefined>,
  insertId?: string,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  const apiKey = env.PUBLIC_POSTHOG_KEY?.trim();
  if (!apiKey) return false;
  const cleaned: Record<string, string | number | boolean> = {
    $process_person_profile: false,
  };
  for (const [k, v] of Object.entries(properties)) {
    if (v !== undefined && v !== "") cleaned[k] = v;
  }
  if (insertId) cleaned.$insert_id = insertId;
  try {
    const res = await fetcher(POSTHOG_CAPTURE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        event,
        distinct_id: distinctId,
        properties: cleaned,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function verifyCalSignature(
  secret: string | undefined,
  rawBody: string,
  signatureHeader: string | null,
): Promise<boolean> {
  if (!secret || !signatureHeader) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
  const expected = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const provided = signatureHeader.trim().toLowerCase();
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
  }
  return diff === 0;
}

export function readAttributionFields(fields: FormData): Record<string, string | undefined> {
  const pick = (name: string) => {
    const val = fields.get(name);
    if (typeof val !== "string") return undefined;
    const trimmed = val.trim().slice(0, 120);
    return trimmed || undefined;
  };
  return {
    page_source: pick("source"),
    landing_path: pick("landing_path"),
    referring_domain: pick("referring_domain"),
    utm_source: pick("utm_source"),
    utm_medium: pick("utm_medium"),
    utm_campaign: pick("utm_campaign"),
  };
}

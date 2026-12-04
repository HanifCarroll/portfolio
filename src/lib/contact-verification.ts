import { TURNSTILE_ACTION } from "./contact-fields";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

type Verification = "passed" | "rejected" | "unavailable";

export async function verifyContact(
  secret: string | undefined,
  token: FormDataEntryValue | null,
  hostname: string,
): Promise<Verification> {
  if (!secret) return "unavailable";
  if (typeof token !== "string" || !token.trim() || token.length > 2048) return "rejected";

  try {
    const response = await fetch(SITEVERIFY, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return "unavailable";

    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || !("success" in result)) return "unavailable";
    if (
      result.success === true &&
      "hostname" in result &&
      result.hostname === hostname &&
      "action" in result &&
      result.action === TURNSTILE_ACTION
    ) {
      return "passed";
    }
    return "rejected";
  } catch {
    return "unavailable";
  }
}

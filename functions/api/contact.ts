// Cloudflare Pages Function for the /contact/ form. It hands one plain-text email to the
// portfolio-contact-mailer Worker through the `MAILER` service binding.
// The page's script posts with `Accept: application/json`. A native form post gets a localized
// redirect on success or an HTML page that retains what the visitor typed.
import { getDictionary, getLocale, localizedPath, type Locale } from "../../src/i18n";
import {
  SENT_PATH,
  sendContactEmail,
  validateContact,
  type ContactEnv,
  type ContactErrors,
} from "../../src/lib/contact";
import {
  EMPTY_CONTACT_VALUES,
  renderContactFallback,
  submittedValues,
  type ContactFormValues,
  type FallbackPage,
} from "../../src/lib/contact-fallback";

import {
  captureServerEvent,
  readAttributionFields,
  type ServerAnalyticsEnv,
} from "../../src/lib/analytics/server";
import { TURNSTILE_FIELD } from "../../src/lib/contact-fields";
import { verifyContact } from "../../src/lib/contact-verification";

interface PagesContext {
  request: Request;
  env: ContactEnv &
    ServerAnalyticsEnv & { PUBLIC_TURNSTILE_SITE_KEY?: string; TURNSTILE_SECRET?: string };
  waitUntil?: (promise: Promise<unknown>) => void;
}

const wantsJson = (request: Request) =>
  (request.headers.get("Accept") ?? "").includes("application/json");

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

/** The page for visitors without JavaScript: the form again, filled with what they typed. */
const fallbackPage = (page: FallbackPage) =>
  new Response(renderContactFallback(page), {
    status: page.status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });

const invalid = (
  request: Request,
  locale: Locale,
  errors: ContactErrors,
  values: ContactFormValues,
  siteKey: string | undefined,
) =>
  wantsJson(request)
    ? json({ ok: false, errors }, 400)
    : fallbackPage({ status: 400, values, errors, locale, siteKey });

const failed = (request: Request, page: FallbackPage & { status: 403 | 502 | 503 }) => {
  const { contact } = getDictionary(page.locale);
  const error = page.status === 502 ? contact.failure : contact.verificationFailure;
  return wantsJson(request) ? json({ ok: false, error }, page.status) : fallbackPage(page);
};

const sent = (request: Request, locale: Locale) =>
  wantsJson(request)
    ? json({ ok: true }, 200)
    : new Response(null, {
        status: 303,
        headers: { Location: new URL(localizedPath(SENT_PATH, locale), request.url).toString() },
      });

export const onRequestPost = async ({ request, env, waitUntil }: PagesContext) => {
  // The form sets the locale in its action, so even an unreadable body gets the right language.
  const url = new URL(request.url);
  const locale = getLocale(url.searchParams.get("locale"));
  const siteKey = env.PUBLIC_TURNSTILE_SITE_KEY;
  const { contact } = getDictionary(locale);
  let fields: FormData;
  try {
    fields = await request.formData();
  } catch {
    // Nothing to refill: an empty form with the errors.
    return invalid(
      request,
      locale,
      {
        name: contact.errors.name,
        email: contact.errors.emailMissing,
        message: contact.errors.message,
      },
      EMPTY_CONTACT_VALUES,
      siteKey,
    );
  }

  const result = validateContact(fields, locale);
  if (!result.ok) return invalid(request, locale, result.errors, submittedValues(fields), siteKey);
  // A filled honeypot looks like a normal success and sends nothing.
  if (result.spam) return sent(request, locale);

  const verification = await verifyContact(
    env.TURNSTILE_SECRET,
    fields.get(TURNSTILE_FIELD),
    url.hostname,
  );
  if (verification !== "passed") {
    return failed(request, {
      status: verification === "rejected" ? 403 : 503,
      locale,
      values: submittedValues(fields),
      siteKey,
    });
  }

  const delivery = await sendContactEmail(result.value, env, locale);
  if (!delivery.ok) {
    // Status only: never the key or the visitor's message.
    const detail = delivery.code ? `${delivery.status} ${delivery.code}` : `${delivery.status}`;
    console.error(`contact form: delivery failed (${detail})`);
    return failed(request, { status: 502, locale, values: submittedValues(fields), siteKey });
  }

  const eventId = crypto.randomUUID();
  const track = captureServerEvent(
    env,
    "contact_form_submitted",
    `contact:${eventId}`,
    {
      locale,
      delivery_mode: wantsJson(request) ? "json" : "form",
      ...readAttributionFields(fields),
    },
    `contact:${eventId}`,
  );
  if (waitUntil) waitUntil(track);
  else await track;

  return sent(request, locale);
};

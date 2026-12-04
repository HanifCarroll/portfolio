import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { onRequestPost } from "../../functions/api/contact";
import { getDictionary } from "../i18n";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "./contact-fields";

const { contact: CONTACT_COPY } = getDictionary("en");

const valid = {
  name: "Ana",
  email: "ana@example.com",
  business: "",
  message: "Our quotes take a day.",
  [TURNSTILE_FIELD]: "example-challenge-token",
};

const post = (fields: Record<string, string>, json = true, query = "") => {
  const body = new FormData();
  for (const [name, value] of Object.entries(fields)) body.set(name, value);
  return new Request(`https://www.hanifcarroll.com/api/contact${query}`, {
    method: "POST",
    body,
    headers: json ? { Accept: "application/json" } : {},
  });
};

/** A stand-in for the MAILER service binding that answers with the given status and body. */
const stubMailer = (status: number, body: unknown = { ok: status === 200 }) => {
  const fetch = mock(async (_input: string, _init?: RequestInit) =>
    Response.json(body, { status }),
  );
  return { env: { TURNSTILE_SECRET: "test-secret", MAILER: { fetch } }, fetch };
};

const siteverify = {
  success: true,
  action: "contact",
  hostname: "www.hanifcarroll.com",
};

let verification: ReturnType<typeof mock<typeof fetch>>;

describe("POST /api/contact", () => {
  beforeEach(() => {
    verification = mock<typeof fetch>(async () => Response.json(siteverify));
    spyOn(globalThis, "fetch").mockImplementation(verification);
  });
  afterEach(() => {
    mock.restore();
  });
  test("sends and answers JSON for the page script", async () => {
    const mailer = stubMailer(200);
    const response = await onRequestPost({ request: post(valid), env: mailer.env });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mailer.fetch).toHaveBeenCalledTimes(1);
    const [destination, init] = verification.mock.calls[0]!;
    expect(destination).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    expect(init?.body?.toString()).toBe("secret=test-secret&response=example-challenge-token");
    expect(mailer.fetch.mock.calls[0]?.[1]?.body).not.toContain("example-challenge-token");
  });

  test("redirects a verified native form post to the sent page", async () => {
    const response = await onRequestPost({ request: post(valid, false), env: stubMailer(200).env });
    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe("https://www.hanifcarroll.com/contact/sent/");
  });

  test("a Spanish HTML submission goes to the Spanish thanks page and labels the email", async () => {
    const mailer = stubMailer(200);
    const response = await onRequestPost({
      request: post(valid, false, "?locale=es"),
      env: mailer.env,
    });
    expect(response.status).toBe(303);
    expect(response.headers.get("Location")).toBe("https://www.hanifcarroll.com/es/contact/sent/");
    expect(mailer.fetch.mock.calls[0]?.[1]?.body).toContain("Contact form: Spanish (/es/contact/)");
  });

  test("Spanish validation errors work in JSON and in a refillable HTML form", async () => {
    const fields = { ...valid, email: "" };
    const mailer = stubMailer(200);
    const json = await onRequestPost({
      request: post(fields, true, "?locale=es"),
      env: mailer.env,
    });
    expect(json.status).toBe(400);
    expect(await json.json()).toEqual({
      ok: false,
      errors: { email: "Ingresá un correo electrónico válido." },
    });

    const html = await onRequestPost({
      request: post(fields, false, "?locale=es"),
      env: mailer.env,
    });
    expect(html.status).toBe(400);
    const body = await html.text();
    expect(body).toContain('<html lang="es">');
    expect(body).toContain('action="/api/contact?locale=es" novalidate');
    expect(body).toContain("Ingresá un correo electrónico válido.");
    expect(body).toContain(valid.message);
    expect(body).not.toContain("Your email");
    expect(mailer.fetch).not.toHaveBeenCalled();
  });

  test("unknown locale values do not affect the redirect", async () => {
    const response = await onRequestPost({
      request: post(valid, false, "?locale=fr"),
      env: stubMailer(200).env,
    });
    expect(response.headers.get("Location")).toBe("https://www.hanifcarroll.com/contact/sent/");
  });

  test("answers a filled honeypot like a success and sends nothing", async () => {
    const mailer = stubMailer(200);
    const response = await onRequestPost({
      request: post({ ...valid, [HONEYPOT_FIELD]: "x" }),
      env: mailer.env,
    });
    expect(response.status).toBe(200);
    expect(mailer.fetch).not.toHaveBeenCalled();
  });

  test.each(["", " ".repeat(4), "x".repeat(2049)])(
    "rejects an empty or malformed token before reaching Siteverify or the mailer",
    async (token) => {
      const mailer = stubMailer(200);
      const response = await onRequestPost({
        request: post({ ...valid, [TURNSTILE_FIELD]: token }),
        env: mailer.env,
      });
      expect(response.status).toBe(403);
      expect(verification).not.toHaveBeenCalled();
      expect(mailer.fetch).not.toHaveBeenCalled();
    },
  );

  test.each([
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { ...siteverify, hostname: "preview.example.com" },
    { ...siteverify, action: "unrelated" },
  ])("rejects an invalid token or one issued for another hostname or action", async (payload) => {
    verification.mockResolvedValueOnce(Response.json(payload));
    const mailer = stubMailer(200);
    const response = await onRequestPost({ request: post(valid), env: mailer.env });
    expect(response.status).toBe(403);
    expect(mailer.fetch).not.toHaveBeenCalled();
  });

  test("fails closed when the secret or Siteverify is unavailable", async () => {
    const mailer = stubMailer(200);
    const missing = await onRequestPost({
      request: post(valid),
      env: { MAILER: mailer.env.MAILER },
    });
    expect(missing.status).toBe(503);
    expect(verification).not.toHaveBeenCalled();
    verification.mockRejectedValueOnce(new Error("network"));
    const unavailable = await onRequestPost({ request: post(valid), env: mailer.env });
    expect(unavailable.status).toBe(503);
    expect(mailer.fetch).not.toHaveBeenCalled();
  });

  test("refills an unverified Spanish native post with a fresh widget and an email link", async () => {
    const mailer = stubMailer(200);
    const { [TURNSTILE_FIELD]: _token, ...unverified } = valid;
    const response = await onRequestPost({
      request: post(unverified, false, "?locale=es"),
      env: { ...mailer.env, PUBLIC_TURNSTILE_SITE_KEY: "public-test-key" },
    });
    expect(response.status).toBe(403);
    const html = await response.text();
    expect(html).toContain(getDictionary("es").contact.verificationFailure);
    expect(html).toContain(valid.message);
    expect(html).toContain('data-sitekey="public-test-key"');
    expect(html).toContain('data-language="es"');
    expect(html).toContain('data-size="compact"');
    expect(html).toContain('href="mailto:');
    expect(html).not.toContain("test-secret");
    expect(mailer.fetch).not.toHaveBeenCalled();
  });

  test("rejects missing fields with a 400 and field errors", async () => {
    const mailer = stubMailer(200);
    const response = await onRequestPost({
      request: post({ name: "", email: "", message: "" }),
      env: mailer.env,
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      ok: false,
      errors: {
        name: CONTACT_COPY.errors.name,
        email: CONTACT_COPY.errors.email,
        message: CONTACT_COPY.errors.message,
      },
    });
    expect(mailer.fetch).not.toHaveBeenCalled();
  });

  test("answers 502 and logs only the status or code when the binding is missing or the mailer fails", async () => {
    const log = spyOn(console, "error").mockImplementation(() => {});

    const missing = await onRequestPost({
      request: post(valid),
      env: { TURNSTILE_SECRET: "test-secret" },
    });
    expect(missing.status).toBe(502);
    expect(await missing.json()).toEqual({ ok: false, error: CONTACT_COPY.failure });

    const refused = await onRequestPost({
      request: post(valid, false),
      env: stubMailer(502, { ok: false, code: "E_RATE_LIMIT_EXCEEDED" }).env,
    });
    expect(refused.status).toBe(502);
    expect(refused.headers.get("Content-Type")).toContain("text/html");
    expect(await refused.text()).toContain("Your message didn’t send.");

    const rejected = await onRequestPost({ request: post(valid), env: stubMailer(400).env });
    expect(rejected.status).toBe(502);

    const logged = log.mock.calls.flat().join(" ");
    expect(logged).toContain("missing-binding");
    expect(logged).toContain("502 E_RATE_LIMIT_EXCEEDED");
    expect(logged).toContain("(400)");
    expect(logged).not.toContain(valid.message);
    expect(logged).not.toContain(valid.email);
    log.mockRestore();
  });
});

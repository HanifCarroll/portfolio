// The contact form's rules, shared by the /contact/ page script and the Pages Function
// in functions/api/contact.ts. Keep it free of browser and Cloudflare globals. The mailer Worker
// (workers/contact-mailer/) re-checks what it receives on its own.

import { getDictionary, type Locale } from "../i18n";
import {
  CONTACT_AUDIENCES,
  CONTACT_LIMITS,
  HONEYPOT_FIELD,
  type ContactAudience,
} from "./contact-fields";

/** The portfolio-contact-mailer Worker, reached through the Pages service binding `MAILER`. */
export const MAILER_SEND_URL = "https://mailer/send";

export const SENT_PATH = "/contact/sent/";
export const contactAction = (_locale: Locale = "en") => "/api/contact";

export type ContactField = "name" | "email" | "business" | "referral" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;

export interface ContactMessage {
  name: string;
  email: string;
  business: string;
  audience: ContactAudience;
  referral: string;
  message: string;
  /** The page on this site the visitor came from, when the form knows it. */
  source: string;
}

export type ContactValidation =
  | { ok: true; spam: boolean; value: ContactMessage }
  | { ok: false; errors: ContactErrors };

/** Anything that can be read like FormData: FormData, URLSearchParams, or a plain lookup. */
export interface FieldSource {
  get(name: string): unknown;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (fields: FieldSource, name: string) => {
  const value = fields.get(name);
  return typeof value === "string" ? value.trim() : "";
};

const parseAudience = (value: string): ContactAudience =>
  (CONTACT_AUDIENCES as readonly string[]).includes(value) ? (value as ContactAudience) : "";

/** Header values (subject, reply-to) must stay on one line. */
export const stripLineBreaks = (value: string) =>
  value
    .replace(/[\r\n\u2028\u2029]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

export function validateContact(fields: FieldSource, locale: Locale = "en"): ContactValidation {
  const { contact } = getDictionary(locale);
  const value: ContactMessage = {
    name: text(fields, "name"),
    email: text(fields, "email"),
    business: text(fields, "business"),
    audience: parseAudience(text(fields, "audience")),
    referral: text(fields, "referral"),
    message: text(fields, "message"),
    source: stripLineBreaks(text(fields, "source")).slice(0, CONTACT_LIMITS.source),
  };

  if (text(fields, HONEYPOT_FIELD) !== "") return { ok: true, spam: true, value };

  const errors: ContactErrors = {};
  if (!value.name) errors.name = contact.errors.name;
  else if (value.name.length > CONTACT_LIMITS.name) errors.name = contact.errors.nameTooLong;

  if (!value.email) {
    errors.email = contact.errors.emailMissing;
  } else if (value.email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(value.email)) {
    errors.email = contact.errors.email;
  }

  if (value.business.length > CONTACT_LIMITS.business) {
    errors.business = contact.errors.businessTooLong;
  }

  if (value.referral.length > CONTACT_LIMITS.referral) {
    errors.referral = contact.errors.referralTooLong;
  }

  if (!value.message) errors.message = contact.errors.message;
  else if (value.message.length > CONTACT_LIMITS.message) {
    errors.message = contact.errors.messageTooLong;
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, spam: false, value };
}

/** The service binding to the mailer Worker. Only `fetch` is used. */
export interface MailerBinding {
  fetch(input: string, init?: RequestInit): Promise<Response>;
}

export interface ContactEnv {
  MAILER?: MailerBinding;
}

/** What the mailer accepts. The Worker sets the sender and recipient from its own vars. */
export interface MailerRequest {
  subject: string;
  text: string;
  replyTo: string;
}

export function buildContactEmail(message: ContactMessage, locale: Locale = "en"): MailerRequest {
  const { contact } = getDictionary(locale);
  const lines = [
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    `Business: ${message.business || "Not given"}`,
  ];
  if (message.audience) {
    lines.push(`Audience: ${contact.audienceOptions[message.audience]}`);
  }
  if (message.referral) {
    lines.push(`How they heard: ${message.referral}`);
  }
  if (message.source) lines.push(`Came from: ${message.source}`);
  lines.push("", "Message:", message.message);

  return {
    subject: `Website message from ${stripLineBreaks(message.name)}`,
    text: lines.join("\n"),
    replyTo: stripLineBreaks(message.email),
  };
}

export type SendResult =
  | { ok: true }
  | { ok: false; status: number | "missing-binding" | "network"; code?: string };

const CODE_PATTERN = /^E_[A-Z0-9_]{1,60}$/;

/** Hands one email to the mailer Worker. Never logs or returns the visitor's message. */
export async function sendContactEmail(
  message: ContactMessage,
  env: ContactEnv,
  locale: Locale = "en",
): Promise<SendResult> {
  const mailer = env.MAILER;
  if (!mailer) return { ok: false, status: "missing-binding" };

  try {
    const response = await mailer.fetch(MAILER_SEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildContactEmail(message, locale)),
    });
    if (response.status === 200) return { ok: true };

    const body = (await response.json().catch(() => ({}))) as { code?: unknown };
    const code =
      typeof body.code === "string" && CODE_PATTERN.test(body.code) ? body.code : undefined;
    return code
      ? { ok: false, status: response.status, code }
      : { ok: false, status: response.status };
  } catch {
    return { ok: false, status: "network" };
  }
}

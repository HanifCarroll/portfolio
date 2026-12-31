import {
  captureServerEvent,
  verifyCalSignature,
  type ServerAnalyticsEnv,
} from "../../src/lib/analytics/server";

interface PagesContext {
  request: Request;
  env: ServerAnalyticsEnv & { CAL_WEBHOOK_SECRET?: string };
}

interface CalWebhookPayload {
  triggerEvent?: string;
  payload?: {
    uid?: string;
    eventTypeId?: number;
    type?: string;
    metadata?: Record<string, unknown>;
  };
}

export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  const secret = env.CAL_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return new Response("Forbidden", { status: 403 });
  }
  const rawBody = await request.text();
  const signature = request.headers.get("x-cal-signature-256");
  const valid = await verifyCalSignature(secret, rawBody, signature);
  if (!valid) {
    return new Response("Forbidden", { status: 403 });
  }
  let parsed: CalWebhookPayload;
  try {
    parsed = JSON.parse(rawBody) as CalWebhookPayload;
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  if (parsed.triggerEvent === "BOOKING_CREATED") {
    const uid = parsed.payload?.uid || crypto.randomUUID();
    const meta = parsed.payload?.metadata ?? {};
    const str = (key: string) =>
      typeof meta[key] === "string" ? (meta[key] as string).slice(0, 120) : undefined;
    const recorded = await captureServerEvent(
      env,
      "cal_booking_created",
      `cal:${uid}`,
      {
        event_slug: parsed.payload?.type,
        referring_domain: str("referring_domain"),
        utm_source: str("utm_source"),
        utm_medium: str("utm_medium"),
        utm_campaign: str("utm_campaign"),
        landing_path: str("landing_path"),
      },
      `cal-booking:${uid}`,
    );
    if (!recorded) {
      return new Response(JSON.stringify({ ok: false, error: "analytics_capture_failed" }), {
        status: 502,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }
    return new Response(JSON.stringify({ ok: true, recorded: true }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  return new Response(JSON.stringify({ ok: true, ignored: true }), {
    status: 200,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};

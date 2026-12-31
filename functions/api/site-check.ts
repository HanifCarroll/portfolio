import { getLocale } from "../../src/i18n";
import { captureServerEvent, type ServerAnalyticsEnv } from "../../src/lib/analytics/server";
import {
  analyzeSite,
  fetchSiteForCheck,
  formatSiteCheckReport,
  normalizeAndValidateUrl,
} from "../../src/lib/site-check";

interface PagesContext {
  request: Request;
  env: ServerAnalyticsEnv;
  waitUntil?: (promise: Promise<unknown>) => void;
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

type SiteCheckLocale = "en" | "es";

export function errorMessage(code: string, locale: SiteCheckLocale, status?: number): string {
  const isEs = locale === "es";
  switch (code) {
    case "empty":
      return isEs
        ? "Pegá la dirección de un sitio web para revisarlo."
        : "Enter a website address to check.";
    case "blocked_host":
    case "blocked_redirect":
      return isEs
        ? "Solo podemos revisar sitios web públicos con un dominio válido."
        : "I can only check public websites with a standard domain name, like yourbusiness.com.";
    case "unsupported_scheme":
    case "invalid":
    case "too_long":
      return isEs
        ? "Ingresá una dirección web válida, por ejemplo tusitio.com."
        : "Enter a full website address, like yourbusiness.com.";
    case "timeout":
      return isEs
        ? "El sitio tardó demasiado en responder. Probá de nuevo en unos segundos."
        : "That website took too long to respond. Wait a few seconds and try again, or send me the address and I’ll check it manually.";
    case "not_html":
      return isEs
        ? "Esa dirección no devolvió una página web (por ejemplo, puede ser un PDF o una imagen)."
        : "That address didn’t return a web page—it may point to a PDF or image file. Try your homepage address instead.";
    case "http_error": {
      if (status === 401 || status === 402 || status === 403 || status === 429) {
        return isEs
          ? `Ese sitio respondió con HTTP ${status} y bloqueó la lectura automática. Revisalo a mano o mandame la dirección.`
          : `That site returned HTTP ${status} and blocked automated reading. Check it manually or send me the address.`;
      }
      if (status === 404) {
        return isEs
          ? "Esa dirección devolvió 404 (página no encontrada). Revisá la escritura o probá con la página principal."
          : "That address returned 404 (page not found). Check the spelling or try the homepage.";
      }
      return isEs
        ? `No pudimos conectarnos a ese dominio (HTTP ${status ?? "error"}). Revisá la escritura, probá con www. o confirmá que el sitio esté publicado.`
        : `Could not reach that domain${status ? ` (HTTP ${status})` : ""}. Check the spelling, try adding www., or confirm the site is online.`;
    }
    default:
      return isEs
        ? "No pudimos abrir esa dirección. Revisá que el dominio esté bien escrito y publicado."
        : "I couldn’t reach that website. Check the spelling and make sure the site is public.";
  }
}

export const onRequestPost = async ({ request, env, waitUntil }: PagesContext) => {
  const url = new URL(request.url);
  let rawBody: { url?: unknown; locale?: unknown };
  try {
    rawBody = (await request.json()) as { url?: unknown; locale?: unknown };
  } catch {
    const locale = getLocale(url.searchParams.get("locale"));
    return json({ ok: false, error: errorMessage("invalid", locale) }, 400);
  }

  const locale = getLocale(rawBody.locale ?? url.searchParams.get("locale"));
  const validated = normalizeAndValidateUrl(rawBody.url);
  if (!validated.ok) {
    return json({ ok: false, error: errorMessage(validated.reason, locale) }, 400);
  }

  const fetched = await fetchSiteForCheck(validated.url);
  if (!fetched.ok) {
    const httpStatus = fetched.code === "timeout" ? 504 : 422;
    return json(
      { ok: false, error: errorMessage(fetched.code, locale, fetched.status) },
      httpStatus,
    );
  }

  const analysis = analyzeSite(fetched.data);
  const report = formatSiteCheckReport(analysis, locale);

  const eventId = crypto.randomUUID();
  const track = captureServerEvent(
    env,
    "site_check_completed",
    `site-check:${eventId}`,
    {
      locale,
      checked_host: analysis.host,
      pass_count: analysis.passCount,
      warn_count: analysis.warnCount,
      fail_count: analysis.failCount,
      total_checks: analysis.totalChecks,
    },
    `site-check:${eventId}`,
  );
  if (waitUntil) waitUntil(track);
  else await track;

  return json({ ok: true, report }, 200);
};

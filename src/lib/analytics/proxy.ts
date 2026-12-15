export const PROXY_PREFIX = "/_m";
const ALLOWED_METHODS = new Set(["GET", "POST", "HEAD", "OPTIONS"]);
const STRIPPED_REQUEST_HEADERS = new Set([
  "authorization",
  "cdn-loop",
  "connection",
  "cookie",
  "host",
  "keep-alive",
  "origin",
  "proxy-authenticate",
  "proxy-authorization",
  "referer",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "x-forwarded-host",
]);

export function resolvePosthogUpstream(pathname: string, search = ""): string | null {
  if (pathname !== PROXY_PREFIX && !pathname.startsWith(`${PROXY_PREFIX}/`)) {
    return null;
  }
  const suffix = pathname.slice(PROXY_PREFIX.length) || "/";
  const host = suffix.startsWith("/static/")
    ? "https://us-assets.i.posthog.com"
    : "https://us.i.posthog.com";
  return `${host}${suffix}${search}`;
}

export function buildUpstreamHeaders(incoming: Headers, requestUrl: URL): Headers {
  const headers = new Headers();
  incoming.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (!STRIPPED_REQUEST_HEADERS.has(lower) && !lower.startsWith("cf-")) {
      headers.set(key, value);
    }
  });
  const clientIp = incoming.get("cf-connecting-ip");
  if (clientIp && !headers.has("x-forwarded-for")) {
    headers.set("x-forwarded-for", clientIp);
  }
  headers.set("x-forwarded-host", requestUrl.host);
  headers.set("x-forwarded-proto", "https");
  return headers;
}

export async function handlePosthogProxy(
  request: Request,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  const url = new URL(request.url);
  const upstream = resolvePosthogUpstream(url.pathname, url.search);
  if (!upstream) return new Response("Not Found", { status: 404 });
  if (!ALLOWED_METHODS.has(request.method)) {
    return new Response("Method Not Allowed", { status: 405 });
  }
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const proxied = await fetcher(upstream, {
    method: request.method,
    headers: buildUpstreamHeaders(request.headers, url),
    body: hasBody ? request.body : undefined,
    redirect: "manual",
  });
  const responseHeaders = new Headers(proxied.headers);
  responseHeaders.delete("set-cookie");
  return new Response(proxied.body, {
    status: proxied.status,
    statusText: proxied.statusText,
    headers: responseHeaders,
  });
}

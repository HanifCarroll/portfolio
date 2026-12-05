import { handlePosthogProxy } from "../../src/lib/analytics/proxy";

interface PagesContext {
  request: Request;
}

export const onRequest = async ({ request }: PagesContext): Promise<Response> =>
  handlePosthogProxy(request);

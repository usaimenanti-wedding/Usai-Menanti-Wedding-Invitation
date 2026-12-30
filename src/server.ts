import { INDEXABLE, SITE_URL, robotsText, sitemapXml, isPublicMarketingPath } from "./lib/seo.mjs";
import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const pathname = new URL(request.url).pathname;
      if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
        return new Response(pathname === "/robots.txt" ? robotsText(SITE_URL, INDEXABLE && new URL(request.url).host === new URL(SITE_URL).host) : sitemapXml(SITE_URL, INDEXABLE && new URL(request.url).host === new URL(SITE_URL).host), { headers: { "content-type": pathname === "/robots.txt" ? "text/plain; charset=utf-8" : "application/xml; charset=utf-8", "cache-control": "public, max-age=300" } });
      }
      if (
        process.env.DEPLOY_TARGET === "hostinger" &&
        (pathname.startsWith("/api/commerce/") ||
          ["/v1.0/debit/notify", "/v1.0/qr/qr-mpm-notify", "/v1.0/transfer-va/payment"].includes(
            pathname,
          ))
      ) {
        const { handleHostingerRequest } = await import("../server/hostinger.mjs");
        return await handleHostingerRequest(request);
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      const headers = new Headers(normalized.headers);
      if (!INDEXABLE || (!SITE_URL || new URL(request.url).host !== new URL(SITE_URL).host) || !isPublicMarketingPath(pathname) || normalized.status >= 400 || new URL(request.url).searchParams.has("admin-preview")) headers.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(normalized.body, { status: normalized.status, statusText: normalized.statusText, headers });
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
      });
    }
  },
};

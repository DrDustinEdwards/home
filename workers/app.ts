// Every request but /health and security.txt passes Access twice: at the edge, and here, where the token is verified and its address checked
// against the members (site-runtime ./access). The nightly cron dumps D1.
import { createRequestHandler, RouterContextProvider } from "react-router";
import { accessAdmin } from "@dustinedwards/site-runtime/access";
import { healthResponse } from "@dustinedwards/site-runtime/health";
import { cloudflareContext } from "@dustinedwards/site-runtime/context";
import { refuseCrossSite } from "@dustinedwards/site-runtime/origin";
import { securityTxtResponse } from "@dustinedwards/site-runtime/security-txt";
import { pageSecurity } from "@dustinedwards/site-runtime/page-headers";
import { buildSecurityHeaders } from "@dustinedwards/site-runtime/headers";
import { backup } from "../app/lib/backup.server";
import { memberContext } from "../app/lib/member";

const render = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

// The pages run no script at all.
const { withSecurityHeaders } = pageSecurity({
  set: buildSecurityHeaders(),
  policy: () =>
    "default-src 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  staged: false,
});

export default {
  async fetch(request, env, ctx) {
    // The two public paths (Access bypasses them). Neither holds a record.
    const url = new URL(request.url);
    // Where to report a vulnerability (RFC 9116).
    if (url.pathname === "/.well-known/security.txt")
      return withSecurityHeaders(securityTxtResponse({ origin: url.origin }), request);
    // The deploy gate reads the commit here.
    if (url.pathname === "/health") {
      return healthResponse({
        ping: () => env.DB.prepare("select 1").first(),
        backup: () => backup.status(env),
        sha: env.DEPLOY_SHA,
      });
    }
    // The dev server has no Access in front of it; a build drops this branch.
    const member = await accessAdmin(
      request,
      import.meta.env.DEV ? { ...env, ACCESS_DEV_BYPASS: "1" } : env,
    );
    let response: Response;
    if (!member) response = new Response("Not signed in.", { status: 403 });
    else {
      const refused =
        request.method === "GET" || request.method === "HEAD" ? null : refuseCrossSite(request);
      if (refused) response = refused;
      else {
        const context = new RouterContextProvider();
        context.set(cloudflareContext, { env, ctx });
        context.set(memberContext, member.email);
        response = await render(request, context);
      }
    }
    response = withSecurityHeaders(response, request);
    // Private pages: no cache keeps them.
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  },
  async scheduled(_event, env) {
    await backup.runBackup(env);
  },
} satisfies ExportedHandler<Env>;

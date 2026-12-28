// The front page, /health, /csp-report and security.txt are public. Every other request passes Access twice: at the edge (/my) and here,
// where the token is verified and its address checked against the members (site-runtime ./access). The nightly cron dumps D1.
import { createRequestHandler, RouterContextProvider } from "react-router";
import { accessAdmin } from "@dustinedwards/site-runtime/access";
import { healthResponse } from "@dustinedwards/site-runtime/health";
import { cloudflareContext } from "@dustinedwards/site-runtime/context";
import { refuseCrossSite } from "@dustinedwards/site-runtime/origin";
import { pageSecurity } from "@dustinedwards/site-runtime/page-headers";
import { buildSecurityHeaders } from "@dustinedwards/site-runtime/headers";
import { home } from "@dustinedwards/site-runtime/sites";
import { CSP_REPORT_GROUP, CSP_REPORT_PATH } from "@dustinedwards/site-runtime/csp";
import { backup } from "../app/lib/backup.server";
import { memberContext } from "../app/lib/member";
import { isFrontPage, isMemberPath, publicResponse } from "./public-paths";

const render = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

// The pages run no script at all: the policy names only what they load.
const { withSecurityHeaders } = pageSecurity({
  set: buildSecurityHeaders({ site: home }),
  policy: () =>
    `default-src 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; report-uri ${CSP_REPORT_PATH}; report-to ${CSP_REPORT_GROUP}`,
  staged: false,
});

export default {
  async fetch(request, env, ctx) {
    const open = publicResponse(
      request,
      () =>
        healthResponse({
          ping: () => env.DB.prepare("select 1").first(),
          backup: () => backup.status(env),
          sha: env.DEPLOY_SHA,
        }),
      env.CSP_REPORT_RATE_LIMIT,
    );
    if (open) return withSecurityHeaders(await open, request);
    if (isFrontPage(request)) {
      const context = new RouterContextProvider();
      context.set(cloudflareContext, { env, ctx });
      return withSecurityHeaders(await render(request, context), request);
    }
    if (!isMemberPath(request))
      return withSecurityHeaders(new Response("Not found", { status: 404 }), request);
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

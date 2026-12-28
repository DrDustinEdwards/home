import { CSP_REPORT_PATH } from "@dustinedwards/site-runtime/csp";
import { rateLimitAllow, receiveCspReport } from "@dustinedwards/site-runtime/csp-report";
import { securityTxtResponse } from "@dustinedwards/site-runtime/security-txt";

/** The front page: anyone may read it, and its route loads nothing. */
export const isFrontPage = (request: Request) =>
  (request.method === "GET" || request.method === "HEAD") && new URL(request.url).pathname === "/";

/** The signed-in pages, the paths Access covers. */
export const isMemberPath = (request: Request) => /^\/my(\/|$)/.test(new URL(request.url).pathname);

/** What anyone may ask for beside the front page, or null for every other path. None of it holds a record. */
export function publicResponse(
  request: Request,
  health: () => Promise<Response>,
  reports?: Parameters<typeof rateLimitAllow>[0],
) {
  const url = new URL(request.url);
  // Where to report a vulnerability (RFC 9116).
  if (url.pathname === "/.well-known/security.txt")
    return securityTxtResponse({ origin: url.origin });
  // A browser sends its policy violations here with no sign-in.
  if (url.pathname === CSP_REPORT_PATH)
    return receiveCspReport(request, { allow: rateLimitAllow(reports) });
  // The deploy gate reads the commit here.
  if (url.pathname === "/health") return health();
  return null;
}

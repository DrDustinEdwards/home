import { securityTxtResponse } from "@dustinedwards/site-runtime/security-txt";

/** The front page: anyone may read it, and its route loads nothing. */
export const isFrontPage = (request: Request) =>
  (request.method === "GET" || request.method === "HEAD") && new URL(request.url).pathname === "/";

/** The signed-in pages, the paths Access covers. */
export const isMemberPath = (request: Request) => /^\/my(\/|$)/.test(new URL(request.url).pathname);

/** The two files anyone may ask for, or null for every other path. Neither holds a record. */
export function publicResponse(request: Request, health: () => Promise<Response>) {
  const url = new URL(request.url);
  // Where to report a vulnerability (RFC 9116).
  if (url.pathname === "/.well-known/security.txt")
    return securityTxtResponse({ origin: url.origin });
  // The deploy gate reads the commit here.
  if (url.pathname === "/health") return health();
  return null;
}

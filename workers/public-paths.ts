import { securityTxtResponse } from "@dustinedwards/site-runtime/security-txt";

/** The two paths anyone may ask for (Access bypasses them), or null for every other. Neither holds a record. */
export function publicResponse(request: Request, health: () => Promise<Response>) {
  const url = new URL(request.url);
  // Where to report a vulnerability (RFC 9116).
  if (url.pathname === "/.well-known/security.txt")
    return securityTxtResponse({ origin: url.origin });
  // The deploy gate reads the commit here.
  if (url.pathname === "/health") return health();
  return null;
}

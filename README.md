# home

A private household site at home.dustinedwards.info: a public front page, and dated reminders and records under `/my` behind Cloudflare Access.

A merge to main deploys (`.github/workflows/ci.yml`). The front page, `/health` and `/.well-known/security.txt` are open without sign-in.

The repository is public and the data is not: nothing about the household is in the code. Records live in D1, the members' addresses are Worker secrets (`ADMIN_EMAIL`, `CO_OWNER_EMAILS`), and the Worker checks the Access token on every request.

## Run

`npm ci`, then `cp .dev.vars.example .dev.vars`, `npm run db:migrate` and `npm run dev`.

## Checks

`npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`.

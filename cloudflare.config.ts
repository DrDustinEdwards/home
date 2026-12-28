/// <reference types="node" />
// The Worker's configuration (cf). The D1 id stays out of git (public repo): the deploy sets HOME_D1_DATABASE_ID, and
// the placeholder stands in for a local build. The secrets' values are set with `cf workers secrets`.
import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "home",
    compatibilityDate: "2026-12-22",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./workers/app.ts",
    // Only the Custom Domain, where Access covers /my: workers.dev and preview URLs would be a way around it.
    workersDev: false,
    previewUrls: false,
    domains: ["home.dustinedwards.info"],
    observability: { enabled: true, logs: { enabled: true, headSamplingRate: 1 } },
    triggers: [triggers.scheduled({ schedule: "52 8 * * *" })],
    env: {
      // The deployed commit for /health's `sha`: the deploy job's build reads GITHUB_SHA. Empty for a local build.
      DEPLOY_SHA: bindings.text(process.env.GITHUB_SHA ?? ""),
      DB: bindings.d1({
        name: "home",
        id: process.env.HOME_D1_DATABASE_ID || "00000000-0000-4000-8000-000000000000",
      }),
      BACKUPS: bindings.r2({ name: "home-backups" }),
      // Browsers' policy reports, counted per address. Each Worker has its own namespace id; no other one uses 7901.
      CSP_REPORT_RATE_LIMIT: bindings.rateLimit({
        namespace: "7901",
        simple: { limit: 60, period: 60 },
      }),
      ACCESS_TEAM_DOMAIN: bindings.text("https://dustinedwards.cloudflareaccess.com"),
      // Who may sign in, and the Access application's audience tag.
      ADMIN_EMAIL: bindings.secret(),
      CO_OWNER_EMAILS: bindings.secret(),
      ACCESS_AUD: bindings.secret(),
    },
  },
});

// Nightly D1 dump into BACKUPS (d1-dump). `records` is checked, not counted: an empty table is a fair state.
import { createSiteBackup } from "@dustinedwards/d1-dump";

export const backup = createSiteBackup<Env>({
  dump: {
    // Gzipped, and 14 days here: the Amazon copy (capsid-backups) holds the weekly and monthly history.
    compress: true,
    retention: { policy: { daily: 14, weekly: 0, monthly: 0 } },
    required: ["records"],
  },
});

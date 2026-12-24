// Nightly D1 dump into BACKUPS (d1-dump). `records` is checked, not counted: an empty table is a fair state.
import { createSiteBackup } from "@dustinedwards/d1-dump";

export const backup = createSiteBackup<Env>({ dump: { required: ["records"] } });

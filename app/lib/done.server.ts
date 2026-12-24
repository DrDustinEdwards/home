import { redirect } from "react-router";
import { findRecord, finish } from "./store.server";

/** The Done button's post, from any page that lists records. */
export async function markDone(request: Request, db: D1Database, by: string) {
  const id = (await request.formData()).get("done");
  const row = typeof id === "string" ? await findRecord(db, id) : null;
  if (row) await finish(db, row, by);
  return redirect(new URL(request.url).pathname.replace(/\.data$/, ""), 303);
}

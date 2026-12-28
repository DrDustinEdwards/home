import { addDays } from "@dustinedwards/site-runtime/time";
import { nextDue, today, type RecordInput, type Repeats, type SectionId } from "./records";

export interface Row {
  id: string;
  section: SectionId;
  title: string;
  details: string;
  link: string;
  due_on: string | null;
  repeats: Repeats;
  anchor_day: number | null;
}

const COLUMNS = "id, section, title, details, link, due_on, repeats, anchor_day";

/** Overdue records and those due in the next `days`, soonest first. */
export async function comingUp(db: D1Database, days = 60): Promise<Row[]> {
  const { results } = await db
    .prepare(
      `SELECT ${COLUMNS} FROM records WHERE due_on IS NOT NULL AND due_on <= ?1 ORDER BY due_on, title`,
    )
    .bind(addDays(today(), days))
    .all<Row>();
  return results;
}

export async function inSection(db: D1Database, section: SectionId): Promise<Row[]> {
  const { results } = await db
    .prepare(`SELECT ${COLUMNS} FROM records WHERE section = ?1 ORDER BY title COLLATE NOCASE`)
    .bind(section)
    .all<Row>();
  return results;
}

export const findRecord = (db: D1Database, id: string) =>
  db.prepare(`SELECT ${COLUMNS} FROM records WHERE id = ?1`).bind(id).first<Row>();

export async function saveRecord(
  db: D1Database,
  id: string,
  record: RecordInput,
  by: string,
): Promise<void> {
  const { section, title, details, link, dueOn, repeats } = record;
  await db
    .prepare(
      `INSERT INTO records (${COLUMNS}, updated_by) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
       ON CONFLICT (id) DO UPDATE SET section = ?2, title = ?3, details = ?4, link = ?5, due_on = ?6,
       repeats = ?7, anchor_day = ?8, updated_by = ?9, updated_at = datetime('now')`,
    )
    .bind(
      id,
      section,
      title,
      details,
      link,
      dueOn,
      repeats,
      dueOn ? Number(dueOn.slice(8)) : null,
      by,
    )
    .run();
}

/** Done with this date: a repeating record moves to its next one, another loses its date. */
export async function finish(db: D1Database, row: Row, by: string): Promise<void> {
  const next =
    row.due_on && row.repeats !== "never"
      ? nextDue(row.due_on, row.repeats, row.anchor_day ?? Number(row.due_on.slice(8)))
      : null;
  // Matching the old date makes a second tap on the same button do nothing.
  await db
    .prepare(
      "UPDATE records SET due_on = ?1, updated_by = ?2, updated_at = datetime('now') WHERE id = ?3 AND due_on IS ?4",
    )
    .bind(next, by, row.id, row.due_on)
    .run();
}

export const removeRecord = (db: D1Database, id: string) =>
  db.prepare("DELETE FROM records WHERE id = ?1").bind(id).run();

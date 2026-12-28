// One form for a new record (/my/new) and an existing one (/my/records/:id).
import { data, redirect } from "react-router";
import { getEnv } from "@dustinedwards/site-runtime/context";
import { memberContext } from "~/lib/member";
import { parseRecord, REPEATS, findSection, SECTIONS } from "~/lib/records";
import { findRecord, removeRecord, saveRecord } from "~/lib/store.server";
import type { Route } from "./+types/record";

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: `${loaderData?.row?.title ?? "New record"} | Home` },
];

export async function loader({ params, request, context }: Route.LoaderArgs) {
  const row = params.id ? await findRecord(getEnv(context).DB, params.id) : null;
  if (params.id && !row) throw data(null, { status: 404 });
  const asked = findSection(new URL(request.url).searchParams.get("section") ?? undefined);
  return { row, section: row?.section ?? asked?.id ?? SECTIONS[0].id };
}

export async function action({ params, request, context }: Route.ActionArgs) {
  const db = getEnv(context).DB;
  const form = await request.formData();
  const row = params.id ? await findRecord(db, params.id) : null;
  if (params.id && !row) throw data(null, { status: 404 });
  if (row && form.get("intent") === "delete") {
    await removeRecord(db, row.id);
    return redirect(`/my/${row.section}`, 303);
  }
  const parsed = parseRecord(form);
  if ("error" in parsed) return data({ error: parsed.error, sent: Object.fromEntries(form) }, 400);
  await saveRecord(db, row?.id ?? crypto.randomUUID(), parsed.record, context.get(memberContext));
  return redirect(`/my/${parsed.record.section}`, 303);
}

export default function RecordForm({ loaderData, actionData }: Route.ComponentProps) {
  const { row, section } = loaderData;
  // A refused save shows what was typed, not what is stored.
  const value = (name: string, stored: string) => {
    const sent = actionData?.sent[name];
    return typeof sent === "string" ? sent : stored;
  };
  return (
    <>
      <h1>{row ? row.title : "New record"}</h1>
      {actionData ? (
        <p role="alert" className="home-late">
          {actionData.error}
        </p>
      ) : null}
      <form method="post" className="cap-stack">
        <div className="cap-field">
          <label className="cap-field-label" htmlFor="title">
            Title
          </label>
          <input
            className="cap-input"
            id="title"
            name="title"
            required
            maxLength={200}
            defaultValue={value("title", row?.title ?? "")}
          />
        </div>
        <div className="cap-field">
          <label className="cap-field-label" htmlFor="section">
            Section
          </label>
          <select
            className="cap-input"
            id="section"
            name="section"
            defaultValue={value("section", section)}
          >
            {SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="cap-field">
          <label className="cap-field-label" htmlFor="details">
            Details
          </label>
          <textarea
            className="cap-input"
            id="details"
            name="details"
            rows={6}
            maxLength={10000}
            defaultValue={value("details", row?.details ?? "")}
          />
        </div>
        <div className="cap-field">
          <label className="cap-field-label" htmlFor="link">
            Link
          </label>
          <input
            className="cap-input"
            id="link"
            name="link"
            type="url"
            defaultValue={value("link", row?.link ?? "")}
          />
        </div>
        <div className="cap-field">
          <label className="cap-field-label" htmlFor="due">
            Due date
          </label>
          <input
            className="cap-input"
            id="due"
            name="due"
            type="date"
            defaultValue={value("due", row?.due_on ?? "")}
          />
        </div>
        <div className="cap-field">
          <label className="cap-field-label" htmlFor="repeats">
            Repeats
          </label>
          <select
            className="cap-input"
            id="repeats"
            name="repeats"
            defaultValue={value("repeats", row?.repeats ?? "never")}
          >
            {REPEATS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <p>
          <button type="submit" className="cap-btn" data-variant="primary">
            Save
          </button>
        </p>
      </form>
      {row ? (
        <details>
          <summary>Delete this record</summary>
          <form method="post">
            <input type="hidden" name="intent" value="delete" />
            <button type="submit" className="cap-btn" data-variant="danger">
              Delete {row.title}
            </button>
          </form>
        </details>
      ) : null}
    </>
  );
}

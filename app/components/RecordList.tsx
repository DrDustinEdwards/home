import { Form, Link } from "react-router";
import { formatDay, findSection, today } from "~/lib/records";
import type { Row } from "~/lib/store.server";

/** Records as cards. A dated one carries its date and a Done button, which posts to the page it is on. */
export function RecordList({ rows, showSection = false }: { rows: Row[]; showSection?: boolean }) {
  const now = today();
  return (
    <ul className="cap-card-grid">
      {rows.map((row) => (
        <li key={row.id}>
          <article className="cap-card">
            <h3>
              <Link to={`/my/records/${row.id}`}>{row.title}</Link>
            </h3>
            {showSection ? <p className="home-meta">{findSection(row.section)?.label}</p> : null}
            {row.due_on ? (
              <p className={row.due_on < now ? "home-late" : "home-meta"}>
                {row.due_on < now ? "Overdue since " : "Due "}
                <time dateTime={row.due_on}>{formatDay(row.due_on)}</time>
              </p>
            ) : null}
            {row.details ? <p className="home-details">{row.details}</p> : null}
            {row.link ? (
              <p>
                <a href={row.link} rel="noreferrer">
                  Open link<span className="cap-sr-only"> for {row.title}</span>
                </a>
              </p>
            ) : null}
            {row.due_on ? (
              <Form method="post">
                <input type="hidden" name="done" value={row.id} />
                <button type="submit" className="cap-btn" data-variant="secondary" data-size="sm">
                  Done<span className="cap-sr-only">: {row.title}</span>
                </button>
              </Form>
            ) : null}
          </article>
        </li>
      ))}
    </ul>
  );
}

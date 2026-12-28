import { data, Link } from "react-router";
import { getEnv } from "@dustinedwards/site-runtime/context";
import { RecordList } from "~/components/RecordList";
import { markDone } from "~/lib/done.server";
import { memberContext } from "~/lib/member";
import { findSection } from "~/lib/records";
import { inSection } from "~/lib/store.server";
import type { Route } from "./+types/section";

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: loaderData ? `${loaderData.section.label} | Home` : "Not found" },
];

export async function loader({ params, context }: Route.LoaderArgs) {
  const section = findSection(params.section);
  if (!section) throw data(null, { status: 404 });
  return { section, rows: await inSection(getEnv(context).DB, section.id) };
}

export const action = ({ request, context }: Route.ActionArgs) =>
  markDone(request, getEnv(context).DB, context.get(memberContext));

export default function Section({ loaderData: { section, rows } }: Route.ComponentProps) {
  return (
    <>
      <h1>{section.label}</h1>
      {rows.length ? <RecordList rows={rows} /> : <p>Nothing here yet.</p>}
      <p>
        <Link to={`/my/new?section=${section.id}`} className="cap-btn" data-variant="primary">
          Add a record
        </Link>
      </p>
    </>
  );
}

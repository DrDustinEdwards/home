import { Link } from "react-router";
import { getEnv } from "@dustinedwards/site-runtime/context";
import { RecordList } from "~/components/RecordList";
import { markDone } from "~/lib/done.server";
import { memberContext } from "~/lib/member";
import { comingUp } from "~/lib/store.server";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [{ title: "Home" }];

export async function loader({ context }: Route.LoaderArgs) {
  return { rows: await comingUp(getEnv(context).DB) };
}

export const action = ({ request, context }: Route.ActionArgs) =>
  markDone(request, getEnv(context).DB, context.get(memberContext));

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>Coming up</h1>
      {loaderData.rows.length ? (
        <RecordList rows={loaderData.rows} showSection />
      ) : (
        <p>Nothing is due in the next 60 days.</p>
      )}
      <p>
        <Link to="/my/new" className="cap-btn" data-variant="primary">
          Add a record
        </Link>
      </p>
    </>
  );
}

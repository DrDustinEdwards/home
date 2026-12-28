import type { Route } from "./+types/welcome";

export const meta: Route.MetaFunction = () => [{ title: "Home" }];

export default function Welcome() {
  return (
    <main id="main" className="cap-stack home-main">
      <h1>Home</h1>
      <p>Our household keeps its reminders and records here.</p>
      <p>
        <a href="/my" className="cap-btn" data-variant="primary">
          Sign in
        </a>
      </p>
    </main>
  );
}

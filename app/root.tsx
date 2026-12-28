import { isRouteErrorResponse, Links, Link, Meta, Outlet, useRouteError } from "react-router";
import "./app.css";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-family="teal">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="cap-sr-only home-skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main" className="cap-stack home-main">
      <title>{missing ? "Not found" : "Something went wrong"}</title>
      <h1>{missing ? "Not found" : "Something went wrong"}</h1>
      <p>
        <Link to="/">Go to the home page</Link>
      </p>
    </main>
  );
}

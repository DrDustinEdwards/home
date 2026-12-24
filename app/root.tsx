import {
  isRouteErrorResponse,
  Links,
  Link,
  Meta,
  NavLink,
  Outlet,
  useRouteError,
} from "react-router";
import { SECTIONS } from "~/lib/records";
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
        <header className="home-header">
          <Link to="/" className="home-mark">
            Home
          </Link>
          <nav aria-label="Sections" className="cap-cluster">
            {SECTIONS.map((section) => (
              <NavLink key={section.id} to={`/${section.id}`}>
                {section.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main id="main" className="cap-stack home-main">
          {children}
        </main>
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
    <>
      <title>{missing ? "Not found" : "Something went wrong"}</title>
      <h1>{missing ? "Not found" : "Something went wrong"}</h1>
      <p>
        <Link to="/">Go to the home page</Link>
      </p>
    </>
  );
}

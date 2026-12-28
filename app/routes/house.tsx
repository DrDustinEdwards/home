// The signed-in pages' frame.
import { Link, NavLink, Outlet } from "react-router";
import { SECTIONS } from "~/lib/records";

export default function House() {
  return (
    <>
      {/* A form with no script posts natively. Under the site's no-referrer a browser sends that post with `Origin: null`,
          which React Router refuses; same-origin keeps the Origin and still tells other sites nothing. */}
      <meta name="referrer" content="same-origin" />
      <header className="home-header">
        <Link to="/my" className="home-mark">
          Home
        </Link>
        <nav aria-label="Sections" className="cap-cluster">
          {SECTIONS.map((section) => (
            <NavLink key={section.id} to={`/my/${section.id}`}>
              {section.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main" className="cap-stack home-main">
        <Outlet />
      </main>
    </>
  );
}

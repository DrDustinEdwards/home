// The signed-in pages' frame.
import { Link, NavLink, Outlet } from "react-router";
import { SECTIONS } from "~/lib/records";

export default function House() {
  return (
    <>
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

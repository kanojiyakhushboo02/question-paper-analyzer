import { NavLink, Outlet } from "react-router-dom";
import Button from "../components/Button.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/upload", label: "Upload Papers" },
  { to: "/papers", label: "Uploaded Papers" },
  { to: "/analyze", label: "Analyze Questions" },
  { to: "/profile", label: "Profile" },
];

export default function StudentLayout() {
  const handleLogout = () => {
    // Phase 1 shortcut: a full page load clears the in-memory login
    // and lands on Home. Replaced by real logout in Phase 6.
    window.location.replace("/");
  };

  return (
    <div className="layout-student">
      <aside className="temp-sidebar">
        <strong>PaperAnalyzer</strong>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? "side-link active" : "side-link")}
          >
            {link.label}
          </NavLink>
        ))}
        <Button variant="secondary" onClick={handleLogout}>
          Logout
        </Button>
      </aside>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
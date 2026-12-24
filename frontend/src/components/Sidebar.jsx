import { Link, NavLink } from "react-router-dom";
import {
  FileSearch,
  LayoutDashboard,
  Upload,
  Files,
  Repeat,
  MessageSquare,
  User,
  LogOut,
  X,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload", label: "Upload Papers", icon: Upload },
  { to: "/papers", label: "Uploaded Papers", icon: Files },
  { to: "/analyze", label: "Analyze Questions", icon: Repeat },
  { to: "/faq-assistant", label: "FAQ Assistant", icon: MessageSquare },
  { to: "/profile", label: "Profile", icon: User },
];

export default function Sidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      <div
        className={isOpen ? "sidebar-backdrop open" : "sidebar-backdrop"}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={isOpen ? "sidebar open" : "sidebar"}>
        <div
          className="sidebar-brand"
          style={{ justifyContent: "space-between" }}
        >
          <Link
            to="/dashboard"
            onClick={onClose}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "inherit",
            }}
          >
            <span className="sidebar-brand-icon">
              <FileSearch size={18} />
            </span>
            <span>PaperAnalyzer</span>
          </Link>
          <button
            type="button"
            className="topbar-menu-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Student dashboard navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

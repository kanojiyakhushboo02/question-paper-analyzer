import { Menu } from "lucide-react";

export default function Topbar({ title, user, onMenuToggle }) {
  const initials = (user?.name || "S")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>
        <h2 className="topbar-title">{title}</h2>
      </div>

      <div className="topbar-user">
        <div className="topbar-avatar" aria-hidden="true">
          {initials || "S"}
        </div>
        <div className="topbar-user-info">
          <span className="topbar-user-name">{user?.name || "Student"}</span>
          <span className="topbar-user-email">{user?.email || ""}</span>
        </div>
      </div>
    </header>
  );
}

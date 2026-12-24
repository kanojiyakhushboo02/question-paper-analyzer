import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FileSearch, Menu, X } from "lucide-react";
import Button from "./Button.jsx";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact Us" },
  { to: "/faq", label: "FAQ Assistant" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="navbar-logo-icon">
            <FileSearch size={20} />
          </span>
          PaperAnalyzer
        </Link>

        <button
          className="navbar-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={menuOpen ? "navbar-menu open" : "navbar-menu"}>
          <nav className="navbar-links">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={closeMenu}
                className={({ isActive }) =>
                  isActive ? "navbar-link active" : "navbar-link"
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="navbar-actions">
            <Button to="/login" variant="secondary" onClick={closeMenu}>
              Login
            </Button>
            <Button to="/signup" onClick={closeMenu}>
              Sign Up
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
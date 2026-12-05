import { Link, Outlet, useLocation } from "react-router-dom";
import { FileSearch } from "lucide-react";

export default function AuthLayout() {
  const { pathname } = useLocation();
  const wide = pathname === "/signup";

  return (
    <div className="auth-layout">
      <div className={wide ? "auth-box wide" : "auth-box"}>
        <Link to="/" className="auth-logo">
          <span className="auth-logo-icon">
            <FileSearch size={20} />
          </span>
          PaperAnalyzer
        </Link>

        <div className="card auth-card">
          <Outlet />
        </div>

        <Link to="/" className="auth-back">
          &larr; Back to Home
        </Link>
      </div>
    </div>
  );
}
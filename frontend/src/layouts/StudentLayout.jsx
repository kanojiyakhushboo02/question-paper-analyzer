import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Sidebar from "../components/Sidebar.jsx";
import Topbar from "../components/Topbar.jsx";

const routeTitles = {
  "/dashboard": "Dashboard",
  "/upload": "Upload Papers",
  "/papers": "Uploaded Papers",
  "/analyze": "Analyze Questions",
  "/faq-assistant": "FAQ Assistant",
  "/profile": "Profile",
};

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pageTitle = routeTitles[location.pathname] || "Student Portal";

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="student-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />
      <div className="student-main">
        <Topbar
          title={pageTitle}
          user={user}
          onMenuToggle={() => setSidebarOpen((prev) => !prev)}
        />
        <main className="student-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

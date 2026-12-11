
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Sidebar.css";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      closeMenu();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      {/* Mobile topbar */}
      <header className="mobile-topbar">
        <button
          type="button"
          className="hamburger-button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open sidebar"
          aria-expanded={menuOpen}
        >
          ☰
        </button>

        <h2>SemPrep</h2>
      </header>

      {/* Overlay */}
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMenu}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        {/* Close button */}
        <button
          type="button"
          className="sidebar-close-button"
          onClick={closeMenu}
          aria-label="Close sidebar"
        >
          ✕
        </button>

        {/* Logo */}
        <div className="sidebar-logo">
          <h2>SemPrep</h2>
          <p>{isAdmin ? "Admin Panel" : "Student Portal"}</p>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <p className="sidebar-heading">
            {isAdmin ? "ADMIN MENU" : "MENU"}
          </p>

          {isAdmin ? (
            <>
              <NavLink
                to="/admin"
                end
                className="sidebar-link"
                onClick={closeMenu}
              >
                <span>⌂</span>
                Admin Dashboard
              </NavLink>

              <NavLink
                to="/admin/add-video"
                className="sidebar-link"
                onClick={closeMenu}
              >
                <span>▶</span>
                Add Videos
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/dashboard"
                end
                className="sidebar-link"
                onClick={closeMenu}
              >
                <span>⌂</span>
                Dashboard
              </NavLink>

              <NavLink
                to="/dashboard/subjects"
                className="sidebar-link"
                onClick={closeMenu}
              >
                <span>▤</span>
                My Subjects
              </NavLink>

              <NavLink
                to="/dashboard/notes"
                className="sidebar-link"
                onClick={closeMenu}
              >
                <span>▧</span>
                Notes
              </NavLink>

              <NavLink
                to="/dashboard/pyqs"
                className="sidebar-link"
                onClick={closeMenu}
              >
                <span>▣</span>
                Previous Year Questions
              </NavLink>

              <NavLink
                to="/dashboard/community"
                className="sidebar-link"
                onClick={closeMenu}
              >
                <span>♧</span>
                Community
              </NavLink>
            </>
          )}
        </nav>

        {/* Account section */}
        <div className="sidebar-bottom">
          <p className="sidebar-heading">ACCOUNT</p>

          {!isAdmin && (
            <NavLink
              to="/dashboard/about"
              className="sidebar-link"
              onClick={closeMenu}
            >
              <span>✦</span>
              Made by
            </NavLink>
          )}

          <button
            type="button"
            className="sidebar-link sidebar-logout"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

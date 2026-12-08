import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { customer, role, token, logout } = useAuth();
  const navigate = useNavigate();
  const customerName = customer?.name?.trim() || customer?.email || "";
  const initials = customerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/");
  }

  function getNavLinkClass({ isActive }) {
    return `nav-link${isActive ? " is-active" : ""}`;
  }

  return (
    <header className="site-header">
      <nav className="navbar page-container" aria-label="Main navigation">
        <NavLink
          className="brand"
          to="/"
          aria-label="SwiftParcel home"
          onClick={closeMenu}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" focusable="false">
              <path d="m5.5 10.5 10.5 5.7 10.5-5.7M16 16.2v10.3M10.7 7.7l10.6 5.8" />
              <path d="M5.5 10.5 16 5l10.5 5.5v11L16 27l-10.5-5.5z" />
            </svg>
          </span>
          <span className="brand-name">
            Swift<span>Parcel</span>
          </span>
        </NavLink>

        <button
          className={`mobile-menu-toggle${isMenuOpen ? " is-open" : ""}`}
          type="button"
          aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
          <span />
        </button>

        <div
          className={`nav-content${isMenuOpen ? " is-open" : ""}`}
          id="primary-navigation"
        >
          <div className="nav-links">
            <NavLink
              to="/"
              end
              className={getNavLinkClass}
              onClick={closeMenu}
            >
              Home / Login
            </NavLink>
            {token && role === "customer" && (
              <>
                <NavLink
                  to="/book"
                  className={getNavLinkClass}
                  onClick={closeMenu}
                >
                  Book Parcel
                </NavLink>
                <NavLink
                  to="/my-parcels"
                  className={getNavLinkClass}
                  onClick={closeMenu}
                >
                  My Parcels
                </NavLink>
              </>
            )}
            {token && role === "agent" && (
              <NavLink
                to="/agent"
                className={getNavLinkClass}
                onClick={closeMenu}
              >
                Agent Panel
              </NavLink>
            )}
          </div>

          {token && (
            <div className="nav-account">
              <span className="account-avatar" aria-hidden="true">
                {initials || "SP"}
              </span>
              <span className="account-details">
                <span className="nav-greeting">{customerName}</span>
                <span className="account-role">
                  {role === "agent" ? "Delivery agent" : "Customer account"}
                </span>
              </span>
              <button
                className="button button-outline button-small logout-button"
                type="button"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

export default NavBar;

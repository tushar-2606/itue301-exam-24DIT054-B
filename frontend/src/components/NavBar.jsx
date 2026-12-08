import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { customer, role, token, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="site-header">
      <nav className="navbar page-container" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="SwiftParcel home">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <span>SwiftParcel</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home / Login</Link>
          {token && role === "customer" && (
            <>
              <Link to="/book">Book Parcel</Link>
              <Link to="/my-parcels">My Parcels</Link>
            </>
          )}
          {token && role === "agent" && <Link to="/agent">Agent Panel</Link>}
        </div>

        {token && (
          <div className="nav-account">
            <span className="nav-greeting">
              {customer?.name || customer?.email}
            </span>
            <button className="button button-outline button-small" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}

export default NavBar;

import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [error, setError] = useState("");
  const { login, token, role: authenticatedRole } = useAuth();
  const navigate = useNavigate();

  if (token) {
    return (
      <Navigate
        to={authenticatedRole === "agent" ? "/agent" : "/book"}
        replace
      />
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Enter an email and password to continue.");
      return;
    }

    const name = email.split("@")[0].replace(/[._-]/g, " ");
    login({ name, email }, `demo-${role}-token`, role);
    navigate(role === "agent" ? "/agent" : "/book");
  }

  return (
    <main className="login-layout page-container">
      <section className="login-intro">
        <p className="eyebrow eyebrow-light">Courier management, made simple</p>
        <h1>Every delivery, on the right track.</h1>
        <p>
          Book shipments, follow parcel progress, and keep your delivery
          operations moving from one clear dashboard.
        </p>
        <div className="login-highlight">
          <span className="highlight-icon" aria-hidden="true">
            →
          </span>
          <span>Reliable parcel delivery starts here.</span>
        </div>
      </section>

      <section className="login-card">
        <div className="section-heading">
          <p className="eyebrow">Welcome to SwiftParcel</p>
          <h2>Sign in</h2>
          <p>Use any email and password for this local demo.</p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Email address</span>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>Sign in as</span>
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="customer">Customer</option>
              <option value="agent">Delivery agent</option>
            </select>
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button button-primary button-full" type="submit">
            Sign in
          </button>
        </form>

        <p className="demo-note">
          Demo only — credentials are not sent to a server.
        </p>
      </section>
    </main>
  );
}

export default LoginPage;

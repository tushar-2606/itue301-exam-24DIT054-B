import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login, token, role: authenticatedRole } = useAuth();
  const navigate = useNavigate();

  if (token) {
    return (
      <Navigate
        to={authenticatedRole === "agent" ? "/agent" : "/my-parcels"}
        replace
      />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    const apiBaseUrl = import.meta.env.VITE_API_URL;

    if (!apiBaseUrl) {
      setError("Login service is not configured. Please contact support.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(
        `${apiBaseUrl.replace(/\/+$/, "")}/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        }
      );

      let result;

      try {
        result = await response.json();
      } catch {
        setError("The server returned an invalid response. Please try again.");
        return;
      }

      if (!response.ok || result.success !== true) {
        setError(result.message || "Unable to sign in. Please try again.");
        return;
      }

      const customer = result.data?.customer;
      const authToken = result.data?.token;

      if (
        typeof authToken !== "string" ||
        !customer ||
        !["customer", "agent"].includes(customer.role)
      ) {
        setError("The login response did not contain a supported account.");
        return;
      }

      login(customer, authToken, customer.role);
      navigate(customer.role === "agent" ? "/agent" : "/my-parcels");
    } catch {
      setError("Unable to reach the server. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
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
          <p>Sign in with your SwiftParcel account.</p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Email address</span>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              disabled={isLoading}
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
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              disabled={isLoading}
              required
            />
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button
            className="button button-primary button-full"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="demo-note">
          Sign in with your registered SwiftParcel credentials.
        </p>
      </section>
    </main>
  );
}

export default LoginPage;

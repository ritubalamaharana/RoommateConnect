import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { homeFor } from "../routes/roleHome";
import { login, logout } from "../api/auth";
import { setLoggedInUser } from "../data/currentUser";
import PasswordInput from "../components/PasswordInput";
import "./Auth.css";

// The account decides which dashboard opens
const categoryOf = (roles) =>
  roles.includes("ADMIN") ? "admin" : roles.includes("OWNER") ? "owner" : "seeker";

export default function Login({ adminOnly = false }) {
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(form.email.trim(), form.password);
      const category = categoryOf(user.roles);

      // Admins use only the admin page, and nobody else can use it
      if (adminOnly !== (category === "admin")) {
        await logout();
        setError(adminOnly ? "This account is not an admin." : "Email or password is incorrect.");
        return;
      }

      setLoggedInUser({ name: user.fullName, email: user.email, category });
      navigate(category === "seeker" && from?.startsWith("/dashboard") ? from : homeFor(category));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="form-title">{adminOnly ? "Admin login" : "Welcome back"}</h1>
      <p className="form-sub">{adminOnly ? "Staff access only." : "Your next move is waiting."}</p>
      {from && <div className="form-error">Please log in to continue.</div>}

      <form onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" placeholder="you@example.com"
            value={form.email} onChange={handleChange} required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput id="password" name="password" placeholder="At least 8 characters"
            value={form.password} onChange={handleChange} required />
        </div>

        {!adminOnly && (
          <div className="forgot-row">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
        )}

        <button type="submit" className="auth-btn" disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>

      {!adminOnly && (
        <p className="form-switch">
          New to RoomMate Connect? <Link to="/register">Create an account</Link>
        </p>
      )}
    </>
  );
}

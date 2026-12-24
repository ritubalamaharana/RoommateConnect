import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { User, Building2 } from "lucide-react";
import { homeFor } from "../routes/roleHome";
import { login, logout } from "../api/auth";
import { setLoggedInUser } from "../data/currentUser";
import PasswordInput from "../components/PasswordInput";
import "./Auth.css";

const roles = [
  { key: "seeker", label: "User", icon: User, sub: "Your next move is waiting." },
  { key: "owner", label: "Owner", icon: Building2, sub: "Manage your listings, inquiries and visits." },
];

const adminRole = { key: "admin", label: "Admin", sub: "Staff access only." };

export default function Login({ adminOnly = false }) {
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [role, setRole] = useState(adminOnly ? "admin" : "seeker");
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const current = adminOnly ? adminRole : roles.find((r) => r.key === role);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const chooseRole = (key) => {
    setRole(key);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(form.email.trim(), form.password);
      const allowed = { seeker: ["SEEKER", "TENANT"], owner: ["OWNER"], admin: ["ADMIN"] };
      if (!allowed[role].some((r) => user.roles.includes(r))) {
        await logout();
        setError(adminOnly ? "This is not an admin account." : `This account cannot log in as ${current.label}. Choose another tab.`);
        return;
      }
      setLoggedInUser({ name: user.fullName, email: user.email, category: role });
      navigate(role === "seeker" && from?.startsWith("/dashboard") ? from : homeFor(role));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="form-title">{adminOnly ? "Admin login" : "Welcome back"}</h1>
      <p className="form-sub">{current.sub}</p>
      {from && <div className="form-error">Please log in to continue.</div>}

      {!adminOnly && (
        <div className="role-tabs" role="tablist" aria-label="Log in as" style={{ gridTemplateColumns: "1fr 1fr" }}>
          {roles.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={role === key}
              className={"role-tab" + (role === key ? " active" : "")}
              onClick={() => chooseRole(key)}
            >
              <Icon size={16} strokeWidth={2} /> {label}
            </button>
          ))}
        </div>
      )}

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
          {busy ? "Logging in..." : `Log in as ${current.label}`}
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
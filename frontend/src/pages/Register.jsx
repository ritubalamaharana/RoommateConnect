import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth";
import PasswordInput from "../components/PasswordInput";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "", category: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      return setError("Password must contain at least one letter and one number.");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    if (!form.category) return setError("Please select an account category.");

    setError("");
    setBusy(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.category.toUpperCase(),
      });
      navigate("/verify-email", { state: { email: form.email.trim() } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="form-title">Create your account</h1>
      <p className="form-sub">Start finding people and places that fit.</p>

      <form onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" name="fullName" type="text" placeholder="Enter your full name"
            value={form.fullName} onChange={handleChange} required />
        </div>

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

        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <PasswordInput id="confirm" name="confirm" placeholder="Re-enter your password"
            value={form.confirm} onChange={handleChange} required />
        </div>

        <div className="field">
          <label htmlFor="category">Account category</label>
          <select id="category" name="category" value={form.category} onChange={handleChange} required>
            <option value="">Select a category</option>
            <option value="seeker">Looking for a room or roommate</option>
            <option value="owner">Property owner</option>
          </select>
        </div>

        <button type="submit" className="auth-btn" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="form-switch">
        Already a member? <Link to="/login">Log in</Link>
      </p>
    </>
  );
}
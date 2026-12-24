import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import PasswordInput from "../components/PasswordInput";
import "./Auth.css";

export default function ForgotPassword() {
  const token = useSearchParams()[0].get("token");
  const [value, setValue] = useState("");
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setDone("");
    setBusy(true);
    try {
      if (token) {
        await api("/auth/reset-password", { method: "POST", body: { token, password: value } });
        setDone("Password changed. You can log in now.");
      } else {
        await api("/auth/forgot-password", { method: "POST", body: { email: value } });
        setDone("Reset link sent. Check your inbox and spam folder.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="form-title">{token ? "Set a new password" : "Reset your password"}</h1>
      <p className="form-sub">
        {token ? "Use at least 8 characters with a letter and a number." : "We’ll email you a reset link."}
      </p>
      <form onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        {done && <div className="form-success">{done}</div>}
        <div className="field">
          <label htmlFor="value">{token ? "New password" : "Email address"}</label>
          {token ? (
            <PasswordInput id="value" value={value} onChange={(e) => setValue(e.target.value)} required />
          ) : (
            <input id="value" type="email" value={value} onChange={(e) => setValue(e.target.value)} required />
          )}
        </div>
        <button type="submit" className="auth-btn" disabled={busy}>
          {busy ? "Please wait..." : token ? "Change password" : "Send reset link"}
        </button>
      </form>
      <p className="form-switch"><Link to="/login">Back to login</Link></p>
    </>
  );
}
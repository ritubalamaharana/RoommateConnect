import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import "./Auth.css";

export default function VerifyEmail() {
  const token = useSearchParams()[0].get("token");
  const [email, setEmail] = useState(useLocation().state?.email || "");
  const [message, setMessage] = useState("");

  const call = (path, body, ok) =>
    api(path, { method: "POST", body })
      .then(() => setMessage(ok))
      .catch((e) => setMessage(e.message));

  return (
    <>
      <h1 className="form-title">Verify your email</h1>
      <p className="form-sub">
        {token ? "Click the button to confirm your email." : "Check your inbox and spam folder for the link."}
      </p>
      {message && <div className="form-success">{message}</div>}

      {token && (
        <button type="button" className="auth-btn"
          onClick={() => call("/auth/verify-email", { token }, "Email verified. You can log in now.")}>
          Verify
        </button>
      )}

      <form style={{ marginTop: 24 }}
        onSubmit={(e) => {
          e.preventDefault();
          call("/auth/resend-verification", { email }, "If your account needs it, a new link has been sent.");
        }}>
        <div className="field">
          <label htmlFor="email">Didn’t get the email?</label>
          <input id="email" type="email" placeholder="you@example.com" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <button type="submit" className="auth-btn">Resend link</button>
      </form>
      <p className="form-switch"><Link to="/login">Back to login</Link></p>
    </>
  );
}
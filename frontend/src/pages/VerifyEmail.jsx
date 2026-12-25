import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import "./Auth.css";

export default function VerifyEmail() {
  const token = useSearchParams()[0].get("token");
  const [email, setEmail] = useState(useLocation().state?.email || "");
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const call = async (path, body, done) => {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await api(path, { method: "POST", body });
      done();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  if (verified)
    return (
      <>
        <h1 className="form-title">Email verified ✓</h1>
        <p className="form-sub">Your account is ready. You can log in now.</p>
        <Link to="/login" className="auth-btn"
          style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
          Go to login
        </Link>
      </>
    );

  // The resend form is needed only without a link, or when the link failed
  const showResend = !token || error;

  return (
    <>
      <h1 className="form-title">Verify your email</h1>
      <p className="form-sub">
        {token ? "Click the button to confirm your email." : "Check your inbox and spam folder for the link."}
      </p>
      {message && <div className="form-success">{message}</div>}
      {error && <p role="alert" style={{ color: "#d92d20" }}>{error}</p>}

      {token && (
        <button type="button" className="auth-btn" disabled={busy}
          onClick={() => call("/auth/verify-email", { token }, () => setVerified(true))}>
          Verify
        </button>
      )}

      {showResend && (
        <form style={{ marginTop: 24 }}
          onSubmit={(e) => {
            e.preventDefault();
            call("/auth/resend-verification", { email },
              () => setMessage("If your account needs it, a new link has been sent."));
          }}>
          <div className="field">
            <label htmlFor="email">Didn’t get the email?</label>
            <input id="email" type="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <button type="submit" className="auth-btn" disabled={busy}>Resend link</button>
        </form>
      )}
      <p className="form-switch"><Link to="/login">Back to login</Link></p>
    </>
  );
}

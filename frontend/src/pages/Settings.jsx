import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UserRound, ShieldCheck, Eye, Palette, TriangleAlert, Sun, Moon, Monitor } from "lucide-react";
import { api } from "../api/client";
import { logout } from "../api/auth";
import { useLoad } from "../api/useLoad";
import { saveCurrentUser } from "../data/currentUser";
import { applyTheme, getTheme } from "../theme";
import PasswordInput from "../components/PasswordInput";
import PhotoUpload from "../components/PhotoUpload";
import BlockedUsers from "../components/BlockedUsers";
import "./Settings.css";

const profileKeys = [
  "occupation", "bio", "preferredCity", "preferredLocality", "monthlyBudgetMin",
  "monthlyBudgetMax", "moveInDate", "accommodationType", "profileVisibility", "showInRecommendations",
];

const themes = [
  ["light", "Light", Sun],
  ["dark", "Dark", Moon],
  ["system", "System", Monitor],
];

function Card({ title, text, danger, children }) {
  return (
    <section className={"sx-card" + (danger ? " sx-card--danger" : "")}>
      <header>
        <h2>{title}</h2>
        <p>{text}</p>
      </header>
      {children}
    </section>
  );
}

function Row({ title, text, children }) {
  return (
    <div className="sx-row">
      <div>
        <strong>{title}</strong>
        {text && <small>{text}</small>}
      </div>
      {children}
    </div>
  );
}

const visibilityOptions = [
  ["MEMBERS", "All members", "Any logged-in member can see your profile."],
  ["CONNECTIONS_ONLY", "Connections only", "Only people you have connected with."],
  ["HIDDEN", "Hidden", "No one else can open your profile."],
];

function Privacy({ run }) {
  const { data, error, reload } = useLoad("/profiles/me");
  const [saved, setSaved] = useState(false);

  const update = (changes) => {
    setSaved(false);
    run(async () => {
      const body = Object.fromEntries(profileKeys.map((k) => [k, data[k]]));
      await api("/profiles/me", { method: "PUT", body: { ...body, ...changes } });
      await reload();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <Card title="Privacy" text="Control who can find you.">
      {error && <p className="sx-empty">{error}</p>}
      {saved && <div className="sx-note sx-note--ok" role="status">✓ Saved</div>}
      {data && (
        <>
          <strong className="sx-label">Profile visibility</strong>
          <div className="sx-options">
            {visibilityOptions.map(([value, title, text]) => {
              const on = (data.profileVisibility || "MEMBERS") === value;
              return (
                <label key={value} className={"sx-option" + (on ? " on" : "")}>
                  <input type="radio" name="visibility" checked={on}
                    onChange={() => update({ profileVisibility: value })} />
                  <span>
                    <strong>{title}</strong>
                    <small>{text}</small>
                  </span>
                </label>
              );
            })}
          </div>
          <Row title="Show me in matches" text="Others can see you in their roommate suggestions.">
            <input type="checkbox" role="switch" className="sx-switch" aria-label="Show me in matches"
              checked={!!data.showInRecommendations}
              onChange={(e) => update({ showInRecommendations: e.target.checked })} />
          </Row>
        </>
      )}
    </Card>
  );
}

export default function Settings() {
  const { data: me, error, reload } = useLoad("/auth/me");
  const [section, setSection] = useState("account");
  const [theme, setTheme] = useState(getTheme);
  const [note, setNote] = useState(null);
  const [nameSaved, setNameSaved] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const navigate = useNavigate();
  const isUser = useLocation().pathname.startsWith("/dashboard");

  const sections = [
    ["account", "Account", UserRound],
    ["security", "Security", ShieldCheck],
    ...(isUser ? [["privacy", "Privacy", Eye]] : []),
    ["appearance", "Appearance", Palette],
    ["danger", "Deactivate", TriangleAlert],
  ];

  const run = async (action, success) => {
    setNote(null);
    try {
      await action();
      if (success) setNote({ ok: true, text: success });
    } catch (e) {
      setNote({ ok: false, text: e.message });
    }
  };

  const signOut = () => logout().then(() => navigate("/login"));

  const saveName = (e) => {
    e.preventDefault();
    const fullName = e.target.fullName.value.trim();
    run(async () => {
      await api("/account/name", { method: "PATCH", body: { fullName } });
      saveCurrentUser({ name: fullName });
      await reload();
      setNameSaved(true);
      setTimeout(() => setNameSaved(false), 2500);
    });
  };

  const sendVerification = () =>
    run(async () => {
      await api("/auth/resend-verification", { method: "POST", body: { email: me.email } });
      setLinkSent(true);
    }, "Verification link sent. Check your inbox and spam folder.");

  const changePassword = (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirm } = e.target;
    if (newPassword.value !== confirm.value)
      return setNote({ ok: false, text: "New passwords do not match." });
    if (newPassword.value === currentPassword.value)
      return setNote({ ok: false, text: "New password cannot be the same as your current password." });
    run(async () => {
      await api("/account/password", {
        method: "PATCH",
        body: { currentPassword: currentPassword.value, newPassword: newPassword.value },
      });
      alert("Password changed. Please log in again.");
      await signOut();
    });
  };

  const logoutEverywhere = () => {
    if (!window.confirm("Log out from all devices?")) return;
    run(async () => {
      await api("/account/logout-all", { method: "POST" });
      await signOut();
    });
  };

  const deactivate = (e) => {
    e.preventDefault();
    const password = e.target.password.value;
    if (!window.confirm("Deactivate your account? Only an admin can reactivate it.")) return;
    run(async () => {
      await api("/account/deactivate", { method: "POST", body: { password } });
      await signOut();
    });
  };

  const passwordField = (name, label) => (
    <label className="sx-field">
      {label}
      <PasswordInput name={name} required />
    </label>
  );

  return (
    <div className="sx">
      <h1>Settings</h1>
      <p className="sx-sub">Manage your account and preferences.</p>

      <div className="sx-layout">
        <nav className="sx-nav">
          {sections.map(([id, label, Icon]) => (
            <button key={id} type="button" className={section === id ? "on" : ""}
              onClick={() => { setSection(id); setNote(null); }}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>

        <div>
          {error && <div className="sx-note sx-note--bad">{error}</div>}
          {note && (
            <div className={"sx-note " + (note.ok ? "sx-note--ok" : "sx-note--bad")} role="status">
              {note.text}
            </div>
          )}

          {section === "account" && me && (
            <Card title="Account" text="Your basic details.">
              <PhotoUpload userId={me.id} name={me.fullName} />
              <form onSubmit={saveName}>
                <label className="sx-field">
                  Full name
                  <input name="fullName" defaultValue={me.fullName} required />
                </label>
                <div className="sx-actions">
                  <button type="submit" className="sx-btn">
                    {nameSaved ? "✓ Saved" : "Save changes"}
                  </button>
                </div>
              </form>
              <Row title="Email" text={me.email}>
                {me.emailVerified ? (
                  <span className="sx-badge ok">Verified</span>
                ) : (
                  <div className="sx-verify">
                    <span className="sx-badge">Not verified</span>
                    <button type="button" className="sx-btn sx-btn--ghost"
                      onClick={sendVerification} disabled={linkSent}>
                      {linkSent ? "Link sent" : "Verify email"}
                    </button>
                  </div>
                )}
              </Row>
            </Card>
          )}

          {section === "security" && (
            <>
              <Card title="Password" text="Use at least 8 characters with a letter and a number.">
                <form onSubmit={changePassword}>
                  {passwordField("currentPassword", "Current password")}
                  {passwordField("newPassword", "New password")}
                  {passwordField("confirm", "Confirm new password")}
                  <div className="sx-actions">
                    <button type="submit" className="sx-btn">Update password</button>
                  </div>
                </form>
              </Card>
              <Card title="Sessions" text="Signed in somewhere you no longer use?">
                <Row title="Log out from all devices" text="You will need to log in again.">
                  <button type="button" className="sx-btn sx-btn--ghost" onClick={logoutEverywhere}>
                    Log out all
                  </button>
                </Row>
              </Card>
            </>
          )}

          {section === "privacy" && (
            <>
              <Privacy run={run} />
              <BlockedUsers />
            </>
          )}

          {section === "appearance" && (
            <Card title="Appearance" text="Choose how RoomMate Connect looks.">
              <div className="sx-themes">
                {themes.map(([id, label, Icon]) => (
                  <button key={id} type="button" className={theme === id ? "on" : ""}
                    onClick={() => { applyTheme(id); setTheme(id); }}>
                    <Icon size={22} /> {label}
                  </button>
                ))}
              </div>
            </Card>
          )}

          {section === "danger" && (
            <Card danger title="Deactivate account"
              text="You will be logged out and cannot log in until an admin reactivates you.">
              <form onSubmit={deactivate}>
                {passwordField("password", "Enter your password to confirm")}
                <div className="sx-actions">
                  <button type="submit" className="sx-btn sx-btn--danger">Deactivate account</button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

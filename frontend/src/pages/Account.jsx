import { nice, useLoad } from "../api/useLoad";
import "./Staff.css";
import "./Admin.css";

export default function Account() {
  const { data: me, error } = useLoad("/auth/me");

  return (
    <div className="st ad">
      <h1>My profile</h1>
      {error && <div className="st-error">{error}</div>}
      {me && (
        <section className="st-panel">
          {[
            ["Name", me.fullName],
            ["Email", me.email],
            ["Role", nice(me.roles.join(", "))],
            ["Email verified", me.emailVerified ? "Yes" : "No"],
            ["Joined", new Date(me.createdAt).toLocaleDateString("en-IN")],
          ].map(([label, value]) => (
            <div className="st-report" key={label}>
              <strong>{label}</strong>
              <span>{value}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
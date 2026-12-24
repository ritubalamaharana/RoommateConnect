import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Users, Home, Check, Bell } from "lucide-react";
import { nice, money, useLoad } from "../api/useLoad";
import "./Staff.css";
import "./Admin.css";

function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map(([, v]) => v ?? 0));
  return (
    <section className="st-panel">
      <h3>{title}</h3>
      {rows.map(([label, value = 0]) => (
        <div className="bar-row" key={label}>
          <span>{label}</span>
          <div className="bar-track"><span className="bar-fill" style={{ width: `${(value / max) * 100}%` }} /></div>
          <strong>{value}</strong>
        </div>
      ))}
    </section>
  );
}

// New accounts per day for the last 7 days
function Signups({ users }) {
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    // createdAt is stored in UTC without a zone
    const count = users.filter((u) => new Date(u.createdAt + "Z").toDateString() === d.toDateString()).length;
    return { label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), count };
  });
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <section className="st-panel">
      <h3>New users, last 7 days</h3>
      <div className="cols">
        {days.map((d) => (
          <div className="col" key={d.label}>
            <strong>{d.count}</strong>
            <i style={{ height: `${(d.count / max) * 70}%` }} />
            <span>{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function AdminDashboard() {
  const stats = useLoad("/admin/stats");
  const listings = useLoad("/admin/listings?size=50");
  const users = useLoad("/admin/users?size=50");
  const reports = useLoad("/admin/reports?size=50");
  const [params] = useSearchParams();
  const tab = params.get("tab") || "overview";
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const s = stats.data;
  const error = stats.error || listings.error || users.error || reports.error;

  const run = async (source, url) => {
    await source.act(url, "PATCH");
    stats.reload();
  };

  const shownListings = (listings.data?.items ?? []).filter(
    (l) => filter === "ALL" || l.verificationStatus === filter);
  const q = query.trim().toLowerCase();
  const shownUsers = (users.data?.items ?? []).filter((u) =>
    `${u.fullName} ${u.email}`.toLowerCase().includes(q));
  const allReports = reports.data?.items ?? [];

  const cards = [
    ["Total users", s?.users.total, Users],
    ["Total listings", s?.listings.total, Home],
    ["Pending approval", s?.listings.unverified, Check],
    ["Open reports", s?.openReports, Bell],
  ];

  return (
    <div className="st ad">
      <span className="st-eyebrow">Platform operations</span>
      <h1>{tab === "overview" ? "Admin dashboard" : nice(tab).replace(/^./, (c) => c.toUpperCase())}</h1>
      {error && <div className="st-error">{error}</div>}

      {tab === "overview" && (
        <>
          <div className="st-stats">
            {cards.map(([label, value, Icon]) => (
              <div className="st-stat" key={label}>
                <span className="st-stat__icon"><Icon size={22} strokeWidth={1.8} /></span>
                <div><small>{label}</small><strong>{value ?? "-"}</strong></div>
              </div>
            ))}
          </div>
          <div className="charts">
            <Signups users={users.data?.items ?? []} />
            <Bars title="Listing status" rows={[
              ["Pending", s?.listings.unverified],
              ["Approved", s?.listings.verified],
              ["Rejected", s?.listings.rejected],
            ]} />
            <Bars title="User status" rows={[["Active", s?.users.active], ["Suspended", s?.users.suspended]]} />
            <Bars title="Platform activity" rows={[
              ["Visit requests", s?.activity.visitRequests],
              ["Connections", s?.activity.connectionRequests],
              ["Groups", s?.activity.groups],
              ["Messages", s?.activity.messages],
            ]} />
          </div>
        </>
      )}

      {tab === "listings" && (
        <section className="st-panel">
          <div className="st-panel__head">
            <h3>Property moderation</h3>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="ALL">All</option>
              <option value="UNVERIFIED">Pending</option>
              <option value="VERIFIED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          {shownListings.length === 0 && <p className="st-sub">No listings here.</p>}
          {shownListings.map((l) => (
            <div className="st-report" key={l.id}>
              <div>
                <strong>{l.title}</strong>
                <small>{l.owner.fullName} · {l.locality}, {l.city} · {money(l.monthlyRent)} · {l.photoCount} photos</small>
              </div>
              <div className="st-actions">
                {l.verificationStatus === "VERIFIED" && <span className="st-done approved">✓ Approved</span>}
                {l.verificationStatus === "REJECTED" && <span className="st-done rejected">Rejected</span>}
                {l.verificationStatus !== "VERIFIED" && (
                  <button type="button" className="st-approve" onClick={() => run(listings, `/admin/listings/${l.id}/approve`)}>Approve</button>
                )}
                {l.verificationStatus !== "REJECTED" && (
                  <button type="button" className="st-reject" onClick={() => run(listings, `/admin/listings/${l.id}/reject`)}>Reject</button>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === "users" && (
        <section className="st-panel">
          <div className="st-panel__head">
            <h3>All users</h3>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or email" />
          </div>
          {shownUsers.map((u) => (
            <div className="st-report" key={u.id}>
              <div>
                <strong>{u.fullName}</strong>
                <small>{u.email} · {nice(u.roles.join(", "))} · {nice(u.accountStatus)}</small>
              </div>
              {!u.roles.includes("ADMIN") && (
                <div className="st-actions">
                  <button type="button" className="st-reject"
                    onClick={() => run(users, `/admin/users/${u.id}/${u.accountStatus === "ACTIVE" ? "suspend" : "reactivate"}`)}>
                    {u.accountStatus === "ACTIVE" ? "Suspend" : "Reactivate"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {tab === "reports" && (
        <section className="st-panel">
          {allReports.length === 0 && <p className="st-sub">No reports yet.</p>}
          {allReports.map((r) => (
            <div className="st-report" key={r.id}>
              <div>
                <strong>{nice(r.reason)}: {r.property?.title || r.reportedUser?.fullName}</strong>
                <small>By {r.reporter.fullName} · {r.description || "No description"}</small>
              </div>
              <div className="st-actions">
                {r.status === "OPEN" ? (
                  <>
                    <button type="button" className="st-approve" onClick={() => run(reports, `/admin/reports/${r.id}/resolve`)}>Resolve</button>
                    <button type="button" className="st-reject" onClick={() => run(reports, `/admin/reports/${r.id}/dismiss`)}>Dismiss</button>
                  </>
                ) : (
                  <span className="st-done approved">{nice(r.status)}</span>
                )}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
import { Link } from "react-router-dom";
import { Search, Users, UserCheck, MessageSquare, CalendarDays, ChevronRight } from "lucide-react";
import { useCurrentUser } from "../data/currentUser";
import { money, useLoad } from "../api/useLoad";
import fallback from "../assets/images/home1.jpg";
import "./Dashboard.css";
import "./DashboardExtra.css";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const todayLabel = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }).toUpperCase();

function Initial({ name }) {
  return <span className="dv-initial">{name.trim().charAt(0).toUpperCase()}</span>;
}

function Panel({ title, to, linkText = "View all", children }) {
  return (
    <section className="panel">
      <div className="panel__head">
        <h3>{title}</h3>
        {to && (
          <Link to={to} className="panel__link">
            {linkText} <ChevronRight size={15} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard() {
  const user = useCurrentUser();
  const matches = useLoad("/matches/recommendations?size=3");
  const homes = useLoad("/properties?size=3");
  const chats = useLoad("/conversations");
  const requests = useLoad("/connections/received?status=PENDING");
  const connections = useLoad("/connections");
  const visits = useLoad("/visits/my-requests");

  const unread = (chats.data ?? []).reduce((total, c) => total + c.unreadCount, 0);
  const upcoming = (visits.data ?? [])
    .filter((v) => ["PENDING", "ACCEPTED", "RESCHEDULED"].includes(v.status))
    .filter((v) => new Date(v.proposedDateTime) > new Date())
    .sort((a, b) => a.proposedDateTime.localeCompare(b.proposedDateTime));

  const nextVisit = upcoming[0]
    ? new Date(upcoming[0].proposedDateTime).toLocaleString("en-IN", {
        day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
      })
    : "Nothing planned";

  const stats = [
    { label: "Matches", value: matches.data?.totalItems, note: "For your preferences", icon: Users, to: "/dashboard/find-roommates" },
    { label: "Connections", value: connections.data?.length, note: `${requests.data?.length ?? 0} pending`, icon: UserCheck, to: "/dashboard/find-roommates" },
    { label: "Unread messages", value: chats.data ? unread : undefined, note: "In your chats", icon: MessageSquare, to: "/dashboard/messages" },
    { label: "Upcoming visits", value: visits.data ? upcoming.length : undefined, note: nextVisit, icon: CalendarDays, to: "/dashboard/visits" },
  ];

  const respond = (id, action) =>
    requests.act(`/connections/${id}/${action}`, "PATCH").then(connections.reload);

  return (
    <div className="ov">
      <div className="ov__top">
        <div>
          <span className="ov__date">{todayLabel()}</span>
          <h1>{greeting()}, {user.name.split(" ")[0]}.</h1>
          <p>Here’s what’s happening with your search.</p>
        </div>
        <Link to="/dashboard/find-roommates" className="ov__cta">
          <Search size={17} /> Find matches
        </Link>
      </div>

      <div className="stats">
        {stats.map(({ label, value, note, icon: Icon, to }) => (
          <Link className="stat" key={label} to={to}>
            <span className="stat__icon"><Icon size={22} strokeWidth={1.8} /></span>
            <div>
              <small>{label}</small>
              <strong>{value ?? "–"}</strong>
              <em>{note}</em>
            </div>
          </Link>
        ))}
      </div>

      <div className="ov__grid">
        <div className="ov__col">
          <Panel title="Top roommate matches" to="/dashboard/find-roommates">
            {matches.data?.items.length === 0 && <p className="dv-empty">No matches yet.</p>}
            {matches.error && (
              <p className="dv-empty">
                {matches.error} <Link to="/dashboard/profile">Complete your profile</Link>
              </p>
            )}
            {matches.data?.items.map((m) => (
              <div className="row" key={m.userId}>
                <Initial name={m.fullName} />
                <div className="row__info">
                  <strong>{m.fullName}</strong>
                  <small>{m.preferredLocality || m.preferredCity}</small>
                </div>
                <div className="pct"><b>{Math.round(m.compatibilityScore)}%</b><small>match</small></div>
                <Link to="/dashboard/find-roommates" className="btn-outline">View</Link>
              </div>
            ))}
          </Panel>

          <Panel title="Homes" to="/dashboard/explore-homes">
            {homes.data?.items.length === 0 && <p className="dv-empty">No homes listed yet.</p>}
            {homes.data?.items.map((h) => (
              <div className="row" key={h.id}>
                <img className="thumb" src={h.coverImageUrl || fallback} alt={h.title} />
                <div className="row__info">
                  <strong>{h.title}</strong>
                  <small>{h.locality}, {h.city}</small>
                </div>
                <div className="price">{money(h.monthlyRent)}<small>/ month</small></div>
                <Link to="/dashboard/explore-homes" className="btn-outline">View</Link>
              </div>
            ))}
          </Panel>
        </div>

        <div className="ov__col">
          <Panel title="Recent messages" to="/dashboard/messages" linkText="See all">
            {chats.data?.length === 0 && <p className="dv-empty">No messages yet.</p>}
            {chats.data?.slice(0, 3).map((c) => (
              <Link className="row row--msg" key={c.id} to={`/dashboard/messages?c=${c.id}`}>
                <Initial name={c.title} />
                <div className="row__info">
                  <strong>{c.title}</strong>
                  <small>{c.lastMessage?.content ?? "Say hello"}</small>
                </div>
                {c.unreadCount > 0 && <div className="msg-meta"><i /></div>}
              </Link>
            ))}
          </Panel>

          <Panel title="Connection requests">
            {requests.error && <p className="dv-empty">{requests.error}</p>}
            {requests.data?.length === 0 && <p className="dv-empty">No new requests.</p>}
            {requests.data?.map((r) => (
              <div className="dv-request" key={r.id}>
                <div className="row row--msg">
                  <Initial name={r.sender.fullName} />
                  <div className="row__info"><strong>{r.sender.fullName}</strong></div>
                </div>
                <div className="req-actions">
                  <button type="button" className="req-accept" onClick={() => respond(r.id, "accept")}>Accept</button>
                  <button type="button" className="req-decline" onClick={() => respond(r.id, "reject")}>Decline</button>
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </div>
  );
}
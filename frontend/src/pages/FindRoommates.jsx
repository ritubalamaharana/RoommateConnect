import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, CalendarDays, UserPlus, Clock, Check } from "lucide-react";
import { api } from "../api/client";
import { money, nice, useLoad } from "../api/useLoad";
import Avatar from "../components/Avatar";
import MyConnections from "../components/MyConnections";
import "./Panel.css";
import "../components/RoommateCard.css";
import "./FindRoommates.css";

const rooms = ["PRIVATE_ROOM", "SHARED_ROOM", "ENTIRE_FLAT", "ANY"];

export default function FindRoommates() {
  const navigate = useNavigate();
  const { data, error } = useLoad("/matches/recommendations?size=20");
  const [where, setWhere] = useState("");
  const [moveIn, setMoveIn] = useState("");
  const [types, setTypes] = useState([]);
  const [sort, setSort] = useState("match");
  const received = useLoad("/connections/received?status=PENDING");
  const sent = useLoad("/connections/sent");
  const accepted = useLoad("/connections");
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  const requests = received.data ?? [];

  const refresh = () => Promise.all([received.reload(), sent.reload(), accepted.reload()]);

  const run = async (id, url, method, body) => {
    setBusyId(id);
    setActionError("");
    try {
      await api(url, { method, body });
    } catch (e) {
      setActionError(e.message);
    }
    await refresh();
    setBusyId(null);
  };

  const respond = (request, action) =>
    run(request.sender.id, `/connections/${request.id}/${action}`, "PATCH");

  // What to show at the bottom of a person's card
  const connectionButton = (userId) => {
    const isConnected = (accepted.data ?? []).some(
      (c) => c.sender.id === userId || c.receiver.id === userId
    );
    if (isConnected) return <span className="fr-status ok"><Check size={16} /> Connected</span>;

    const incoming = requests.find((c) => c.sender.id === userId);
    if (incoming)
      return (
        <div className="fr-actions">
          <button type="button" className="fr-btn" disabled={busyId === userId}
            onClick={() => respond(incoming, "accept")}>Accept</button>
          <button type="button" className="fr-btn fr-btn--ghost" disabled={busyId === userId}
            onClick={() => respond(incoming, "reject")}>Decline</button>
        </div>
      );

    const mine = (sent.data ?? []).find((c) => c.receiver.id === userId);
    if (mine?.status === "PENDING")
      return <span className="fr-status"><Clock size={16} /> Request sent</span>;
    if (mine?.status === "REJECTED")
      return <span className="fr-status">Request declined</span>;

    return (
      <button type="button" className="fr-btn" disabled={busyId === userId}
        onClick={() => run(userId, "/connections", "POST", { receiverId: userId })}>
        <UserPlus size={16} /> {busyId === userId ? "Sending..." : "Connect"}
      </button>
    );
  };

  // Clicking anywhere on a card opens the profile; buttons and links keep their own action
  const openProfile = (e, userId) => {
    if (!e.target.closest("button, a")) navigate(`/dashboard/people/${userId}`);
  };

  const q = where.trim().toLowerCase();
  const list = (data?.items ?? []).filter(
    (p) =>
      `${p.preferredLocality ?? ""} ${p.preferredCity}`.toLowerCase().includes(q) &&
      (!moveIn || p.moveInDate <= moveIn) &&
      (!types.length || types.includes(p.accommodationType))
  );
  if (sort === "budget") list.sort((a, b) => a.monthlyBudgetMin - b.monthlyBudgetMin);

  const toggle = (t) =>
    setTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  return (
    <div className="pg">
      <span className="pg-eyebrow">Discover people</span>
      <h1>Find your ideal roommate</h1>
      <p className="pg-sub">People ranked by how well they fit your lifestyle and move.</p>

      <form className="pg-search" onSubmit={(e) => e.preventDefault()}>
        <label className="pg-field">
          <Search size={19} />
          <span>
            <small>Location</small>
            <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="City or area" />
          </span>
        </label>
        <label className="pg-field">
          <CalendarDays size={19} />
          <span>
            <small>Move-in by</small>
            <input type="date" value={moveIn} onChange={(e) => setMoveIn(e.target.value)} />
          </span>
        </label>
        <button type="submit" className="pg-submit">Search matches</button>
      </form>

      {actionError && <div className="fr-error" role="alert">{actionError}</div>}

      {requests.length > 0 && (
        <section className="fr-requests">
          <h3>Connection requests ({requests.length})</h3>
          {requests.map((r) => (
            <div className="fr-request" key={r.id}>
              <Avatar userId={r.sender.id} name={r.sender.fullName} />
              <strong><Link to={`/dashboard/people/${r.sender.id}`}>{r.sender.fullName}</Link></strong>
              <div className="fr-actions">
                <button type="button" className="fr-btn" disabled={busyId === r.sender.id}
                  onClick={() => respond(r, "accept")}>Accept</button>
                <button type="button" className="fr-btn fr-btn--ghost" disabled={busyId === r.sender.id}
                  onClick={() => respond(r, "reject")}>Decline</button>
              </div>
            </div>
          ))}
        </section>
      )}

      <MyConnections connections={accepted.data ?? []} />

      <div className="pg-results">
        <p>
          <strong>{list.length} compatible {list.length === 1 ? "person" : "people"}</strong>{" "}
          <span>{error}</span>
        </p>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="match">Highest compatibility</option>
          <option value="budget">Lowest budget</option>
        </select>
      </div>

      <div className="pg-layout">
        <aside className="pg-filters">
          <div className="pg-filters__head">
            <h3>Filters</h3>
            <button type="button" onClick={() => { setWhere(""); setMoveIn(""); setTypes([]); }}>Reset all</button>
          </div>
          <div className="pg-group">
            <h4>Accommodation</h4>
            {rooms.map((t) => (
              <label className="pg-check" key={t}>
                <input type="checkbox" checked={types.includes(t)} onChange={() => toggle(t)} />
                {nice(t)}
              </label>
            ))}
          </div>
        </aside>

        <div className="pg-grid pg-grid--2">
          {list.length === 0 && <div className="pg-empty">No matches yet.</div>}
          {list.map((p) => (
            <article className="rcard" key={p.userId} style={{ cursor: "pointer" }}
              onClick={(e) => openProfile(e, p.userId)}>
              <div className="rcard__top">
                <Avatar userId={p.userId} name={p.fullName} size={126} />
                <span className="rcard__match">
                  <b>{Math.round(p.compatibilityScore)}%</b>
                  <small>match</small>
                </span>
              </div>
              <div className="rcard__body">
                <div className="rcard__head">
                  <h3><Link to={`/dashboard/people/${p.userId}`} style={{ color: "inherit" }}>{p.fullName}</Link></h3>
                  <span className="rcard__role">{nice(p.occupation)}</span>
                </div>
                <div className="rcard__facts">
                  <div><small>Preferred area</small><strong>{p.preferredLocality || p.preferredCity}</strong></div>
                  <div><small>Monthly budget</small><strong>{money(p.monthlyBudgetMin)} - {money(p.monthlyBudgetMax)}</strong></div>
                  <div><small>Move-in</small><strong>{p.moveInDate}</strong></div>
                </div>
                <div className="rcard__tags">
                  {p.topReasons.map((r) => <span key={r}>{r}</span>)}
                </div>
                {connectionButton(p.userId)}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
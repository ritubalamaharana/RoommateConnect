import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, CalendarDays, UserPlus, Clock, Check, Wallet, BedDouble } from "lucide-react";
import { api } from "../api/client";
import { money, nice, useLoad } from "../api/useLoad";
import Avatar from "../components/Avatar";
import MyConnections from "../components/MyConnections";
import "./Panel.css";
import "../components/RoommateCard.css";
import "./FindRoommates.css";

const rooms = ["PRIVATE_ROOM", "SHARED_ROOM", "ENTIRE_FLAT", "ANY"];

const capital = (text) => text.replace(/^./, (c) => c.toUpperCase());

const niceDate = (value) =>
    value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Flexible";

// Turns the server's detailed match reason into a short tag (the full text shows on hover)
const shortReason = (reason) => {
  const text = reason.replace(/^[^:]+:\s*/, "");
  if (/not specified|not enough/i.test(text)) return null;
  if (text.startsWith("Budgets share") || text.startsWith("One budget")) return "Budget matches";
  if (text.startsWith("Budgets do not")) return "Budget differs";
  if (text.startsWith("Same locality")) return "Same area";
  if (text.startsWith("Nearby")) return "Nearby area";
  if (text.startsWith("Same city")) return "Same city";
  if (text.startsWith("Different cities")) return "Different city";
  const days = text.match(/^Move-in dates are (\d+)/);
  if (days) return `Move-in ${days[1]} ${days[1] === "1" ? "day" : "days"} apart`;
  if (text.startsWith("One of you")) return "Flexible on room type";
  if (text.startsWith("Different accommodation")) return "Different room type";
  if (text.startsWith("Compared")) {
    const same = text.match(/Same: ([^.]+)/);
    return same ? `Same ${same[1].split(", ").slice(0, 2).join(" & ")}` : "Lifestyle compared";
  }
  return text;
};

export default function FindRoommates() {
  const navigate = useNavigate();
  const { data, error } = useLoad("/matches/recommendations?size=20");
  const [where, setWhere] = useState("");
  const [moveIn, setMoveIn] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [types, setTypes] = useState([]);
  const [sort, setSort] = useState("match");
  const received = useLoad("/connections/received?status=PENDING");
  const sent = useLoad("/connections/sent");
  const accepted = useLoad("/connections");
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [copied, setCopied] = useState(false);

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
          (!maxBudget || p.monthlyBudgetMin <= Number(maxBudget)) &&
          (!types.length || types.includes(p.accommodationType))
  );
  if (sort === "budget") list.sort((a, b) => a.monthlyBudgetMin - b.monthlyBudgetMin);

  // Only a genuinely good score (70+) earns the badge
  const best = list.reduce((top, p) => (!top || p.compatibilityScore > top.compatibilityScore ? p : top), null);
  const topId = best && best.compatibilityScore >= 70 ? best.userId : null;
  const scoreColor = (n) => (n >= 70 ? "#0f9f6e" : n >= 40 ? "#d97706" : "#8a8fa8");

  const toggle = (t) =>
      setTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const nobodyYet = data && data.items.length === 0;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/register`);
      setCopied(true);
    } catch {
      setActionError(`Share this link: ${window.location.origin}/register`);
    }
  };

  const resetFilters = () => { setWhere(""); setMoveIn(""); setMaxBudget(""); setTypes([]); };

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
            <input type="date" className="fr-date" value={moveIn} onChange={(e) => setMoveIn(e.target.value)}
                   onClick={(e) => e.currentTarget.showPicker?.()} />
          </span>
          </label>
          <label className="pg-field">
            <Wallet size={19} />
            <span>
            <small>Max budget</small>
            <select className="fr-select" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)}>
              <option value="">Any budget</option>
              {[5000, 8000, 10000, 15000, 20000, 30000].map((n) => (
                  <option key={n} value={n}>Up to {money(n)}</option>
              ))}
            </select>
          </span>
          </label>
          <label className="pg-field">
            <BedDouble size={19} />
            <span>
            <small>Room type</small>
            <select className="fr-select" value={types.length === 1 ? types[0] : ""}
                    onChange={(e) => setTypes(e.target.value ? [e.target.value] : [])}>
              <option value="">All types</option>
              {rooms.map((t) => <option key={t} value={t}>{capital(nice(t))}</option>)}
            </select>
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

        {nobodyYet ? (
            <section className="fr-empty">
              <span className="fr-empty__icon"><UserPlus size={28} /></span>
              <h3>No new matches right now</h3>
              <p>New people appear here as they join. Meanwhile, you can do this:</p>
              <div className="fr-empty__grid">
                <div>
                  <strong>Complete your profile</strong>
                  <p>City, budget and move-in date help us find better matches.</p>
                  <Link to="/dashboard/profile" className="fr-btn">Update profile</Link>
                </div>
                <div>
                  <strong>Invite a friend</strong>
                  <p>Looking with someone you know? Send them the sign-up link.</p>
                  <button type="button" className="fr-btn" onClick={copyInvite}>
                    {copied ? "Link copied" : "Copy invite link"}
                  </button>
                </div>
                <div>
                  <strong>Explore homes</strong>
                  <p>Browse verified rooms and flats while you wait.</p>
                  <Link to="/dashboard/explore-homes" className="fr-btn">View homes</Link>
                </div>
              </div>
            </section>
        ) : (
            <>
              <div className="pg-results">
                <p>
                  <strong>{data ? `${list.length} compatible ${list.length === 1 ? "person" : "people"}` : "Finding matches..."}</strong>{" "}
                  <span>{error}</span>
                </p>
                <div className="fr-tools">
                  {(where || moveIn || maxBudget || types.length > 0) && (
                      <button type="button" className="fr-link" onClick={resetFilters}>Reset filters</button>
                  )}
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="match">Highest compatibility</option>
                    <option value="budget">Lowest budget</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="pg-grid fr-grid">
                  {!data && !error && [1, 2, 3].map((n) => (
                      <div className="fr-skel" key={n} aria-hidden="true">
                        <i className="fr-skel__top" />
                        <i /><i /><i /><i className="fr-skel__btn" />
                      </div>
                  ))}
                  {data && list.length === 0 && (
                      <div className="pg-empty">
                        No one matches these filters.{" "}
                        <button type="button" className="fr-link" onClick={resetFilters}>Reset filters</button>
                      </div>
                  )}
                  {list.map((p) => (
                      <article className={p.userId === topId ? "rcard fr-top" : "rcard"} key={p.userId} style={{ cursor: "pointer" }}
                               onClick={(e) => openProfile(e, p.userId)}>
                        <div className="rcard__top">
                          {p.userId === topId && <span className="fr-badge">⭐ Top match</span>}
                          <Avatar userId={p.userId} name={p.fullName} size={72} />
                          <span className="fr-ring"
                                style={{ background: `conic-gradient(${scoreColor(p.compatibilityScore)} ${p.compatibilityScore * 3.6}deg, #e4f2f1 0deg)` }}>
                      <span>
                        <b style={{ color: scoreColor(p.compatibilityScore) }}>{Math.round(p.compatibilityScore)}%</b>
                        <small>match</small>
                      </span>
                    </span>
                        </div>
                        <div className="rcard__body">
                          <div className="rcard__head">
                            <h3><Link to={`/dashboard/people/${p.userId}`} style={{ color: "inherit" }}>{p.fullName}</Link></h3>
                            <span className="rcard__role">{capital(nice(p.occupation))}</span>
                          </div>
                          <div className="rcard__facts">
                            <div><small>Preferred area</small><strong>{p.preferredLocality || p.preferredCity}</strong></div>
                            <div><small>Monthly budget</small><strong>{money(p.monthlyBudgetMin)} - {money(p.monthlyBudgetMax)}</strong></div>
                            <div><small>Move-in</small><strong>{niceDate(p.moveInDate)}</strong></div>
                          </div>
                          <div className="rcard__tags">
                            {p.topReasons.map((r) => shortReason(r) && <span key={r} title={r}>{shortReason(r)}</span>)}
                          </div>
                          {connectionButton(p.userId)}
                        </div>
                      </article>
                  ))}
                </div>
              </div>
            </>
        )}
      </div>
  );
}
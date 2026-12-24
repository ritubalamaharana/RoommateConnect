import { useState } from "react";
import { Search, CalendarDays } from "lucide-react";
import { money, nice, useLoad } from "../api/useLoad";
import "./Panel.css";
import "../components/RoommateCard.css";

const rooms = ["PRIVATE_ROOM", "SHARED_ROOM", "ENTIRE_FLAT", "ANY"];

const avatar = (name) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='400' height='300' fill='#efe9ff'/>` +
    `<text x='50%' y='52%' text-anchor='middle' dominant-baseline='middle' font-family='Arial' font-size='100' font-weight='700' fill='#6d00e0'>` +
    `${name.trim().charAt(0).toUpperCase()}</text></svg>`
  );

export default function FindRoommates() {
  const { data, error } = useLoad("/matches/recommendations?size=20");
  const [where, setWhere] = useState("");
  const [moveIn, setMoveIn] = useState("");
  const [types, setTypes] = useState([]);
  const [sort, setSort] = useState("match");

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
            <article className="rcard" key={p.userId}>
              <div className="rcard__top">
                <img src={avatar(p.fullName)} alt={p.fullName} />
                <span className="rcard__match">
                  <b>{Math.round(p.compatibilityScore)}%</b>
                  <small>match</small>
                </span>
              </div>
              <div className="rcard__body">
                <div className="rcard__head">
                  <h3>{p.fullName}</h3>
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
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
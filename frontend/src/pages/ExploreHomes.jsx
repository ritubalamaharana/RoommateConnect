import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Check, Flag } from "lucide-react";
import { api } from "../api/client";
import { money, nice, useLoad } from "../api/useLoad";
import fallback from "../assets/images/home1.jpg";
import SaveButton from "../components/SaveButton";
import "./Panel.css";
import "../components/PropertyCard.css";
import "./ExploreHomes.css";

const propertyTypes = ["FLAT", "HOUSE", "PG", "HOSTEL", "STUDIO", "OTHER"];

export default function ExploreHomes() {
  const { data, error } = useLoad("/properties?size=50");
  const [where, setWhere] = useState("");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  const [when, setWhen] = useState("");
  const [note, setNote] = useState({ id: null, text: "" });
  const [rent, setRent] = useState(50);
  const [types, setTypes] = useState([]);
  const [sort, setSort] = useState("recommended");
  const navigate = useNavigate();

  const needLogin = () => {
    if (localStorage.getItem("roommate_session") === "1") return false;
    navigate("/login", { state: { from: "/dashboard/explore-homes" } });
    return true;
  };

  const q = search.trim().toLowerCase();
  const list = (data?.items ?? []).filter(
    (h) =>
      `${h.title} ${h.locality} ${h.city}`.toLowerCase().includes(q) &&
      (rent === 50 || h.monthlyRent <= rent * 1000) &&
      (!types.length || types.includes(h.propertyType))
  );
  if (sort === "low") list.sort((a, b) => a.monthlyRent - b.monthlyRent);
  if (sort === "high") list.sort((a, b) => b.monthlyRent - a.monthlyRent);

  const toggle = (t) =>
    setTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const reset = () => {
    setWhere("");
    setSearch("");
    setRent(50);
    setTypes([]);
  };

  const openPicker = (id) => {
    if (needLogin()) return;
    setOpenId(id);
    setWhen("");
    setNote({ id: null, text: "" });
  };

  const requestVisit = async (propertyId) => {
    if (!when) return setNote({ id: propertyId, text: "Choose a date and time." });
    if (new Date(when) <= new Date()) return setNote({ id: propertyId, text: "Choose a future time." });
    try {
      await api("/visits", { method: "POST", body: { propertyId, proposedDateTime: when } });
      setOpenId(null);
      setNote({ id: propertyId, text: "Visit requested." });
    } catch (e) {
      setNote({ id: propertyId, text: e.message });
    }
  };

  const report = async (propertyId) => {
    if (needLogin()) return;
    const description = window.prompt("What is wrong with this listing?");
    if (!description) return;
    try {
      await api("/reports", { method: "POST", body: { propertyId, reason: "FAKE_LISTING", description } });
      setNote({ id: propertyId, text: "Report sent to admin." });
    } catch (e) {
      setNote({ id: propertyId, text: e.message });
    }
  };

  return (
    <div className="pg">
      <span className="pg-eyebrow">Rentals</span>
      <h1>Discover a place to call home</h1>
      <p className="pg-sub">Spaces with clear pricing from property owners.</p>

      <form className="pg-search xh-search" onSubmit={(e) => { e.preventDefault(); setSearch(where); }}>
        <label className="pg-field">
          <Search size={19} />
          <span>
            <small>Where</small>
            <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="City, area or home name" />
          </span>
        </label>
        <button type="submit" className="pg-submit">Search homes</button>
      </form>

      <div className="pg-results">
        <p>
          <strong>{list.length} available {list.length === 1 ? "home" : "homes"}</strong>{" "}
          <span>{error}</span>
        </p>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="recommended">Recommended</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>

      <div className="pg-layout">
        <aside className="pg-filters">
          <div className="pg-filters__head">
            <h3>Filters</h3>
            <button type="button" onClick={reset}>Reset all</button>
          </div>
          <div className="pg-group">
            <h4>Monthly rent</h4>
            <div className="pg-range-now">{rent === 50 ? "Any rent" : `Up to ₹${rent}k`}</div>
            <input type="range" min="5" max="50" value={rent} onChange={(e) => setRent(Number(e.target.value))} />
            <div className="pg-range"><span>₹5k</span><span>₹50k+</span></div>
          </div>
          <div className="pg-group">
            <h4>Property type</h4>
            {propertyTypes.map((t) => (
              <label className="pg-check" key={t}>
                <input type="checkbox" checked={types.includes(t)} onChange={() => toggle(t)} />
                {nice(t)}
              </label>
            ))}
          </div>
        </aside>

        <div className="pg-grid pg-grid--3">
          {list.length === 0 && <div className="pg-empty">No homes found.</div>}
          {list.map((h) => (
            <article className="pcard" key={h.id}>
              <div className="pcard__img">
                <img src={h.coverImageUrl || fallback} alt={h.title} />
                <SaveButton id={h.id} />
                {h.verificationStatus === "VERIFIED" && (
                  <span className="pcard__verified"><Check size={13} /> Verified</span>
                )}
              </div>
              <div className="pcard__body">
                <small>{h.locality}, {h.city}</small>
                <h3><Link to={`/dashboard/homes/${h.id}`} style={{ color: "inherit" }}>{h.title}</Link></h3>
                <div className="pcard__meta">
                  <span>{nice(h.propertyType)}</span>
                  <span>
                    {h.availableBeds > 0
                      ? `${h.availableBeds} ${h.availableBeds === 1 ? "bed" : "beds"} available`
                      : "No beds available"}
                  </span>
                </div>
                <p className="xh-price">{money(h.monthlyRent)}<small>/ month</small></p>

                {openId === h.id ? (
                  <div className="xh-picker">
                    <label htmlFor={`visit-${h.id}`}>Visit date and time</label>
                    <input
                      id={`visit-${h.id}`}
                      type="datetime-local"
                      value={when}
                      onChange={(e) => setWhen(e.target.value)}
                    />
                    <div className="xh-row">
                      <button type="button" className="xh-main" onClick={() => requestVisit(h.id)}>Confirm</button>
                      <button type="button" className="xh-ghost" onClick={() => setOpenId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="xh-main"
                    disabled={!(h.availableBeds > 0)}
                    onClick={() => openPicker(h.id)}
                  >
                    Request visit
                  </button>
                )}

                {note.id === h.id && <p className="xh-note" role="status">{note.text}</p>}

                <button type="button" className="xh-report" onClick={() => report(h.id)}>
                  <Flag size={13} /> Report this listing
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
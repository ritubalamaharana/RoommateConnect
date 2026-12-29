import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Check, Flag, Wallet, Building2, MapPin, BedDouble } from "lucide-react";
import { api } from "../api/client";
import { money, nice, useLoad } from "../api/useLoad";
import fallback from "../assets/images/home1.jpg";
import SaveButton from "../components/SaveButton";
import "./Panel.css";
import "../components/PropertyCard.css";
import "./ExploreHomes.css";

const propertyTypes = ["FLAT", "HOUSE", "PG", "HOSTEL", "STUDIO", "OTHER"];

const typeName = (t) => (t === "PG" ? "PG" : nice(t).replace(/^./, (c) => c.toUpperCase()));

export default function ExploreHomes() {
  const { data, error } = useLoad("/properties?size=50");
  const [where, setWhere] = useState("");
  const [openId, setOpenId] = useState(null);
  const [when, setWhen] = useState("");
  const [note, setNote] = useState({ id: null, text: "" });
  const [maxRent, setMaxRent] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("recommended");
  const navigate = useNavigate();

  const needLogin = () => {
    if (localStorage.getItem("roommate_session") === "1") return false;
    navigate("/login", { state: { from: "/dashboard/explore-homes" } });
    return true;
  };

  const q = where.trim().toLowerCase();
  const list = (data?.items ?? []).filter(
      (h) =>
          `${h.title} ${h.locality} ${h.city}`.toLowerCase().includes(q) &&
          (!maxRent || h.monthlyRent <= Number(maxRent)) &&
          (!type || h.propertyType === type)
  );
  if (sort === "low") list.sort((a, b) => a.monthlyRent - b.monthlyRent);
  else if (sort === "high") list.sort((a, b) => b.monthlyRent - a.monthlyRent);
  else list.sort((a, b) => Number(b.availableBeds > 0) - Number(a.availableBeds > 0));

  const filtering = where || maxRent || type;
  const reset = () => {
    setWhere("");
    setMaxRent("");
    setType("");
  };

  // Clicking anywhere on a card opens the home; buttons, inputs and links keep their own action
  const openHome = (e, id) => {
    if (!e.target.closest("button, a, input, label")) navigate(`/dashboard/homes/${id}`);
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

        <form className="pg-search xh-search" onSubmit={(e) => e.preventDefault()}>
          <label className="pg-field">
            <Search size={19} />
            <span>
            <small>Where</small>
            <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="City, area or home name" />
          </span>
          </label>
          <label className="pg-field">
            <Wallet size={19} />
            <span>
            <small>Max rent</small>
            <select className="xh-select" value={maxRent} onChange={(e) => setMaxRent(e.target.value)}>
              <option value="">Any rent</option>
              {[5000, 8000, 10000, 15000, 20000, 30000].map((n) => (
                  <option key={n} value={n}>Up to {money(n)}</option>
              ))}
            </select>
          </span>
          </label>
          <label className="pg-field">
            <Building2 size={19} />
            <span>
            <small>Property type</small>
            <select className="xh-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All types</option>
              {propertyTypes.map((t) => <option key={t} value={t}>{typeName(t)}</option>)}
            </select>
          </span>
          </label>
          <button type="submit" className="pg-submit">Search homes</button>
        </form>

        <div className="pg-results">
          <p>
            <strong>{data ? `${list.length} ${list.length === 1 ? "home" : "homes"} found` : "Finding homes..."}</strong>{" "}
            <span>{error}</span>
          </p>
          <div className="xh-tools">
            {filtering && <button type="button" className="xh-link" onClick={reset}>Reset filters</button>}
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recommended">Recommended</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
        </div>

        <div>
          <div className="pg-grid xh-grid">
            {!data && !error && [1, 2, 3].map((n) => <div className="xh-skel" key={n} aria-hidden="true" />)}
            {data && list.length === 0 && (
                <div className="pg-empty">
                  No homes match these filters.{" "}
                  <button type="button" className="xh-link" onClick={reset}>Reset filters</button>
                </div>
            )}
            {list.map((h) => (
                <article className="pcard" key={h.id} onClick={(e) => openHome(e, h.id)}>
                  <div className="pcard__img">
                    <img src={h.coverImageUrl || fallback} alt={h.title} />
                    <SaveButton id={h.id} />
                    {h.verificationStatus === "VERIFIED" && (
                        <span className="pcard__verified"><Check size={13} /> Verified</span>
                    )}
                    <p className="xh-tag">{money(h.monthlyRent)}<small> / month</small></p>
                    {!(h.availableBeds > 0) && <span className="xh-full">Fully occupied</span>}
                  </div>
                  <div className="pcard__body">
                    <h3><Link to={`/dashboard/homes/${h.id}`} style={{ color: "inherit" }}>{h.title}</Link></h3>
                    <p className="xh-place">
                      <MapPin size={14} />
                      {h.locality && h.locality !== h.city ? `${h.locality}, ${h.city}` : h.city}
                    </p>
                    <div className="xh-chips">
                      <span><Building2 size={13} /> {typeName(h.propertyType)}</span>
                      <span>
                    <BedDouble size={13} />
                        {h.availableBeds > 0 ? `${h.availableBeds} ${h.availableBeds === 1 ? "bed" : "beds"} free` : "No beds"}
                  </span>
                    </div>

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
                            onClick={() => (h.availableBeds > 0 ? openPicker(h.id) : navigate(`/dashboard/homes/${h.id}`))}
                        >
                          {h.availableBeds > 0 ? "Request visit" : "View details"}
                        </button>
                    )}

                    {note.id === h.id && <p className="xh-note" role="status">{note.text}</p>}

                    <button type="button" className="xh-report" onClick={() => report(h.id)}>
                      <Flag size={12} /> Report
                    </button>
                  </div>
                </article>
            ))}
          </div>
        </div>
      </div>
  );
}
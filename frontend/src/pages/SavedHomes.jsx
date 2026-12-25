import { Link } from "react-router-dom";
import { money, useLoad } from "../api/useLoad";
import fallback from "../assets/images/home1.jpg";
import "./Dashboard.css";

export default function SavedHomes() {
  const { data, error, act } = useLoad("/saved");

  return (
    <div className="ov">
      <section className="panel">
        <div className="panel__head"><h3>Saved homes</h3></div>
        {error && <p>{error}</p>}
        {data?.length === 0 && <p>No saved homes yet. Tap the heart on a home.</p>}
        {data?.map((h) => (
          <div className="row" key={h.id}>
            <img className="thumb" src={h.coverImageUrl || fallback} alt={h.title} />
            <div className="row__info">
              <strong>{h.title}</strong>
              <small>{h.locality}, {h.city} · {money(h.monthlyRent)} / month</small>
            </div>
            <Link className="btn-outline" to={`/dashboard/homes/${h.id}`}>View</Link>
            <button type="button" className="btn-outline" onClick={() => act(`/saved/${h.id}`, "DELETE")}>
              Remove
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
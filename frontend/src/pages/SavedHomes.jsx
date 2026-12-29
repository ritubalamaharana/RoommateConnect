import { Link, useNavigate } from "react-router-dom";
import { Heart, MapPin } from "lucide-react";
import { money, useLoad } from "../api/useLoad";
import fallback from "../assets/images/home1.jpg";
import "./Panel.css";
import "../components/PropertyCard.css";
import "./ExploreHomes.css";
import "../components/Extras.css";

export default function SavedHomes() {
    const { data, error, act } = useLoad("/saved");
    const navigate = useNavigate();

    const openHome = (e, id) => {
        if (!e.target.closest("button, a")) navigate(`/dashboard/homes/${id}`);
    };

    return (
        <div className="pg">
            <span className="pg-eyebrow">Your shortlist</span>
            <h1>Saved homes</h1>
            <p className="pg-sub">
                {data ? `${data.length} ${data.length === 1 ? "home" : "homes"} saved` : "Loading..."}
            </p>
            {error && <p role="alert">{error}</p>}

            <div className="pg-grid xh-grid" style={{ marginTop: 24 }}>
                {data?.length === 0 && (
                    <div className="pg-empty">
                        No saved homes yet. Tap the heart on a home you like.{" "}
                        <Link className="xh-link" to="/dashboard/explore-homes">Explore homes</Link>
                    </div>
                )}
                {data?.map((h) => (
                    <article className="pcard" key={h.id} onClick={(e) => openHome(e, h.id)}>
                        <div className="pcard__img">
                            <img src={h.coverImageUrl || fallback} alt={h.title} />
                            <button type="button" className="sv on" aria-label="Remove from saved"
                                    title="Remove from saved" onClick={() => act(`/saved/${h.id}`, "DELETE")}>
                                <Heart size={18} fill="currentColor" />
                            </button>
                            <p className="xh-tag">{money(h.monthlyRent)}<small> / month</small></p>
                        </div>
                        <div className="pcard__body">
                            <h3><Link to={`/dashboard/homes/${h.id}`} style={{ color: "inherit" }}>{h.title}</Link></h3>
                            <p className="xh-place">
                                <MapPin size={14} />
                                {h.locality && h.locality !== h.city ? `${h.locality}, ${h.city}` : h.city}
                            </p>
                            <Link className="sh-view" to={`/dashboard/homes/${h.id}`}>View details</Link>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}

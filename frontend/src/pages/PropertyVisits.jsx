import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLoad } from "../api/useLoad";
import home1 from "../assets/images/home1.jpg";
import "./Panel.css";
import "./PropertyVisits.css";

const labels = { confirmed: "Confirmed", pending: "Pending", requested: "New time", cancelled: "Cancelled", past: "Completed" };

const tabs = [
    { key: "upcoming", label: "Upcoming", statuses: ["confirmed", "pending", "requested"] },
    { key: "pending", label: "Pending", statuses: ["pending", "requested"] },
    { key: "past", label: "Past & cancelled", statuses: ["cancelled", "past"] },
];

const statusOf = (v) => {
    if (v.status === "PENDING") return "pending";
    if (v.status === "RESCHEDULED") return "requested";
    if (v.status === "ACCEPTED") return new Date(v.proposedDateTime) < new Date() ? "past" : "confirmed";
    return "cancelled";
};

export default function PropertyVisits() {
    const { data, error, act } = useLoad("/visits/my-requests?role=REQUESTER");
    const [tab, setTab] = useState("upcoming");
    const navigate = useNavigate();

    // Clicking anywhere on a visit opens that home; buttons and links keep their own action
    const openHome = (e, id) => {
        if (!e.target.closest("button, a")) navigate(`/dashboard/homes/${id}`);
    };

    const current = tabs.find((t) => t.key === tab);
    const list = (data ?? []).filter((v) => current.statuses.includes(statusOf(v)));

    return (
        <div className="pg">
            <span className="pg-eyebrow">Stay organised</span>
            <h1>Property visits</h1>
            <p className="pg-sub">Manage requests, confirmed visits and schedule changes.</p>
            {error && <p>{error}</p>}

            <div className="pv-tabs">
                {tabs.map((t) => (
                    <button key={t.key} type="button" className={"pv-tab" + (tab === t.key ? " active" : "")}
                            onClick={() => setTab(t.key)}>
                        {t.label}
                    </button>
                ))}
            </div>

            <div className="pv-list">
                {list.length === 0 && <div className="pg-empty">No visits here yet.</div>}
                {list.map((v) => {
                    const s = statusOf(v);
                    const d = new Date(v.proposedDateTime);
                    return (
                        <div className="pv-row" key={v.id} style={{ cursor: "pointer" }}
                             onClick={(e) => openHome(e, v.property.id)}>
                            <div className="pv-date">
                                <small>{d.toLocaleDateString("en-IN", { weekday: "short" })}</small>
                                <b>{d.getDate()}</b>
                                <small>{d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase()}</small>
                            </div>
                            <img src={home1} alt={v.property.title} />
                            <div className="pv-info">
                                <span className={"pv-status " + s}>{labels[s]}</span>
                                <h3>{v.property.title}</h3>
                                <p>{v.property.locality}, {v.property.city} · {d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</p>
                                <small>Hosted by {v.owner.fullName}</small>
                            </div>
                            <div className="pv-actions">
                                {s === "requested" && (
                                    <button type="button" className="pv-accept" onClick={() => act(`/visits/${v.id}/accept`, "PATCH")}>Accept</button>
                                )}
                                <Link to={`/dashboard/homes/${v.property.id}`} className="pv-ghost">View home</Link>
                                {["confirmed", "pending", "requested"].includes(s) && (
                                    <button type="button" className="pv-link" onClick={() => act(`/visits/${v.id}/cancel`, "PATCH")}>Cancel</button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
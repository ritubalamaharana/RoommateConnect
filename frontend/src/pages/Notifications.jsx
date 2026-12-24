import { useLoad } from "../api/useLoad";
import "./Staff.css";
import "./Admin.css";

export default function Notifications() {
  const { data, error, act } = useLoad("/notifications?size=30");

  return (
    <div className="st ad">
      <h1>Notifications</h1>
      {error && <div className="st-error">{error}</div>}
      <section className="st-panel">
        <button type="button" className="st-outline" onClick={() => act("/notifications/read-all", "PATCH")}>
          Mark all as read
        </button>
        {data?.items.length === 0 && <p className="st-sub">No notifications yet.</p>}
        {data?.items.map((n) => (
          <div className="st-report" key={n.id}>
            <div>
              <strong>{n.read ? "" : "● "}{n.title}</strong>
              <small>{n.message} · {new Date(n.createdAt + "Z").toLocaleString("en-IN")}</small>
            </div>
            {!n.read && (
              <button type="button" className="st-approve" onClick={() => act(`/notifications/${n.id}/read`, "PATCH")}>
                Mark read
              </button>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
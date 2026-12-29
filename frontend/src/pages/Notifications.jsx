import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, CalendarDays, Home, MessageSquare, UserPlus, Users } from "lucide-react";
import { useLoad } from "../api/useLoad";
import "./Notifications.css";

const icons = {
    NEW_MATCH: UserPlus,
    CONNECTION_REQUEST: UserPlus,
    CONNECTION_ACCEPTED: UserPlus,
    MESSAGE: MessageSquare,
    GROUP_INVITATION: Users,
    GROUP_INVITATION_ACCEPTED: Users,
    PROPERTY_AVAILABILITY: Home,
    VISIT_REQUEST: CalendarDays,
    VISIT_UPDATE: CalendarDays,
};

// Seeker dashboard page that each notification opens
const pages = {
    NEW_MATCH: "find-roommates",
    CONNECTION_REQUEST: "find-roommates",
    CONNECTION_ACCEPTED: "find-roommates",
    MESSAGE: "messages",
    GROUP_INVITATION: "groups",
    GROUP_INVITATION_ACCEPTED: "groups",
    PROPERTY_AVAILABILITY: "explore-homes",
    VISIT_REQUEST: "visits",
    VISIT_UPDATE: "visits",
};

const ago = (date) => {
    const mins = Math.floor((Date.now() - date) / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins} min ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)} h ago`;
    if (mins < 10080) return `${Math.floor(mins / 1440)} d ago`;
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export default function Notifications() {
    const { data, error, act } = useLoad("/notifications?size=30");
    const [onlyUnread, setOnlyUnread] = useState(false);
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const all = data?.items ?? [];
    const unread = all.filter((n) => !n.read).length;
    const items = onlyUnread ? all.filter((n) => !n.read) : all;

    const open = async (n) => {
        if (!n.read) await act(`/notifications/${n.id}/read`, "PATCH");
        if (pathname.startsWith("/dashboard") && pages[n.type]) navigate(`/dashboard/${pages[n.type]}`);
    };

    return (
        <div className="nt">
            <div className="nt-head">
                <h1>Notifications</h1>
                {unread > 0 && (
                    <button type="button" className="nt-all" onClick={() => act("/notifications/read-all", "PATCH")}>
                        Mark all as read
                    </button>
                )}
            </div>

            <div className="nt-tabs">
                <button type="button" className={onlyUnread ? "" : "on"} onClick={() => setOnlyUnread(false)}>All</button>
                <button type="button" className={onlyUnread ? "on" : ""} onClick={() => setOnlyUnread(true)}>
                    Unread{unread > 0 && ` (${unread})`}
                </button>
            </div>

            {error && <p className="nt-error">{error}</p>}
            {!data && !error && <p className="nt-empty">Loading...</p>}

            {data && items.length === 0 && (
                <div className="nt-empty">
                    <Bell size={28} />
                    <p>{onlyUnread ? "You're all caught up." : "No notifications yet."}</p>
                </div>
            )}

            {items.length > 0 && (
                <div className="nt-list">
                    {items.map((n) => {
                        const Icon = icons[n.type] ?? Bell;
                        return (
                            <button type="button" key={n.id} className={"nt-item" + (n.read ? "" : " unread")} onClick={() => open(n)}>
                                <span className="nt-icon"><Icon size={19} /></span>
                                <span className="nt-text">
                  <strong>{n.title}</strong>
                  <small>{n.message}</small>
                </span>
                                <span className="nt-time">{ago(new Date(n.createdAt + "Z"))}</span>
                                <span className="nt-dot" />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

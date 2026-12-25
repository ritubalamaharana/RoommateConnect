import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, Home, CalendarDays, Settings, LogOut, Menu } from "lucide-react";
import NotificationBell from "../components/NotificationBell";
import Avatar from "../components/Avatar";
import { useCurrentUser } from "../data/currentUser";
import { useLoad } from "../api/useLoad";
import { logout } from "../api/auth";
import "./DashboardLayout.css";
import "../components/Sidebar.css";
import "./StaffLayout.css";

const links = [
  ["overview", "Overview", LayoutGrid],
  ["listings", "My listings", Home],
  ["visits", "Visit requests", CalendarDays],
];

export default function StaffLayout({ label }) {
  const user = useCurrentUser();
  const { data: me } = useLoad("/auth/me");
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const tab = pathname === "/owner" ? new URLSearchParams(search).get("tab") || "overview" : "";
  const close = () => setOpen(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="dash">
      {open && <div className="sl-shade" onClick={close} />}

      <aside className={"side" + (open ? " side--open" : "")}>
        <Link to="/owner" className="logo side__logo" onClick={close}>
          <span className="logo__icon"><i></i><i></i></span>
          <span>RoomMate <b>Connect</b></span>
        </Link>

        <nav className="side__nav">
          {links.map(([key, text, Icon]) => (
            <Link key={key} to={`/owner?tab=${key}`} onClick={close}
              className={"side__link" + (tab === key ? " active" : "")}>
              <Icon size={19} strokeWidth={1.8} />
              <span>{text}</span>
            </Link>
          ))}
        </nav>

        <div className="side__bottom">
          <Link to="/owner/profile" className="side__user" onClick={close}>
            <Avatar userId={me?.id} name={user.name} size={42} />
            <div>
              <strong>{user.name}</strong>
              <small>{label}</small>
            </div>
          </Link>
          <NavLink to="/owner/settings" className="side__link" onClick={close}>
            <Settings size={19} /> Settings
          </NavLink>
          <button type="button" className="side__link" onClick={handleLogout}>
            <LogOut size={19} /> Log out
          </button>
        </div>
      </aside>

      <div className="dash__main">
        <div className="topbar">
          <button type="button" className="sl-menu" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <NotificationBell to="/owner/notifications" />
        </div>
        <main className="dash__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

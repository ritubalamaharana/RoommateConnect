import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, Home, Users, Flag, Settings, LogOut } from "lucide-react";
import NotificationBell from "../components/NotificationBell";
import { useCurrentUser } from "../data/currentUser";
import { logout } from "../api/auth";
import "./DashboardLayout.css";
import "../components/Sidebar.css";

const links = [
  ["overview", "Overview", LayoutGrid],
  ["listings", "Listings", Home],
  ["users", "Users", Users],
  ["reports", "Reports", Flag],
];

export default function AdminLayout() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const tab = pathname === "/admin" ? new URLSearchParams(search).get("tab") || "overview" : "";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="dash">
      <aside className="side">
        <div className="logo side__logo">
          <span className="logo__icon"><i></i><i></i></span>
          <span>RoomMate <b>Connect</b></span>
        </div>

        <nav className="side__nav">
          {links.map(([key, label, Icon]) => (
            <Link key={key} to={`/admin?tab=${key}`} className={"side__link" + (tab === key ? " active" : "")}>
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="side__bottom">
          <Link to="/admin/profile" className="side__user">
            <img src={user.photo} alt={user.name} />
            <div>
              <strong>{user.name}</strong>
              <small>Platform admin</small>
            </div>
          </Link>
          <NavLink to="/admin/settings" className="side__link"><Settings size={19} /> Settings</NavLink>
          <button type="button" className="side__link" onClick={handleLogout}>
            <LogOut size={19} /> Log out
          </button>
        </div>
      </aside>

      <div className="dash__main">
        <div className="topbar"><NotificationBell to="/admin/notifications" /></div>
        <main className="dash__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
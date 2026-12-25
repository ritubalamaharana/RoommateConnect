import { Link, NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, Users, Home, Heart, UsersRound, MessageSquare, CalendarDays, Settings, LogOut } from "lucide-react";
import { useCurrentUser } from "../data/currentUser";
import { useLoad } from "../api/useLoad";
import { logout } from "../api/auth";
import Avatar from "./Avatar";
import "./Sidebar.css";

const links = [
  { to: "/dashboard", label: "Overview", icon: LayoutGrid, end: true },
  { to: "/dashboard/find-roommates", label: "Find roommates", icon: Users },
  { to: "/dashboard/explore-homes", label: "Explore homes", icon: Home },
  { to: "/dashboard/saved", label: "Saved homes", icon: Heart },
  { to: "/dashboard/groups", label: "Groups", icon: UsersRound },
  { to: "/dashboard/messages", label: "Messages", icon: MessageSquare },
  { to: "/dashboard/visits", label: "Property visits", icon: CalendarDays },
];

export default function Sidebar() {
  const currentUser = useCurrentUser();
  const { data: me } = useLoad("/auth/me");
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="side">
      <Link to="/" className="logo side__logo">
        <span className="logo__icon"><i></i><i></i></span>
        <span>RoomMate <b>Connect</b></span>
      </Link>

      <nav className="side__nav">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => "side__link" + (isActive ? " active" : "")}>
            <Icon size={19} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="side__bottom">
        <Link to="/dashboard/profile" className="side__user">
          <Avatar userId={me?.id} name={currentUser.name} size={46} />
          <div>
            <strong>{currentUser.name}</strong>
            <small>{currentUser.headline}</small>
          </div>
        </Link>
        <NavLink to="/dashboard/settings" className="side__link"><Settings size={19} /> Settings</NavLink>
        <button type="button" className="side__link" onClick={handleLogout}>
          <LogOut size={19} /> Log out
        </button>
      </div>
    </aside>
  );
}
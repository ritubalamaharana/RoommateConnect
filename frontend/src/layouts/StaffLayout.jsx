import { Link, Outlet, useNavigate } from "react-router-dom";
import { LogOut, Settings } from "lucide-react";
import NotificationBell from "../components/NotificationBell";
import { useCurrentUser } from "../data/currentUser";
import { logout } from "../api/auth";
import "./StaffLayout.css";

export default function StaffLayout({ label }) {
  const user = useCurrentUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="sl">
      <header className="sl-head">
        <Link to="/owner" className="logo">
          <span className="logo__icon"><i></i><i></i></span>
          <span>RoomMate <b>Connect</b></span>
        </Link>

        <div className="sl-right">
          <span className="sl-role">{label}</span>
          <NotificationBell to="/owner/notifications" />
          <Link to="/owner/settings" className="bell" aria-label="Settings"><Settings size={20} /></Link>
          <Link to="/owner/profile" className="sl-user">
            <img src={user.photo} alt={user.name} />
            <strong>{user.name}</strong>
          </Link>
          <button type="button" className="sl-logout" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </header>

      <main className="sl-main">
        <Outlet />
      </main>
    </div>
  );
}
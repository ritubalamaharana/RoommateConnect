import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Bell } from "lucide-react";
import { useLoad } from "../api/useLoad";

export default function NotificationBell({ to }) {
  const { data, reload } = useLoad("/notifications/unread-count");
  const { pathname } = useLocation();

  useEffect(() => { reload(); }, [pathname, reload]);

  return (
    <Link to={to} className="bell" aria-label="Notifications">
      <Bell size={20} />
      {data?.unread > 0 && <b>{data.unread}</b>}
    </Link>
  );
}
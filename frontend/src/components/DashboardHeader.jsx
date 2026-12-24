import NotificationBell from "./NotificationBell";

export default function DashboardHeader() {
  return (
    <header className="topbar">
      <NotificationBell to="/dashboard/notifications" />
    </header>
  );
}
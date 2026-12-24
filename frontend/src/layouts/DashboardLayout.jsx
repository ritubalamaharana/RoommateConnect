import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import "./DashboardLayout.css";

export default function DashboardLayout() {
  return (
    <div className="dash">
      <Sidebar />
      <div className="dash__main">
        <DashboardHeader />
        <main className="dash__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
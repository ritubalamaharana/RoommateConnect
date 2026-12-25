import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import "./DashboardLayout.css";
import "./DashboardMobile.css";

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the menu after moving to another page
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className={"dash" + (open ? " menu-open" : "")}>
      <button type="button" className="dash__toggle" onClick={() => setOpen(!open)} aria-label="Menu">
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {open && <div className="dash__backdrop" onClick={() => setOpen(false)} />}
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
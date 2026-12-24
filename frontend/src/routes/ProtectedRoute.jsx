import { Navigate, Outlet, useLocation } from "react-router-dom";
import { homeFor } from "./roleHome";

export default function ProtectedRoute({ role }) {
  const { pathname } = useLocation();
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("roommate_user"));
  } catch {
    user = null;
  }

  const loggedIn = localStorage.getItem("roommate_session") === "1";
  if (!user || !loggedIn) {
    const loginPage = role === "admin" ? "/admin/login" : "/login";
    return <Navigate to={loginPage} replace state={{ from: pathname }} />;
  }

  const mine = user.category || "seeker";
  if (mine !== role) return <Navigate to={homeFor(mine)} replace />;

  return <Outlet />;
}
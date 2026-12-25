import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import StaffLayout from "./layouts/StaffLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import Home from "./pages/Home";
import Info from "./pages/Info";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyEmail from "./pages/VerifyEmail";
import Dashboard from "./pages/Dashboard";
import FindRoommates from "./pages/FindRoommates";
import ExploreHomes from "./pages/ExploreHomes";
import Groups from "./pages/Groups";
import Messages from "./pages/Messages";
import PropertyVisits from "./pages/PropertyVisits";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Account from "./pages/Account";
import Settings from "./pages/Settings";
import OwnerDashboard from "./pages/OwnerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import PersonProfile from "./pages/PersonProfile";
import PropertyDetail from "./pages/PropertyDetail";
import SavedHomes from "./pages/SavedHomes";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore-homes" element={<div className="container"><ExploreHomes /></div>} />
        <Route path="/about" element={<Info page="about" />} />
        <Route path="/safety" element={<Info page="safety" />} />
        <Route path="/help" element={<Info page="help" />} />
        <Route path="/privacy" element={<Info page="privacy" />} />
      </Route>

      <Route path="/find-roommates" element={<Navigate to="/dashboard/find-roommates" replace />} />
      <Route path="/groups" element={<Navigate to="/dashboard/groups" replace />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<Login adminOnly />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Route>

      <Route element={<ProtectedRoute role="seeker" />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="find-roommates" element={<FindRoommates />} />
          <Route path="explore-homes" element={<ExploreHomes />} />
          <Route path="groups" element={<Groups />} />
          <Route path="people/:id" element={<PersonProfile />} />
          <Route path="homes/:id" element={<PropertyDetail />} />
          <Route path="saved" element={<SavedHomes />} />
          <Route path="messages" element={<Messages />} />
          <Route path="visits" element={<PropertyVisits />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<div style={{ padding: "60px 0" }}><h1>Page not found</h1></div>} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="owner" />}>
        <Route path="/owner" element={<StaffLayout label="Property owner" />}>
          <Route index element={<OwnerDashboard />} />
          <Route path="profile" element={<Account />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="profile" element={<Account />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>
    </Routes>
  );
}
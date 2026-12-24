import { Link, Outlet } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import "./AuthLayout.css";
import "./AuthExtra.css";
import bg from "../assets/images/home2.jpg";

export default function AuthLayout() {
  return (
    <div className="auth">
      <aside className="auth__side" style={{ backgroundImage: `url(${bg})` }}>
        <div className="auth__overlay" />
        <div className="auth__side-inner">
          <Link to="/" className="logo logo--light">
            <span className="logo__icon"><i></i><i></i></span>
            <span>RoomMate <b>Connect</b></span>
          </Link>

          <div className="auth__pitch">
            <span className="auth__eyebrow">Move with confidence</span>
            <h2>Find a place that feels like yours.</h2>
            <p>Find compatible roommates and homes, all in one place.</p>
          </div>

          <small className="auth__copy">© {new Date().getFullYear()} RoomMate Connect</small>
        </div>
      </aside>

      <section className="auth__main">
        <Link to="/" className="auth__back">
          <ArrowLeft size={16} /> Home
        </Link>
        <div className="auth__box">
          <Outlet />
        </div>
      </section>
    </div>
  );
}
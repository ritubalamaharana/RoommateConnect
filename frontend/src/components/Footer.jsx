import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <div className="logo logo--light">
            <span className="logo__icon"><i></i><i></i></span>
            <span>RoomMate <b>Connect</b></span>
          </div>
          <p className="footer__tag">Find Your Space. Find Your People.</p>
        </div>

        <div>
          <h4>Discover</h4>
          <Link to="/explore-homes">Explore homes</Link>
          <Link to="/register">Create account</Link>
        </div>

        <div>
          <h4>Company</h4>
          <Link to="/#how-it-works">How it works</Link>
          <Link to="/safety">Safety</Link>
          <Link to="/about">About us</Link>
        </div>

        <div>
          <h4>Support</h4>
          <Link to="/help">Help center</Link>
          <Link to="/privacy">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import "./Navbar.css";
import "./NavbarMobile.css";

export default function Navbar() {
  const { pathname, hash, key } = useLocation();
  const [open, setOpen] = useState(false);
  const onHow = pathname === "/" && hash === "#how-it-works";

  useEffect(() => {
    setOpen(false);
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, key]);

  const cls = (active) => (active ? "active" : "");

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link to="/" className="logo">
          <span className="logo__icon"><i></i><i></i></span>
          <span>RoomMate <b>Connect</b></span>
        </Link>

        <nav className={"nav__links" + (open ? " open" : "")}>
          <Link to="/" className={cls(pathname === "/" && !onHow)}>Home</Link>
          <Link to="/explore-homes" className={cls(pathname === "/explore-homes")}>Explore homes</Link>
          <Link to="/#how-it-works" className={cls(onHow)}>How It Works</Link>
          <Link to="/login" className="nav__mobile">Log in</Link>
          <Link to="/register" className="nav__mobile">Create account</Link>
        </nav>

        <div className="nav__actions">
          <Link to="/login" className="nav__login">Log in</Link>
          <Link to="/register" className="btn btn--primary">Create account</Link>
        </div>

        <button type="button" className="nav__toggle" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
}
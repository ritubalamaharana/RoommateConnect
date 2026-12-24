import { Link } from "react-router-dom";
import { Search, User, Users, Heart, CalendarDays, ChevronRight } from "lucide-react";
import { useCurrentUser } from "../data/currentUser";
import "./Dashboard.css";

import aarav from "../assets/images/av_aarav.jpg";
import nisha from "../assets/images/av_ananya.jpg";
import rohan from "../assets/images/av_kunal.jpg";
import meera from "../assets/images/av_sara.jpg";
import home1 from "../assets/images/home1.jpg";
import home2 from "../assets/images/home2.jpg";
import home3 from "../assets/images/home3.jpg";

const stats = [
  { label: "Profile views", value: "128", note: "+12 this week", icon: User },
  { label: "New matches", value: "18", note: "6 above 90%", icon: Users },
  { label: "Saved homes", value: "7", note: "2 newly available", icon: Heart },
  { label: "Upcoming visits", value: "2", note: "Next: Thu, 4 PM", icon: CalendarDays },
];

const matches = [
  { name: "Aarav Mehta", info: "Product Designer · Indiranagar", pct: 94, img: aarav },
  { name: "Nisha Kapoor", info: "Data Analyst · HSR Layout", pct: 91, img: nisha },
  { name: "Rohan Iyer", info: "Software Engineer · Koramangala", pct: 87, img: rohan },
];

const messages = [
  { name: "Aarav Mehta", text: "The place looks great! Thursday works.", time: "1h", unread: true, img: aarav },
  { name: "Nisha Kapoor", text: "Should we create a group for this?", time: "2h", unread: true, img: nisha },
  { name: "Rohan Iyer", text: "I sent you the property link.", time: "3h", unread: false, img: rohan },
];

const homes = [
  { name: "The Indigo House", area: "Indiranagar, Bengaluru", price: "₹19,500", img: home1 },
  { name: "Cedar Urban Living", area: "HSR Layout, Bengaluru", price: "₹16,800", img: home2 },
  { name: "Parkside Coliving", area: "Koramangala, Bengaluru", price: "₹21,000", img: home3 },
];

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const todayLabel = () => {
  const d = new Date();
  const day = d.toLocaleDateString("en-US", { weekday: "long" });
  const month = d.toLocaleDateString("en-US", { month: "long" });
  return `${day}, ${d.getDate()} ${month}`.toUpperCase();
};

export default function Dashboard() {
  const user = useCurrentUser();
  const firstName = user.name.split(" ")[0];

  return (
    <div className="ov">
      <div className="ov__top">
        <div>
          <span className="ov__date">{todayLabel()}</span>
          <h1>{greeting()}, {firstName}.</h1>
          <p>Your next home is getting closer. Here’s what’s new.</p>
        </div>
        <Link to="/dashboard/find-roommates" className="ov__cta">
          <Search size={17} /> Find matches
        </Link>
      </div>

      <div className="stats">
        {stats.map(({ label, value, note, icon: Icon }) => (
          <div className="stat" key={label}>
            <span className="stat__icon"><Icon size={22} strokeWidth={1.8} /></span>
            <div>
              <small>{label}</small>
              <strong>{value}</strong>
              <em>{note}</em>
            </div>
          </div>
        ))}
      </div>

      <div className="ov__grid">
        <div className="ov__col">
          <section className="panel">
            <div className="panel__head">
              <div>
                <h3>Top roommate matches</h3>
                <p>Based on your lifestyle and move preferences</p>
              </div>
              <Link to="/dashboard/find-roommates" className="panel__link">
                View all <ChevronRight size={15} />
              </Link>
            </div>

            {matches.map((m) => (
              <div className="row" key={m.name}>
                <div className="avatar">
                  <img src={m.img} alt={m.name} />
                  <i />
                </div>
                <div className="row__info">
                  <strong>{m.name}</strong>
                  <small>{m.info}</small>
                </div>
                <div className="pct"><b>{m.pct}%</b><small>match</small></div>
                <Link to="/dashboard/find-roommates" className="btn-outline">View</Link>
              </div>
            ))}
          </section>

          <section className="panel">
            <div className="panel__head">
              <h3>Homes picked for you</h3>
              <Link to="/dashboard/explore-homes" className="panel__link">
                View all <ChevronRight size={15} />
              </Link>
            </div>

            {homes.map((h) => (
              <div className="row" key={h.name}>
                <img className="thumb" src={h.img} alt={h.name} />
                <div className="row__info">
                  <strong>{h.name}</strong>
                  <small>{h.area}</small>
                </div>
                <div className="price">{h.price}<small>/ month</small></div>
                <Link to="/dashboard/explore-homes" className="btn-outline">View</Link>
              </div>
            ))}
          </section>
        </div>

        <div className="ov__col">
          <section className="panel">
            <div className="panel__head">
              <h3>Recent messages</h3>
              <Link to="/dashboard/messages" className="panel__link">See all</Link>
            </div>

            {messages.map((m) => (
              <div className="row row--msg" key={m.name}>
                <img className="thumb thumb--round" src={m.img} alt={m.name} />
                <div className="row__info">
                  <strong>{m.name}</strong>
                  <small>{m.text}</small>
                </div>
                <div className="msg-meta">
                  <small>{m.time}</small>
                  {m.unread && <i />}
                </div>
              </div>
            ))}
          </section>

          <section className="panel">
            <div className="panel__head">
              <h3>Connection requests</h3>
            </div>
            <div className="row row--msg">
              <img className="thumb thumb--round" src={meera} alt="Meera Shah" />
              <div className="row__info">
                <strong>Meera Shah</strong>
                <small className="green">83% compatible</small>
              </div>
            </div>
            <div className="req-actions">
              <button type="button" className="req-accept">Accept</button>
              <button type="button" className="req-decline">Decline</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
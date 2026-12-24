import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Send, User, MoreHorizontal, Check } from "lucide-react";
import "./Messages.css";

import aarav from "../assets/images/av_aarav.jpg";
import nisha from "../assets/images/av_ananya.jpg";
import rohan from "../assets/images/av_kunal.jpg";
import home1 from "../assets/images/home1.jpg";

const initial = [
  {
    id: 1, name: "Aarav Mehta", role: "Product Designer", img: aarav, online: true, time: "1h", unread: 1,
    match: 94, looking: "Indiranagar", budget: "₹18k–24k", moveIn: "01 Dec",
    messages: [
      { id: 1, from: "them", text: "Hi! I saw we’re a 94% match. Are you still looking around Indiranagar?", time: "10:28 AM" },
      { id: 2, from: "me", text: "Hey! Yes, I am. Your December move-in timing works perfectly for me too.", time: "10:34 AM" },
      { id: 3, from: "them", property: { name: "The Indigo House", info: "Indiranagar · ₹19,500/mo", img: home1 }, time: "10:40 AM" },
      { id: 4, from: "them", text: "What do you think of this one? I can do a visit on Thursday.", time: "10:41 AM" },
    ],
  },
  {
    id: 2, name: "Nisha Kapoor", role: "Data Analyst", img: nisha, online: true, time: "2h", unread: 1,
    match: 91, looking: "HSR Layout", budget: "₹16k–22k", moveIn: "15 Dec",
    messages: [{ id: 1, from: "them", text: "Sounds good, let’s connect!", time: "9:12 AM" }],
  },
  {
    id: 3, name: "Rohan Iyer", role: "Software Engineer", img: rohan, online: false, time: "3h", unread: 0,
    match: 87, looking: "Koramangala", budget: "₹20k–28k", moveIn: "01 Jan",
    messages: [{ id: 1, from: "them", text: "Sounds good, let’s connect!", time: "8:40 AM" }],
  },
  {
    id: 4, name: "Indiranagar Move", initials: "IM", isGroup: true, time: "4h", unread: 0,
    members: 3,
    messages: [{ id: 1, from: "them", text: "Rohan shared a property", time: "7:55 AM" }],
  },
];

const preview = (c) => {
  const m = c.messages[c.messages.length - 1];
  return m.property ? "Shared a property" : m.text;
};

export default function Messages() {
  const [convos, setConvos] = useState(initial);
  const [activeId, setActiveId] = useState(1);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const endRef = useRef(null);

  const active = convos.find((c) => c.id === activeId);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeId, active.messages.length]);

  const open = (id) => {
    setActiveId(id);
    setConvos((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  const send = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    setConvos((prev) =>
      prev.map((c) =>
        c.id === activeId
          ? { ...c, time: "now", messages: [...c.messages, { id: Date.now(), from: "me", text, time }] }
          : c
      )
    );
    setDraft("");
  };

  const shown = convos.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));

  const Avatar = ({ c, className = "" }) =>
    c.img ? <img className={className} src={c.img} alt={c.name} /> : <span className={"ms-initials " + className}>{c.initials}</span>;

  return (
    <div className="ms">
      {/* LIST */}
      <aside className="ms-list">
        <div className="ms-list__head">
          <h2>Messages</h2>
          <button type="button" aria-label="New message"><Plus size={20} /></button>
        </div>
        <label className="ms-search">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search conversations" />
        </label>

        {shown.map((c) => (
          <button type="button" key={c.id} className={"ms-item" + (c.id === activeId ? " active" : "")} onClick={() => open(c.id)}>
            <span className="ms-avatar">
              <Avatar c={c} />
              {c.online && <i />}
            </span>
            <span className="ms-item__text">
              <strong>{c.name}</strong>
              <small>{preview(c)}</small>
            </span>
            <span className="ms-item__meta">
              <small>{c.time}</small>
              {c.unread > 0 && <b>{c.unread}</b>}
            </span>
          </button>
        ))}
      </aside>

      {/* CHAT */}
      <section className="ms-chat">
        <header className="ms-chat__head">
          <span className="ms-avatar">
            <Avatar c={active} />
            {active.online && <i />}
          </span>
          <div>
            <strong>{active.name}</strong>
            {active.online && <small>Online now</small>}
            {active.isGroup && <small className="muted">{active.members} members</small>}
          </div>
          <div className="ms-chat__tools">
            <User size={19} />
            <MoreHorizontal size={21} />
          </div>
        </header>

        <div className="ms-body">
          <div className="ms-day">Today</div>
          {active.messages.map((m) =>
            m.property ? (
              <div className="ms-prop" key={m.id}>
                <img src={m.property.img} alt={m.property.name} />
                <div>
                  <small>PROPERTY</small>
                  <strong>{m.property.name}</strong>
                  <span>{m.property.info}</span>
                </div>
                <Link to="/dashboard/explore-homes">View</Link>
              </div>
            ) : (
              <div className={"ms-bubble " + (m.from === "me" ? "me" : "them")} key={m.id}>
                <p>{m.text}</p>
                <small>{m.time} {m.from === "me" && <Check size={12} />}</small>
              </div>
            )
          )}
          <div ref={endRef} />
        </div>

        <form className="ms-input" onSubmit={send}>
          <button type="button" aria-label="Attach"><Plus size={20} /></button>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message..." />
          <button type="submit" className="ms-send" aria-label="Send"><Send size={18} /></button>
        </form>
      </section>

      {/* INFO */}
      <aside className="ms-info">
        {active.img ? <img src={active.img} alt={active.name} /> : <span className="ms-initials ms-initials--lg">{active.initials}</span>}
        <h3>{active.name}</h3>
        {active.role && <p>{active.role}</p>}
        {active.match && <span className="ms-match">{active.match}% match</span>}

        {active.isGroup ? (
          <div className="ms-info__rows"><div><small>Members</small><strong>{active.members}</strong></div></div>
        ) : (
          <>
            <div className="ms-info__rows">
              <div><small>Looking in</small><strong>{active.looking}</strong></div>
              <div><small>Budget</small><strong>{active.budget}</strong></div>
              <div><small>Move-in</small><strong>{active.moveIn}</strong></div>
            </div>
            <Link to="/dashboard/find-roommates" className="ms-info__btn">View full profile</Link>
          </>
        )}
      </aside>
    </div>
  );
}
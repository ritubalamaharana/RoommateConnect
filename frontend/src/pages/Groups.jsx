import { useState } from "react";
import { Plus, ChevronRight } from "lucide-react";
import { useCurrentUser } from "../data/currentUser";
import "./Panel.css";
import "./Groups.css";

import aarav from "../assets/images/av_aarav.jpg";
import nisha from "../assets/images/av_ananya.jpg";
import rohan from "../assets/images/av_kunal.jpg";
import meera from "../assets/images/av_sara.jpg";

const suggested = [
  { id: 1, name: "East Bengaluru Home Hunt", fit: 92, status: "Actively searching", area: "Indiranagar & Domlur", budget: "₹55k combined", moveIn: "Dec", members: [aarav, nisha, rohan] },
  { id: 2, name: "HSR Tech Professionals", fit: 88, status: "2 spots open", area: "HSR Layout", budget: "₹70k combined", moveIn: "Jan", members: [nisha, rohan, meera] },
  { id: 3, name: "Koramangala Young Pros", fit: 84, status: "1 spot open", area: "Koramangala", budget: "₹65k combined", moveIn: "Dec", members: [rohan, meera, aarav] },
];

const initialMine = [
  { id: 101, name: "Indiranagar Move — December", members: [aarav, meera, rohan], budget: "₹60k combined", saved: 14, status: "Your active group" },
  { id: 102, name: "Weekend Home Search", members: [nisha, meera], budget: "₹45k combined", saved: 5, status: "Searching" },
];

const initialInvites = [
  { id: 1, name: "East Bengaluru Home Hunt", by: "Nisha Kapoor", members: [nisha, aarav], budget: "₹55k combined" },
];

export default function Groups() {
  const user = useCurrentUser();
  const [tab, setTab] = useState("discover");
  const [myGroups, setMyGroups] = useState(initialMine);
  const [invites, setInvites] = useState(initialInvites);
  const [requested, setRequested] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [sort, setSort] = useState("fit");

  const active = myGroups[0];
  const list = [...suggested].sort(
    sort === "fit" ? (a, b) => b.fit - a.fit : (a, b) => a.name.localeCompare(b.name)
  );

  const createGroup = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    setMyGroups([{ id: Date.now(), name: n, members: [user.photo], budget: "Not set yet", saved: 0, status: "Just created" }, ...myGroups]);
    setName("");
    setShowForm(false);
    setTab("mine");
  };

  const accept = (inv) => {
    setMyGroups([{ id: Date.now(), name: inv.name, members: inv.members, budget: inv.budget, saved: 0, status: "Joined" }, ...myGroups]);
    setInvites(invites.filter((i) => i.id !== inv.id));
  };

  const toggleJoin = (id) =>
    setRequested((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="pg">
      <div className="gr-top">
        <div>
          <span className="pg-eyebrow">Search together</span>
          <h1>Roommate groups</h1>
          <p className="pg-sub">Build your group first, then find the perfect home together.</p>
        </div>
        <button type="button" className="gr-create" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> Create group
        </button>
      </div>

      {showForm && (
        <form className="gr-form" onSubmit={createGroup}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Group name, e.g. Indiranagar Move" autoFocus />
          <button type="submit">Create</button>
        </form>
      )}

      <div className="gr-tabs">
        <button type="button" className={"gr-tab" + (tab === "discover" ? " active" : "")} onClick={() => setTab("discover")}>
          Discover groups
        </button>
        <button type="button" className={"gr-tab" + (tab === "mine" ? " active" : "")} onClick={() => setTab("mine")}>
          My groups <span className="gr-count">{myGroups.length}</span>
        </button>
        <button type="button" className={"gr-tab" + (tab === "invites" ? " active" : "")} onClick={() => setTab("invites")}>
          Invitations <span className="gr-count gr-count--warn">{invites.length}</span>
        </button>
      </div>

      {tab === "discover" && (
        <>
          {active ? (
            <div className="gr-banner">
              <div>
                <div className="gr-banner__row">
                  <div className="gr-avatars">
                    {active.members.map((m, i) => <img key={i} src={m} alt="" />)}
                  </div>
                  <span className="gr-pill">Your active group</span>
                </div>
                <h2>{active.name}</h2>
                <p>{active.members.length} member{active.members.length > 1 ? "s" : ""} · {active.budget} · {active.saved} saved homes</p>
              </div>
              <button type="button" className="gr-open" onClick={() => setTab("mine")}>
                Open group space <ChevronRight size={16} />
              </button>
            </div>
          ) : (
            <div className="gr-banner"><h2>You have no active group yet. Create one to start searching together.</h2></div>
          )}

          <div className="gr-head">
            <div>
              <h3>Groups you may fit</h3>
              <p>Based on location, budget and lifestyle preferences</p>
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="fit">Best match</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          <div className="gr-grid">
            {list.map((g) => (
              <article className="gr-card" key={g.id}>
                <div className="gr-card__top">
                  <div className="gr-avatars gr-avatars--sm">
                    {g.members.map((m, i) => <img key={i} src={m} alt="" />)}
                  </div>
                  <span className="gr-fit">{g.fit}% fit</span>
                </div>
                <h4>{g.name}</h4>
                <em>{g.status}</em>
                <dl>
                  <div><dt>Preferred area</dt><dd>{g.area}</dd></div>
                  <div><dt>Target budget</dt><dd>{g.budget}</dd></div>
                  <div><dt>Move-in</dt><dd>{g.moveIn}</dd></div>
                </dl>
                <button
                  type="button"
                  className={"gr-join" + (requested.includes(g.id) ? " sent" : "")}
                  onClick={() => toggleJoin(g.id)}
                >
                  {requested.includes(g.id) ? "Request sent" : "Request to join"}
                </button>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === "mine" && (
        <div className="gr-grid">
          {myGroups.map((g) => (
            <article className="gr-card" key={g.id}>
              <div className="gr-card__top">
                <div className="gr-avatars gr-avatars--sm">
                  {g.members.map((m, i) => <img key={i} src={m} alt="" />)}
                </div>
              </div>
              <h4>{g.name}</h4>
              <em>{g.status}</em>
              <dl>
                <div><dt>Members</dt><dd>{g.members.length}</dd></div>
                <div><dt>Target budget</dt><dd>{g.budget}</dd></div>
                <div><dt>Saved homes</dt><dd>{g.saved}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      )}

      {tab === "invites" && (
        <div className="gr-grid">
          {invites.length === 0 && <div className="pg-empty">No pending invitations.</div>}
          {invites.map((inv) => (
            <article className="gr-card" key={inv.id}>
              <div className="gr-card__top">
                <div className="gr-avatars gr-avatars--sm">
                  {inv.members.map((m, i) => <img key={i} src={m} alt="" />)}
                </div>
              </div>
              <h4>{inv.name}</h4>
              <em>Invited by {inv.by}</em>
              <dl><div><dt>Target budget</dt><dd>{inv.budget}</dd></div></dl>
              <div className="gr-inv-actions">
                <button type="button" className="gr-join" onClick={() => accept(inv)}>Accept</button>
                <button type="button" className="gr-decline" onClick={() => setInvites(invites.filter((i) => i.id !== inv.id))}>
                  Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
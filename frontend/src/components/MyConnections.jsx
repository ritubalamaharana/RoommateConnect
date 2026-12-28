import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { useLoad } from "../api/useLoad";
import Avatar from "./Avatar";
import "./MyConnections.css";

export default function MyConnections({ connections = [] }) {
  const { data: me } = useLoad("/auth/me");
  const [showAll, setShowAll] = useState(false);

  if (!me || connections.length === 0) return null;

  const visible = showAll ? connections : connections.slice(0, 3);

  return (
      <section className="mc">
        <div className="mc__head">
          <h3>My connections ({connections.length})</h3>
          {connections.length > 3 && (
              <button type="button" onClick={() => setShowAll(!showAll)}>
                {showAll ? "Show less" : "View all"}
              </button>
          )}
        </div>
        <div className="mc__grid">
          {visible.map((c) => {
            const other = c.sender.id === me.id ? c.receiver : c.sender;
            return (
                <div className="mc__card" key={c.id}>
                  <Link className="mc__person" to={`/dashboard/people/${other.id}`}>
                    <Avatar userId={other.id} name={other.fullName} />
                    <span>
                  <strong>{other.fullName}</strong>
                  <small>View profile</small>
                </span>
                  </Link>
                  <Link className="mc__chat" to={`/dashboard/messages?user=${other.id}`}
                        title={`Message ${other.fullName}`} aria-label={`Message ${other.fullName}`}>
                    <MessageSquare size={17} />
                  </Link>
                </div>
            );
          })}
        </div>
      </section>
  );
}

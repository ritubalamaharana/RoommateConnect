import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { useLoad } from "../api/useLoad";
import Avatar from "./Avatar";

export default function MyConnections({ connections = [] }) {
  const { data: me } = useLoad("/auth/me");

  if (!me || connections.length === 0) return null;

  return (
    <section className="fr-requests">
      <h3>My connections ({connections.length})</h3>
      {connections.map((c) => {
        const other = c.sender.id === me.id ? c.receiver : c.sender;
        return (
          <div className="fr-request" key={c.id}>
            <Avatar userId={other.id} name={other.fullName} />
            <strong>
              <Link to={`/dashboard/people/${other.id}`}>{other.fullName}</Link>
            </strong>
            <div className="fr-actions">
              <Link className="fr-btn" to={`/dashboard/messages?user=${other.id}`}>
                <MessageSquare size={15} /> Message
              </Link>
            </div>
          </div>
        );
      })}
    </section>
  );
}

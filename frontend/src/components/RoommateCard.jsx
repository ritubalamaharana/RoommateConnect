import { useState } from "react";
import { Link } from "react-router-dom";
import "./RoommateCard.css";

export default function RoommateCard({ person }) {
  const [sent, setSent] = useState(false);

  return (
    <article className="rcard">
      <div className="rcard__top">
        <img src={person.img} alt={person.name} />
        <span className="rcard__match">
          <b>{person.match}%</b>
          <small>match</small>
        </span>
      </div>

      <div className="rcard__body">
        <div className="rcard__head">
          <h3>{person.name}</h3>
          <span className="rcard__role">{person.role}</span>
        </div>

        <p className="rcard__bio">{person.bio}</p>

        <div className="rcard__facts">
          <div><small>Preferred area</small><strong>{person.area}</strong></div>
          <div><small>Monthly budget</small><strong>₹{person.budgetMin}k–{person.budgetMax}k</strong></div>
          <div><small>Move-in</small><strong>{person.moveIn}</strong></div>
        </div>

        <div className="rcard__tags">
          {person.tags.map((t) => <span key={t}>{t}</span>)}
        </div>

        <div className="rcard__actions">
          <button
            type="button"
            className={"rcard__connect" + (sent ? " sent" : "")}
            onClick={() => setSent(!sent)}
          >
            {sent ? "Request sent" : "Connect"}
          </button>
          <Link to="/dashboard/messages" className="rcard__msg">Message</Link>
        </div>
      </div>
    </article>
  );
}
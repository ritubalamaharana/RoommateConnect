import { useState } from "react";
import { Check, Heart } from "lucide-react";
import "./PropertyCard.css";

export default function PropertyCard({ home }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="pcard">
      <div className="pcard__img">
        <img src={home.img} alt={home.name} />
        <span className="pcard__verified"><Check size={13} /> Verified</span>
        <button
          type="button"
          className={"pcard__heart" + (saved ? " on" : "")}
          onClick={() => setSaved(!saved)}
          aria-label="Save home"
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="pcard__body">
        <small>{home.area}</small>
        <h3>{home.name}</h3>
        <div className="pcard__meta">
          <span>{home.furnishing}</span>
          <span>{home.beds} bed{home.beds > 1 ? "s" : ""} available</span>
        </div>
        <div className="pcard__foot">
          <p>₹{home.rent.toLocaleString("en-IN")}<small>/ month</small></p>
          <button type="button" className="pcard__btn">View details</button>
        </div>
      </div>
    </article>
  );
}
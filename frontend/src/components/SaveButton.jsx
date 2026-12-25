import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { api } from "../api/client";
import "./Extras.css";

// One request is shared by all the cards on a page
let pending = null;
const loadSaved = () => {
  if (!pending) {
    pending = api("/saved").then((list) => list.map((h) => h.id)).catch(() => []);
    setTimeout(() => (pending = null), 2000);
  }
  return pending;
};

export default function SaveButton({ id }) {
  const loggedIn = localStorage.getItem("roommate_session") === "1";
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (loggedIn) loadSaved().then((ids) => setOn(ids.includes(id)));
  }, [id, loggedIn]);

  if (!loggedIn) return null;

  const toggle = async () => {
    try {
      await api(`/saved/${id}`, { method: on ? "DELETE" : "PUT" });
      pending = null;
      setOn(!on);
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <button type="button" className={"sv" + (on ? " on" : "")} onClick={toggle}
      aria-label={on ? "Remove from saved" : "Save home"}>
      <Heart size={18} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
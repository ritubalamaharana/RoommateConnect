import { useEffect, useState } from "react";
import "./Extras.css";

const base = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";

// Changes after every upload or remove, so all avatars load the new photo
let stamp = 0;
window.addEventListener("photo-changed", () => (stamp = Date.now()));

export default function Avatar({ userId, name = "?", size = 40, onStatus }) {
  const [version, setVersion] = useState(stamp);
  const [failed, setFailed] = useState("");

  useEffect(() => {
    const sync = () => setVersion(Date.now());
    window.addEventListener("photo-changed", sync);
    return () => window.removeEventListener("photo-changed", sync);
  }, []);

  const src = `${base}/photos/${userId}?v=${version}`;
  const style = { width: size, height: size, fontSize: size * 0.4 };

  if (!userId || failed === src)
    return <span className="av" style={style}>{name.trim().charAt(0).toUpperCase()}</span>;

  return (
    <img className="av" style={style} src={src} alt={name}
      onLoad={() => onStatus?.(true)}
      onError={() => { setFailed(src); onStatus?.(false); }} />
  );
}

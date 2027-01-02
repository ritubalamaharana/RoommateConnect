import { useEffect, useState } from "react";
import { api } from "../api/client";
import "./Extras.css";

let stamp = 0;
window.addEventListener("photo-changed", () => (stamp = Date.now()));

export default function Avatar({ userId, name = "?", size = 40, onStatus }) {
  const [version, setVersion] = useState(stamp);
  const [photo, setPhoto] = useState({ key: "", url: "" });

  useEffect(() => {
    const sync = () => setVersion(Date.now());
    window.addEventListener("photo-changed", sync);
    return () => window.removeEventListener("photo-changed", sync);
  }, []);

  const key = `${userId}-${version}`;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    api(`/photos/${userId}`)
      .then((url) => {
        if (!active) return;
        setPhoto({ key, url: url ?? "" });
        if (!url) onStatus?.(false);
      })
      .catch(() => active && setPhoto({ key, url: "" }));
    return () => {
      active = false;
    };
  }, [userId, key]);

  const style = { width: size, height: size, fontSize: size * 0.4 };

  if (!userId || photo.key !== key || !photo.url)
    return <span className="av" style={style}>{name.trim().charAt(0).toUpperCase()}</span>;

  return (
    <img className="av" style={style} src={photo.url} alt={name}
      onLoad={() => onStatus?.(true)}
      onError={() => { setPhoto({ key, url: "" }); onStatus?.(false); }} />
  );
}

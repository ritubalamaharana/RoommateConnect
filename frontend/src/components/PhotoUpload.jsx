import { useState } from "react";
import { api } from "../api/client";
import Avatar from "./Avatar";

export default function PhotoUpload({ userId, name }) {
  const [note, setNote] = useState("");

  const change = async (method, body) => {
    setNote("Please wait...");
    try {
      await api("/photos/me", { method, body });
      window.dispatchEvent(new Event("photo-changed"));
      setNote("Saved ✓");
    } catch (e) {
      setNote(e.message);
    }
  };

  const pick = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setNote("Maximum size is 5 MB.");
    const form = new FormData();
    form.append("file", file);
    change("POST", form);
  };

  return (
    <div className="ph">
      <Avatar userId={userId} name={name} size={72} />
      <label className="ph-btn">
        Upload photo
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} hidden />
      </label>
      <button type="button" className="ph-remove" onClick={() => change("DELETE")}>Remove</button>
      <small>{note}</small>
    </div>
  );
}

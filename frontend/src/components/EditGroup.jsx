import { useState } from "react";
import { api } from "../api/client";

export default function EditGroup({ group, onSaved }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try {
      await api(`/groups/${group.id}`, {
        method: "PUT",
        body: {
          groupName: f.groupName.trim(),
          city: f.city.trim(),
          locality: f.locality.trim() || null,
          budgetMin: f.budgetMin || null,
          budgetMax: f.budgetMax || null,
          requiredMembers: Number(f.requiredMembers),
        },
      });
      setError("");
      setOpen(false);
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  const field = (name, label, type = "text") => (
    <label>
      {label}
      <input name={name} type={type} defaultValue={group[name] ?? ""} />
    </label>
  );

  return (
    <div>
      <div className="gx-actions">
        <button type="button" className="gx-btn ghost" onClick={() => setOpen(!open)}>
          {open ? "Cancel edit" : "Edit details"}
        </button>
      </div>
      {open && (
        <form className="gx-form" style={{ marginTop: 12 }} onSubmit={save}>
          {field("groupName", "Group name")}
          {field("city", "City")}
          {field("locality", "Area")}
          {field("requiredMembers", "Members needed", "number")}
          {field("budgetMin", "Minimum budget", "number")}
          {field("budgetMax", "Maximum budget", "number")}
          <button type="submit" className="gx-btn">Save</button>
        </form>
      )}
      {error && <p className="gx-muted">{error}</p>}
    </div>
  );
}
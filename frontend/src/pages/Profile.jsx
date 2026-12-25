import { useEffect, useRef, useState } from "react";
import Avatar from "../components/Avatar";
import { api } from "../api/client";
import { nice, useLoad } from "../api/useLoad";
import { saveCurrentUser, useCurrentUser } from "../data/currentUser";
import "./profile.css";

const fields = [
  ["occupation", "Occupation", ["STUDENT", "WORKING_PROFESSIONAL", "OTHER"]],
  ["preferredCity", "City", "text"],
  ["preferredLocality", "Locality", "text"],
  ["monthlyBudgetMin", "Minimum budget", "number"],
  ["monthlyBudgetMax", "Maximum budget", "number"],
  ["moveInDate", "Move-in date", "date"],
  ["accommodationType", "Accommodation", ["PRIVATE_ROOM", "SHARED_ROOM", "ENTIRE_FLAT", "ANY"]],
];

const habits = [
  ["cleanlinessPreference", "Cleanliness", ["RELAXED", "MODERATE", "VERY_TIDY"]],
  ["noisePreference", "Noise", ["QUIET", "MODERATE", "LIVELY"]],
  ["socialPreference", "Social life", ["PREFER_PRIVACY", "BALANCED", "VERY_SOCIAL"]],
  ["smokingPreference", "Smoking", ["NO_SMOKING", "OUTSIDE_ONLY", "SMOKING_OK"]],
  ["foodPreference", "Food", ["VEGETARIAN_KITCHEN", "NON_VEG_ALLOWED", "NO_PREFERENCE"]],
  ["sharingPreference", "Sharing", ["OWN_SPACE", "FLEXIBLE", "HAPPY_TO_SHARE"]],
];

const pick = (list, source) => Object.fromEntries(list.map(([k]) => [k, source[k] ?? ""]));
const clean = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === "" ? null : v]));

const toastStyle = (text) => {
  const ok = text.endsWith("saved.");
  const busy = text.endsWith("...");
  return {
    position: "fixed", left: "50%", bottom: 28, transform: "translateX(-50%)", zIndex: 50,
    padding: "12px 20px", borderRadius: 12, fontSize: 14, fontWeight: 700, color: "#fff",
    background: ok ? "#0f9f7a" : busy ? "#555b75" : "#d92d20",
    boxShadow: "0 10px 30px rgba(0, 0, 0, .2)",
  };
};

export default function Profile() {
  const user = useCurrentUser();
  const fileRef = useRef(null);
  const { data: me } = useLoad("/auth/me");
  const [hasPhoto, setHasPhoto] = useState(false);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([api("/profiles/me"), api("/profiles/preferences")])
      .then(([p, h]) =>
        setForm({ bio: p.bio ?? "", visible: p.showInRecommendations, ...pick(fields, p), ...pick(habits, h) }))
      .catch((e) => setMessage(e.message));
  }, []);

  // Success messages disappear on their own
  useEffect(() => {
    if (!message.endsWith("saved.")) return;
    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  if (!form) return <p>{message || "Loading..."}</p>;

  const all = [...fields, ...habits];
  const filled = all.filter(([k]) => form[k] !== "").length + (form.bio ? 1 : 0) + (hasPhoto ? 1 : 0);
  const strength = Math.round((filled / (all.length + 2)) * 100);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (next) => {
    setMessage("Saving...");
    try {
      await api("/profiles/me", {
        method: "PUT",
        body: clean({ bio: next.bio, showInRecommendations: next.visible, ...pick(fields, next) }),
      });
      await api("/profiles/preferences", { method: "PUT", body: clean(pick(habits, next)) });
      saveCurrentUser({ about: next.bio });
      setForm(next);
      setEditing(false);
      setMessage("Profile saved.");
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setMessage("Maximum photo size is 5 MB.");
    const body = new FormData();
    body.append("file", file);
    setMessage("Uploading photo...");
    try {
      await api("/photos/me", { method: "POST", body });
      window.dispatchEvent(new Event("photo-changed"));
      setMessage("Photo saved.");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const empty = <span className="empty">Not added yet</span>;

  const item = ([key, label, type]) => (
    <div key={key}>
      <small>{label}</small>
      {!editing ? (
        <strong>{form[key] === "" ? empty : Array.isArray(type) ? nice(form[key]) : form[key]}</strong>
      ) : Array.isArray(type) ? (
        <select className="profile__input" name={key} value={form[key]} onChange={change}>
          <option value="">Select</option>
          {type.map((o) => <option key={o} value={o}>{nice(o)}</option>)}
        </select>
      ) : (
        <input className="profile__input" type={type} name={key} value={form[key]} onChange={change} />
      )}
    </div>
  );

  return (
    <div className="profile">
      <div className="profile__banner" />
      <div className="profile__grid">
        <div className="profile__main">
          <div className="profile__photo">
            <Avatar userId={me?.id} name={user.name} size={110} onStatus={setHasPhoto} />
            <button type="button" className="profile__edit-photo" onClick={() => fileRef.current.click()}>
              Edit photo
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handlePhoto} />
          </div>

          <div className="profile__head">
            <div className="profile__who">
              <h1>{user.name}</h1>
              <p>{user.headline}</p>
              <p className="profile__email">{user.email}</p>
            </div>
            <button type="button" className="profile__btn" onClick={() => (editing ? save(form) : setEditing(true))}>
              {editing ? "Save changes" : "Edit profile"}
            </button>
          </div>
          {message && (
            <div role="status" style={toastStyle(message)}>
              {message.endsWith("saved.") ? "✓ " : ""}{message}
            </div>
          )}

          <section className="profile__section">
            <h3>About me</h3>
            {editing ? (
              <textarea name="bio" rows={4} value={form.bio} onChange={change} />
            ) : (
              <p className="profile__about">{form.bio || empty}</p>
            )}
          </section>

          <section className="profile__section">
            <h3>Home preferences</h3>
            <div className="prefs">{fields.map(item)}</div>
          </section>

          <section className="profile__section">
            <h3>Lifestyle</h3>
            <div className="prefs">{habits.map(item)}</div>
          </section>
        </div>

        <aside className="profile__side">
          <div className="card">
            <h4>Profile strength</h4>
            <div className="strength">
              <b>{strength}%</b>
              <div className="bar"><span style={{ width: `${strength}%` }} /></div>
            </div>
            <p>{hasPhoto ? "Fill in more details to get better matches." : "Add a profile photo to get better matches."}</p>
          </div>
          <div className="card">
            <h4>Profile visibility</h4>
            <p>Let compatible members discover your profile.</p>
            <div className="toggle-row">
              <button type="button" role="switch" aria-checked={form.visible}
                className={"toggle" + (form.visible ? " on" : "")}
                onClick={() => save({ ...form, visible: !form.visible })}>
                <span />
              </button>
              <small>{form.visible ? "Visible to matches" : "Hidden"}</small>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
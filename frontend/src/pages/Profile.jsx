import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { nice } from "../api/useLoad";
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

export default function Profile() {
  const user = useCurrentUser();
  const fileRef = useRef(null);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([api("/profiles/me"), api("/profiles/preferences")])
      .then(([p, h]) =>
        setForm({ bio: p.bio ?? "", visible: p.showInRecommendations, ...pick(fields, p), ...pick(habits, h) }))
      .catch((e) => setMessage(e.message));
  }, []);

  if (!form) return <p>{message || "Loading..."}</p>;

  const all = [...fields, ...habits];
  const filled = all.filter(([k]) => form[k] !== "").length + (form.bio ? 1 : 0);
  const strength = Math.round((filled / (all.length + 1)) * 100);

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

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => saveCurrentUser({ photo: reader.result });
    reader.readAsDataURL(file);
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
            <img src={user.photo} alt={user.name} />
            <button type="button" className="profile__edit-photo" onClick={() => fileRef.current.click()}>
              Edit photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhoto} />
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
          {message && <p>{message}</p>}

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
            <p>Fill in more details to get better matches.</p>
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
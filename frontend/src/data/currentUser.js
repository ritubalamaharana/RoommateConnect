import { useEffect, useState } from "react";
import demoPhoto from "../assets/images/av_ananya.jpg";

const KEY = "roommate_user";

// Shown only when nobody has registered yet (the design's sample user)
const demoRaw = {
  name: "Diya Malhotra",
  email: "diya@example.com",
  category: "seeker",
  title: "Product designer at Finverse · Bengaluru",
  photo: demoPhoto,
  about:
    "Product designer relocating within Bengaluru. I enjoy quiet mornings, cooking with friends and keeping shared spaces clean. Looking for thoughtful housemates and a bright, peaceful home.",
  preferences: {
    location: "Indiranagar, Domlur, HSR Layout",
    budget: "₹16,000 – ₹24,000",
    moveIn: "01 August 2026 · Flexible",
    accommodation: "Private room · Furnished apartment",
  },
  lifestyle: ["Early riser", "Non-smoker", "Social home", "Very tidy", "Vegetarian", "Pet friendly"],
  visible: true,
};

const headlines = {
  seeker: "Looking for a room",
  owner: "Property owner",
  admin: "Platform admin",
};

// Round avatar with initials, used until the user uploads a photo
const initialsAvatar = (name) => {
  const letters = name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>` +
    `<rect width='200' height='200' fill='#efe9ff'/>` +
    `<text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' ` +
    `font-family='Arial' font-size='80' font-weight='700' fill='#6d00e0'>${letters}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
};

const readRaw = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
};

const toUser = (raw, isDemo) => {
  const p = raw.preferences || {};
  const lifestyle = raw.lifestyle || [];
  const filled = [raw.title, raw.about, p.location, p.budget, p.moveIn, p.accommodation, lifestyle.length, raw.photo]
    .filter(Boolean).length;

  return {
    name: raw.name || "New member",
    email: raw.email || "",
    category: raw.category || "seeker",
    headline: headlines[raw.category] || headlines.seeker,
    title: raw.title || "",
    photo: raw.photo || initialsAvatar(raw.name || "New member"),
    verified: isDemo,
    strength: isDemo ? 82 : Math.min(100, 20 + filled * 10),
    visible: raw.visible ?? true,
    about: raw.about || "",
    preferences: {
      location: p.location || "",
      budget: p.budget || "",
      moveIn: p.moveIn || "",
      accommodation: p.accommodation || "",
    },
    lifestyle,
  };
};

export function getCurrentUser() {
  const raw = readRaw();
  return raw ? toUser(raw, false) : toUser(demoRaw, true);
}

// Called by Login: keeps local profile details only if it is the same account
export function setLoggedInUser({ name, email, category }) {
  const old = readRaw();
  const keep = old?.email === email ? old : {};
  localStorage.setItem(KEY, JSON.stringify({ ...keep, name, email, category }));
  window.dispatchEvent(new Event("user-updated"));
}

// Called by Profile: merges changes into the saved profile
export function saveCurrentUser(changes) {
  const base = readRaw() || demoRaw;
  localStorage.setItem(KEY, JSON.stringify({ ...base, ...changes }));
  window.dispatchEvent(new Event("user-updated"));
}

// Hook: components re-render automatically when the profile changes
export function useCurrentUser() {
  const [user, setUser] = useState(getCurrentUser);
  useEffect(() => {
    const sync = () => setUser(getCurrentUser());
    window.addEventListener("user-updated", sync);
    return () => window.removeEventListener("user-updated", sync);
  }, []);
  return user;
}
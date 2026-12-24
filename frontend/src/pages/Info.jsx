const pages = {
  about: {
    title: "About us",
    intro: "RoomMate Connect helps people find compatible roommates and rental homes.",
    sections: [
      ["The problem", "Finding a room is hard, and finding the right person to share it with is harder."],
      ["What we do", "We match people on budget, location, move-in date, room type and lifestyle habits."],
      ["For owners", "Property owners can list homes and manage visit requests in one place."],
    ],
  },
  safety: {
    title: "Safety",
    intro: "Stay careful while searching for a home or a roommate.",
    sections: [
      ["What the verified badge means", "An admin reviewed the listing. It is not a guarantee."],
      ["Before you pay", "Visit the home, meet the owner and check ownership documents. Never send money for a home you have not seen."],
      ["Meeting people", "Meet in a public place first and tell someone you trust where you are going."],
      ["Protect your details", "Never share your password, OTP or bank details with anyone."],
      ["Report a problem", "Use the Report button on a listing if something looks suspicious."],
    ],
  },
  help: {
    title: "Help center",
    intro: "Answers to common questions.",
    sections: [
      ["How do I start?", "Create an account and complete your profile."],
      ["How do I find a roommate?", "Log in and open Find roommates to see your matches."],
      ["How do I visit a home?", "Open Explore homes, log in and request a visit."],
      ["How do I list my property?", "Register as an owner, verify your email, then add the property."],
      ["How do I change my password?", "Open Settings, then Security."],
    ],
  },
  privacy: {
    title: "Privacy",
    intro: "How your information is used on RoomMate Connect.",
    sections: [
      ["What we store", "Your account, profile, listing and visit details, so the service can work."],
      ["Passwords", "Passwords are stored in hashed form."],
      ["Who can see your profile", "Seekers can change profile visibility from Settings."],
      ["Leaving", "You can deactivate your account from Settings."],
    ],
  },
};

export default function Info({ page }) {
  const { title, intro, sections } = pages[page];
  return (
    <section className="container" style={{ padding: "56px 0 72px", maxWidth: 760, minHeight: "60vh" }}>
      <h1>{title}</h1>
      <p style={{ marginTop: 12, fontSize: 18 }}>{intro}</p>
      {sections.map(([heading, text]) => (
        <article
          key={heading}
          style={{ marginTop: 20, padding: "20px 24px", border: "1px solid rgba(128,128,160,0.25)", borderRadius: 16 }}
        >
          <h3>{heading}</h3>
          <p style={{ marginTop: 8 }}>{text}</p>
        </article>
      ))}
    </section>
  );
}
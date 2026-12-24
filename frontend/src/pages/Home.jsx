import { Link } from "react-router-dom";
import "./Home.css";

const img = (name) => new URL(`../assets/images/${name}`, import.meta.url).href;

const steps = [
  { no: "01", title: "Tell us what fits", text: "Share your budget, preferred area and lifestyle in your profile." },
  { no: "02", title: "Meet your matches", text: "See people ranked by how well they match you." },
  { no: "03", title: "Visit and move", text: "Explore homes and request a visit from the owner." },
];

const features = [
  "Lifestyle compatibility matching",
  "Listings reviewed by an admin get a badge",
  "Visit requests in one place",
  "Report suspicious listings",
];

export default function Home() {
  return (
    <div className="home">
      {/* HERO */}
      <section className="hero container">
        <div className="hero__text">
          <span className="pill">Better matches. Clearer choices.</span>
          <h1>
            Your next home starts with the <span>right people.</span>
          </h1>
          <p>Find compatible roommates and homes, matched to your lifestyle, budget and next move.</p>
          <div className="hero__btns">
            <Link to="/find-roommates" className="btn btn--primary">Find a roommate <span>›</span></Link>
            <Link to="/explore-homes" className="btn btn--ghost">Explore homes</Link>
          </div>
        </div>

        <div className="hero__visual">
          <img src={img("hero.jpg")} alt="Home interior" className="hero__img" />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section container" id="how-it-works">
        <div className="head head--center">
          <span className="eyebrow">A better way to move</span>
          <h2>From searching to settled, simply.</h2>
          <p>Better matches and clear next steps.</p>
        </div>
        <div className="steps">
          {steps.map((s) => (
            <article className="step" key={s.no}>
              <div className="step__top"><b>{s.no}</b></div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* COMPATIBILITY */}
      <section className="compat">
        <div className="compat__img"><img src={img("people.jpg")} alt="Friends at home" /></div>
        <div className="compat__text">
          <span className="eyebrow eyebrow--teal">Compatibility that counts</span>
          <h2>More than a room. Find your kind of people.</h2>
          <p>Matching compares budget, location, move-in date, room type and lifestyle habits.</p>
          <ul>
            {features.map((f) => (
              <li key={f}><span>✓</span>{f}</li>
            ))}
          </ul>
          <Link to="/register" className="btn btn--white">Build your profile</Link>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <span className="eyebrow eyebrow--light">Your next chapter</span>
        <h2>Good homes start with good company.</h2>
        <p>Create your profile and meet people you’ll feel at home with.</p>
        <Link to="/register" className="btn btn--white">Get started free <span>›</span></Link>
      </section>
    </div>
  );
}
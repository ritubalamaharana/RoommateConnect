import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { api } from "../api/client";
import { money, nice, useLoad } from "../api/useLoad";
import fallback from "../assets/images/home1.jpg";
import SaveButton from "../components/SaveButton";
import "./PersonProfile.css";
import "./PropertyDetail.css";

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: home, error } = useLoad(`/properties/${id}`);
  const [photo, setPhoto] = useState(0);
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");

  if (!home) return <div className="pp"><p>{error || "Loading..."}</p></div>;

  const photos = home.images.length ? home.images.map((i) => i.imageUrl) : [fallback];
  const beds = home.rooms.reduce((total, r) => total + r.availableBeds, 0);

  const requestVisit = async (e) => {
    e.preventDefault();
    if (new Date(when) <= new Date()) return setNote("Choose a future time.");
    try {
      await api("/visits", { method: "POST", body: { propertyId: home.id, proposedDateTime: when } });
      setNote("Visit requested. Track it under Property visits.");
      setWhen("");
    } catch (err) {
      setNote(err.message);
    }
  };

  const report = async () => {
    const description = window.prompt("What is wrong with this listing?");
    if (!description) return;
    try {
      await api("/reports", { method: "POST", body: { propertyId: home.id, reason: "FAKE_LISTING", description } });
      setNote("Report sent to admin.");
    } catch (err) {
      setNote(err.message);
    }
  };

  return (
    <div className="pp">
      <button type="button" className="pp-back" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="sv-wrap">
        <img className="pd-main" src={photos[photo]} alt={home.title} />
        <SaveButton id={home.id} />
      </div>
      {photos.length > 1 && (
        <div className="pd-thumbs">
          {photos.map((src, i) => (
            <button type="button" key={src} className={i === photo ? "on" : ""} onClick={() => setPhoto(i)}>
              <img src={src} alt={`Photo ${i + 1}`} />
            </button>
          ))}
        </div>
      )}

      <section className="pp-card">
        <h1>{home.title}</h1>
        <p className="pd-muted">
          {[home.approximateAddress, home.locality, home.city].filter(Boolean).join(", ")}
        </p>
        <p className="pd-price">{money(home.monthlyRent)} <small>/ month</small></p>
        {home.verificationStatus === "VERIFIED" && (
          <span className="pp-score"><Check size={13} /> Verified</span>
        )}
        <p className="pd-muted">{home.verificationNote}</p>
      </section>

      <section className="pp-card">
        <h2>Details</h2>
        <dl>
          <div><dt>Type</dt><dd>{nice(home.propertyType)}</dd></div>
          <div><dt>Deposit</dt><dd>{money(home.deposit)}</dd></div>
          <div><dt>Available from</dt><dd>{home.availableFrom || "-"}</dd></div>
          <div><dt>Status</dt><dd>{nice(home.availabilityStatus)}</dd></div>
          <div><dt>Owner</dt><dd>{home.owner.fullName}</dd></div>
        </dl>
      </section>

      {home.description && (
        <section className="pp-card">
          <h2>About this home</h2>
          <p>{home.description}</p>
        </section>
      )}

      {home.amenities.length > 0 && (
        <section className="pp-card">
          <h2>Amenities</h2>
          <div className="pd-chips">
            {home.amenities.map((a) => <span key={a}>{nice(a)}</span>)}
          </div>
        </section>
      )}

      {home.rooms.length > 0 && (
        <section className="pp-card">
          <h2>Rooms</h2>
          {home.rooms.map((r) => (
            <div className="pp-reason" key={r.id}>
              <strong>{nice(r.roomType)}</strong>
              <span>{r.availableBeds} of {r.totalBeds} beds free · {money(r.monthlyRentPerBed)} per bed</span>
            </div>
          ))}
        </section>
      )}

      {!home.ownedByMe && (
        <section className="pp-card">
          <h2>Visit this home</h2>
          {home.rooms.length > 0 && beds === 0 ? (
            <p className="pd-muted">No beds available right now.</p>
          ) : (
            <form className="pd-visit" onSubmit={requestVisit}>
              <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} required />
              <button type="submit" className="pp-btn">Request visit</button>
            </form>
          )}
          {note && <p className="pd-muted" role="status">{note}</p>}
          <button type="button" className="pd-report" onClick={report}>Report this listing</button>
        </section>
      )}
    </div>
  );
}
